/**
 * GET /api/checkup/details?place={placeId}&session={sessionToken}
 * Pulls the public profile, looks up nearby businesses in the same category, and returns the scored check-up.
 *
 * Cost (Google's prices, Dec 2026): the details lookup bills as "Place Details Enterprise + Atmosphere"
 * (1,000 free a month, then $25 per 1,000) and the competitor lookup as "Nearby Search Enterprise".
 * Set a daily quota in Google Cloud so a busy day can't surprise you.
 */
import { scorePlace, type Competitor, type PlaceData } from '../../../src/lib/checkup';
import { PLACES, isAllowedOrigin, json, safeId, type Context } from '../../../src/lib/checkupServer';

const DETAIL_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'reviews',
  'photos',
  'regularOpeningHours',
  'websiteUri',
  'nationalPhoneNumber',
  'primaryType',
  'primaryTypeDisplayName',
  'businessStatus',
  'googleMapsUri',
].join(',');

async function nearbyCompetitors(place: PlaceData, key: string): Promise<Competitor[]> {
  if (!place.primaryType || !place.location) return [];
  const res = await fetch(`${PLACES}/places:searchNearby`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-goog-api-key': key,
      'x-goog-fieldmask': 'places.id,places.displayName,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({
      includedPrimaryTypes: [place.primaryType],
      maxResultCount: 6,
      rankPreference: 'POPULARITY',
      // About 10 miles, which is roughly how far people in western St. Charles County drive for most things.
      locationRestriction: { circle: { center: place.location, radius: 16000 } },
    }),
  }).catch(() => null);
  if (!res?.ok) return [];
  const data = (await res.json()) as { places?: (PlaceData & { id: string })[] };
  return (data.places ?? [])
    .filter((p) => p.id !== place.id)
    .slice(0, 5)
    .map((p) => ({ name: p.displayName?.text ?? 'A competitor', rating: p.rating, reviewCount: p.userRatingCount ?? 0 }));
}

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (!isAllowedOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  if (!env.GOOGLE_PLACES_API_KEY) return json({ error: 'The check-up is not set up yet.' }, 503);

  const url = new URL(request.url);
  const placeId = safeId(url.searchParams.get('place'));
  const session = safeId(url.searchParams.get('session'), 64);
  if (!placeId) return json({ error: 'Pick your business from the list first.' }, 400);

  const detailsUrl = new URL(`${PLACES}/places/${placeId}`);
  if (session) detailsUrl.searchParams.set('sessionToken', session);
  const res = await fetch(detailsUrl, {
    headers: { 'x-goog-api-key': env.GOOGLE_PLACES_API_KEY, 'x-goog-fieldmask': DETAIL_FIELDS },
  });
  if (res.status === 404 || res.status === 400) return json({ error: "We couldn't find that business on Google." }, 404);
  if (!res.ok) {
    console.error('details failed', res.status, await res.text());
    return json({ error: 'Google is not answering right now. Try again in a minute.' }, 502);
  }

  const place = (await res.json()) as PlaceData;
  const competitors = await nearbyCompetitors(place, env.GOOGLE_PLACES_API_KEY);
  return json(scorePlace(place, competitors));
};
