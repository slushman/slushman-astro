/**
 * POST /api/checkup/search { input, sessionToken }
 * Business suggestions for the check-up search box.
 *
 * - A name goes to Places Autocomplete (New). With a session token these suggestions are free;
 *   Google bills the details lookup that ends the session.
 * - A pasted Google Maps or share link is opened here, the business name (and map position, if any)
 *   is read from where it lands, and that goes to Text Search (New).
 * - If Autocomplete finds nothing, Text Search gets one try too, since it matches looser wording.
 *
 * Service-area businesses (no storefront, like most plumbers and cleaners) are left out by Google
 * unless we ask for them, so every request does.
 */
import { PLACES, WENTZVILLE, isAllowedOrigin, json, safeId, type Context } from '../../../src/lib/checkupServer';

interface Suggestion {
  placeId: string;
  name: string;
  detail: string;
}

type LatLng = { latitude: number; longitude: number };

/** Not businesses. Suggestions of these types go to the bottom of the list. */
const NOT_BUSINESS = new Set(['route', 'street_address', 'locality', 'postal_code', 'administrative_area_level_1', 'administrative_area_level_2', 'country', 'neighborhood', 'premise', 'geocode']);

const MAPS_LINK = /^https?:\/\/(?:[a-z0-9-]+\.)*(?:google\.[a-z.]+|goo\.gl|g\.co|share\.google)\//i;

async function autocomplete(key: string, input: string, sessionToken: string | null): Promise<Suggestion[] | null> {
  const res = await fetch(`${PLACES}/places:autocomplete`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-goog-api-key': key,
      'x-goog-fieldmask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat,suggestions.placePrediction.types',
    },
    body: JSON.stringify({
      input,
      ...(sessionToken ? { sessionToken } : {}),
      includedRegionCodes: ['us'],
      includePureServiceAreaBusinesses: true,
      locationBias: { circle: { center: WENTZVILLE, radius: 50000 } },
    }),
  });
  if (!res.ok) {
    console.error('autocomplete failed', res.status, await res.text());
    return null;
  }
  const data = (await res.json()) as {
    suggestions?: { placePrediction?: { placeId: string; types?: string[]; structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } } } }[];
  };
  const predictions = (data.suggestions ?? []).map((s) => s.placePrediction).filter((p): p is NonNullable<typeof p> => Boolean(p?.placeId));
  const isBusiness = (p: (typeof predictions)[number]) => !(p.types ?? []).some((t) => NOT_BUSINESS.has(t));
  return [...predictions.filter(isBusiness), ...predictions.filter((p) => !isBusiness(p))]
    .slice(0, 5)
    .map((p) => ({ placeId: p.placeId, name: p.structuredFormat?.mainText?.text ?? '', detail: p.structuredFormat?.secondaryText?.text ?? '' }));
}

async function textSearch(key: string, textQuery: string, near: LatLng = WENTZVILLE): Promise<Suggestion[] | null> {
  const res = await fetch(`${PLACES}/places:searchText`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-goog-api-key': key,
      'x-goog-fieldmask': 'places.id,places.displayName,places.formattedAddress',
    },
    body: JSON.stringify({
      textQuery,
      pageSize: 5,
      regionCode: 'us',
      includePureServiceAreaBusinesses: true,
      locationBias: { circle: { center: near, radius: 50000 } },
    }),
  });
  if (!res.ok) {
    console.error('text search failed', res.status, await res.text());
    return null;
  }
  const data = (await res.json()) as { places?: { id: string; displayName?: { text: string }; formattedAddress?: string }[] };
  return (data.places ?? []).map((p) => ({ placeId: p.id, name: p.displayName?.text ?? '', detail: p.formattedAddress ?? 'Serves customers in their area' }));
}

/**
 * Follows a Google Maps or share link to where it lands and pulls out the business name and map position.
 * Full links look like https://www.google.com/maps/place/Joe's+Pizza/@38.81,-90.85,17z/...
 * Others land on a search page with the name in ?q=.
 */
async function readMapsLink(link: string): Promise<{ name: string; near?: LatLng } | null> {
  let url: URL;
  try {
    const res = await fetch(link, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (compatible; check-up)' } });
    url = new URL(res.url || link);
  } catch {
    try {
      url = new URL(link);
    } catch {
      return null;
    }
  }
  const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
  const at = url.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  const near = at ? { latitude: Number(at[1]), longitude: Number(at[2]) } : undefined;
  const raw = place?.[1] ?? url.searchParams.get('q') ?? url.searchParams.get('query');
  if (!raw) return null;
  const name = decodeURIComponent(raw.replace(/\+/g, ' ')).trim();
  return name ? { name, near } : null;
}

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!isAllowedOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  if (!env.GOOGLE_PLACES_API_KEY) return json({ error: 'The check-up is not set up yet.' }, 503);
  const key = env.GOOGLE_PLACES_API_KEY;

  const body = (await request.json().catch(() => ({}))) as { input?: unknown; sessionToken?: unknown };
  const input = typeof body.input === 'string' ? body.input.trim().slice(0, 500) : '';
  const sessionToken = safeId(typeof body.sessionToken === 'string' ? body.sessionToken : null, 64);
  if (input.length < 2) return json({ suggestions: [] });

  if (MAPS_LINK.test(input)) {
    const found = await readMapsLink(input);
    if (!found) return json({ suggestions: [], error: "That link didn't lead to a business. Try typing the name instead." });
    const suggestions = await textSearch(key, found.name, found.near);
    if (!suggestions) return json({ error: 'Search is not working right now. Try again in a minute.' }, 502);
    return json({ suggestions });
  }

  const query = input.slice(0, 120);
  let suggestions = await autocomplete(key, query, sessionToken);
  // Autocomplete is picky about wording. Give the full search one try before saying "no match".
  if (suggestions && suggestions.length === 0 && query.length >= 4) suggestions = await textSearch(key, query);
  if (!suggestions) return json({ error: 'Search is not working right now. Try again in a minute.' }, 502);
  return json({ suggestions });
};
