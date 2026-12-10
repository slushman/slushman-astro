/**
 * Free Google Business Profile check-up: the scoring rules.
 *
 * This file is shared by the Cloudflare Pages Function that talks to Google
 * (functions/api/checkup/details.ts) and by the page that shows the results,
 * so keep it plain TypeScript with no Astro or browser imports.
 *
 * Everything here is scored from what Google shows the public through the
 * Places API. Some parts of a profile are not in that data at all (the
 * owner's description, posts, Q&A, services, replies to reviews), so those are
 * listed honestly in `cantCheck` instead of being guessed at.
 */

/** The fields we ask Google for. Keep this in sync with the field mask in details.ts. */
export interface PlaceData {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  reviews?: { publishTime?: string; rating?: number }[];
  photos?: unknown[];
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  websiteUri?: string;
  nationalPhoneNumber?: string;
  primaryType?: string;
  primaryTypeDisplayName?: { text: string };
  businessStatus?: string;
  googleMapsUri?: string;
}

/** A nearby business in the same category, used to compare review counts. */
export interface Competitor {
  name: string;
  rating?: number;
  reviewCount: number;
}

export type CheckStatus = 'good' | 'okay' | 'missing';

export interface Check {
  id: string;
  group: 'reviews' | 'profile';
  label: string;
  status: CheckStatus;
  points: number;
  maxPoints: number;
  /** What we found, in plain words. */
  finding: string;
  /** What to do about it. Empty when there's nothing to do. */
  fix: string;
}

export interface CheckupResult {
  business: {
    placeId: string;
    name: string;
    address: string;
    category?: string;
    mapsUrl?: string;
    rating?: number;
    reviewCount: number;
    status?: string;
  };
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  headline: string;
  checks: Check[];
  competitors: Competitor[];
  cantCheck: { label: string; why: string }[];
  checkedAt: string;
}

/**
 * Google returns at most 10 photo references, so 10 means "10 or more".
 */
const PHOTO_CAP = 10;

/** Categories so broad they tell Google nothing about what you do. */
const VAGUE_TYPES = new Set(['establishment', 'point_of_interest', 'store', 'service', 'business']);

const DAY = 24 * 60 * 60 * 1000;

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function reviewCountCheck(count: number): Check {
  const base = { id: 'review-count', group: 'reviews' as const, label: 'Number of reviews', maxPoints: 15 };
  if (count === 0) {
    return { ...base, status: 'missing', points: 0, finding: 'No reviews yet.', fix: 'Ask five happy customers for a review this week. The first few do the most work.' };
  }
  const points = count >= 100 ? 15 : count >= 50 ? 12 : count >= 25 ? 9 : count >= 10 ? 5 : 2;
  const status: CheckStatus = count >= 50 ? 'good' : count >= 10 ? 'okay' : 'missing';
  return {
    ...base,
    status,
    points,
    finding: `${plural(count, 'review')} on Google.`,
    fix: status === 'good' ? '' : 'More reviews is the single biggest lever on the map. Ask every happy customer, every time, and follow up once.',
  };
}

function ratingCheck(rating: number | undefined, count: number): Check {
  const base = { id: 'rating', group: 'reviews' as const, label: 'Star rating', maxPoints: 10 };
  if (!rating || count === 0) {
    return { ...base, status: 'missing', points: 0, finding: 'No star rating yet, because there are no reviews.', fix: 'Your rating appears once you have reviews.' };
  }
  const points = rating >= 4.7 ? 10 : rating >= 4.5 ? 8 : rating >= 4.2 ? 6 : rating >= 4.0 ? 4 : 1;
  const status: CheckStatus = rating >= 4.5 ? 'good' : rating >= 4.0 ? 'okay' : 'missing';
  return {
    ...base,
    status,
    points,
    finding: `${rating.toFixed(1)} stars.`,
    fix:
      status === 'good'
        ? ''
        : 'Most people skim past anything under about 4.5 stars. The fix is not arguing with bad reviews, it is drowning them out with a steady stream of good ones.',
  };
}

function recencyCheck(reviews: PlaceData['reviews'], now: Date): Check {
  const base = { id: 'review-recency', group: 'reviews' as const, label: 'Recent reviews', maxPoints: 10 };
  const times = (reviews ?? []).map((r) => (r.publishTime ? Date.parse(r.publishTime) : NaN)).filter((t) => !Number.isNaN(t));
  if (times.length === 0) {
    return { ...base, status: 'missing', points: 0, finding: 'No recent reviews we can see.', fix: 'Google and customers both notice when the newest review is old. Aim for a few new ones every month.' };
  }
  const days = Math.max(0, Math.floor((now.getTime() - Math.max(...times)) / DAY));
  const ago = days === 0 ? 'today' : days < 60 ? `${plural(days, 'day')} ago` : `about ${plural(Math.round(days / 30), 'month')} ago`;
  const points = days <= 30 ? 10 : days <= 90 ? 6 : days <= 180 ? 3 : 0;
  const status: CheckStatus = days <= 30 ? 'good' : days <= 90 ? 'okay' : 'missing';
  return {
    ...base,
    status,
    points,
    finding: `The newest review we can see is from ${ago}.`,
    fix: status === 'good' ? '' : 'A profile that has gone quiet looks like a business that has gone quiet. Steady new reviews fix that.',
  };
}

