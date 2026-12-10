/**
 * POST /api/checkup/search { input, sessionToken }
 * Business name suggestions for the check-up search box (Places Autocomplete, New).
 * With a session token, these suggestions are free; Google bills the details lookup that ends the session.
 */
import { PLACES, WENTZVILLE, isAllowedOrigin, json, safeId, type Context } from '../../../src/lib/checkupServer';

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!isAllowedOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  if (!env.GOOGLE_PLACES_API_KEY) return json({ error: 'The check-up is not set up yet.' }, 503);

  const body = (await request.json().catch(() => ({}))) as { input?: unknown; sessionToken?: unknown };
  const input = typeof body.input === 'string' ? body.input.trim().slice(0, 120) : '';
  const sessionToken = safeId(typeof body.sessionToken === 'string' ? body.sessionToken : null, 64);
  if (input.length < 2) return json({ suggestions: [] });

  const key = env.GOOGLE_PLACES_API_KEY;
  const ask = (businessesOnly: boolean) =>
    fetch(`${PLACES}/places:autocomplete`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': key,
        'x-goog-fieldmask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat',
      },
      body: JSON.stringify({
        input,
        ...(sessionToken ? { sessionToken } : {}),
        includedRegionCodes: ['us'],
        locationBias: { circle: { center: WENTZVILLE, radius: 50000 } },
        // Businesses only, not streets or cities.
        ...(businessesOnly ? { includedPrimaryTypes: ['establishment'] } : {}),
      }),
    });
  let res = await ask(true);
  // If Google ever stops accepting the business-only filter, fall back to plain suggestions instead of breaking.
  if (res.status === 400) res = await ask(false);
  if (!res.ok) {
    console.error('autocomplete failed', res.status, await res.text());
    return json({ error: 'Search is not working right now. Try again in a minute.' }, 502);
  }

  const data = (await res.json()) as {
    suggestions?: { placePrediction?: { placeId: string; structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } } } }[];
  };
  const suggestions = (data.suggestions ?? [])
    .map((s) => s.placePrediction)
    .filter((p): p is NonNullable<typeof p> => Boolean(p?.placeId))
    .slice(0, 5)
    .map((p) => ({ placeId: p.placeId, name: p.structuredFormat?.mainText?.text ?? '', detail: p.structuredFormat?.secondaryText?.text ?? '' }));
  return json({ suggestions });
};