function competitorCheck(count: number, competitors: Competitor[]): Check | null {
  if (competitors.length < 2) return null;
  const base = { id: 'competitors', group: 'reviews' as const, label: 'Reviews compared to nearby competitors', maxPoints: 10 };
  const typical = median(competitors.map((c) => c.reviewCount));
  if (count >= typical) {
    return { ...base, status: 'good', points: 10, finding: `You have ${plural(count, 'review')}. Similar businesses nearby have about ${typical.toLocaleString('en-US')}.`, fix: '' };
  }
  const half = count >= typical / 2;
  return {
    ...base,
    status: half ? 'okay' : 'missing',
    points: half ? 5 : 0,
    finding: `You have ${plural(count, 'review')}. Similar businesses nearby have about ${typical.toLocaleString('en-US')}.`,
    fix: `That's a gap of about ${plural(typical - count, 'review')}. People compare before they call, and right now the comparison isn't in your favor.`,
  };
}

function photosCheck(photos: PlaceData['photos']): Check {
  const n = photos?.length ?? 0;
  const base = { id: 'photos', group: 'profile' as const, label: 'Photos', maxPoints: 15 };
  const points = n >= PHOTO_CAP ? 15 : n >= 5 ? 9 : n >= 1 ? 4 : 0;
  const status: CheckStatus = n >= PHOTO_CAP ? 'good' : n >= 5 ? 'okay' : 'missing';
  return {
    ...base,
    status,
    points,
    finding: n === 0 ? 'No photos.' : n >= PHOTO_CAP ? 'At least 10 photos.' : `${plural(n, 'photo')}.`,
    fix:
      status === 'good'
        ? 'Keep adding a fresh photo every week or two. Recent photos matter more than old ones.'
        : 'Add real photos of your place, your team, and your work. Stock photos fool nobody.',
  };
}

function presenceCheck(id: string, label: string, maxPoints: number, value: unknown, found: string, fix: string): Check {
  return value
    ? { id, group: 'profile', label, status: 'good', points: maxPoints, maxPoints, finding: found, fix: '' }
    : { id, group: 'profile', label, status: 'missing', points: 0, maxPoints, finding: 'Not listed.', fix };
}

function categoryCheck(place: PlaceData): Check {
  const base = { id: 'category', group: 'profile' as const, label: 'Business category', maxPoints: 10 };
  const name = place.primaryTypeDisplayName?.text;
  if (!place.primaryType || VAGUE_TYPES.has(place.primaryType)) {
    return {
      ...base,
      status: 'missing',
      points: 0,
      finding: name ? `Google files you under "${name}", which is pretty vague.` : 'Google does not show a clear category for you.',
      fix: 'Pick the most specific primary category that fits, like "Plumber" instead of "Contractor". It is how Google decides which searches you show up for.',
    };
  }
  return { ...base, status: 'good', points: 10, finding: `Google files you under "${name ?? place.primaryType}".`, fix: 'Make sure that is the most specific category that fits. Secondary categories help too.' };
}

function gradeFor(score: number): CheckupResult['grade'] {
  return score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';
}

const HEADLINES: Record<CheckupResult['grade'], string> = {
  A: 'Your profile is in great shape. Now the job is keeping it that way.',
  B: 'Solid profile, with a few gaps that are costing you calls.',
  C: 'You show up, but you are giving the business down the street an easy win.',
  D: 'Customers are finding you and then picking someone else.',
  F: 'You are leaving a lot of calls on the table. The good news: every one of these is fixable.',
};

/** Things that matter but are not in Google's public data. */
export const CANT_CHECK: CheckupResult['cantCheck'] = [
  { label: 'Your business description', why: 'Google does not share the description you wrote with outside tools.' },
  { label: 'Posts and updates', why: 'Not available from outside your profile.' },
  { label: 'Replies to your reviews', why: 'Google does not share owner replies with outside tools.' },
  { label: 'Services, products, and secondary categories', why: 'Only visible from inside your profile.' },
  { label: 'Questions and answers', why: 'Not available from outside your profile.' },
];

export function scorePlace(place: PlaceData, competitors: Competitor[], now = new Date()): CheckupResult {
  const reviewCount = place.userRatingCount ?? 0;
  const checks = [
    reviewCountCheck(reviewCount),
    ratingCheck(place.rating, reviewCount),
    recencyCheck(place.reviews, now),
    competitorCheck(reviewCount, competitors),
    photosCheck(place.photos),
    presenceCheck('hours', 'Business hours', 10, place.regularOpeningHours?.weekdayDescriptions?.length, 'Hours are listed.', 'Add your hours. "Are they open?" is the question people ask most, and a missing answer sends them elsewhere.'),
    presenceCheck('website', 'Website', 10, place.websiteUri, 'A website is linked.', 'Link your website. People who check your site before calling are already halfway sold.'),
    presenceCheck('phone', 'Phone number', 10, place.nationalPhoneNumber, `Phone number listed: ${place.nationalPhoneNumber ?? ''}.`, 'Add a phone number. A lot of map searches end in a tap to call.'),
    categoryCheck(place),
  ].filter((c): c is Check => c !== null);

  const earned = checks.reduce((sum, c) => sum + c.points, 0);
  const possible = checks.reduce((sum, c) => sum + c.maxPoints, 0);
  let score = Math.round((earned / possible) * 100);
  // A closed business can't score well, whatever else is on the profile.
  if (place.businessStatus && place.businessStatus !== 'OPERATIONAL') score = Math.min(score, 40);
  const grade = gradeFor(score);

  return {
    business: {
      placeId: place.id,
      name: place.displayName?.text ?? 'Your business',
      address: place.formattedAddress ?? '',
      category: place.primaryTypeDisplayName?.text,
      mapsUrl: place.googleMapsUri,
      rating: place.rating,
      reviewCount,
      status: place.businessStatus,
    },
    score,
    grade,
    headline: HEADLINES[grade],
    checks,
    competitors,
    cantCheck: CANT_CHECK,
    checkedAt: now.toISOString(),
  };
}
