/**
 * POST /api/checkup/lead
 * Sends a check-up request (contact details plus the audit summary) to a Go High Level inbound webhook,
 * so it lands in GHL as a contact tagged "gbp-checkup" with the source page.
 */
import { isAllowedOrigin, json, safeId, type Context } from '../../../src/lib/checkupServer';

const clean = (value: unknown, max = 200): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!isAllowedOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  // Bots fill in every field, including the hidden one. Pretend it worked.
  if (clean(body.website)) return json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: 'Add your name and a working email so I can send it over.' }, 400);
  }
  if (!env.GHL_WEBHOOK_URL) return json({ error: 'not-configured' }, 503);

  const payload = {
    name,
    first_name: name.split(/\s+/)[0],
    email,
    phone: clean(body.phone, 30),
    message: clean(body.message, 1000),
    business_name: clean(body.businessName, 200),
    place_id: safeId(clean(body.placeId, 300)) ?? '',
    maps_url: clean(body.mapsUrl, 500),
    checkup_score: typeof body.score === 'number' ? Math.round(body.score) : null,
    checkup_grade: clean(body.grade, 2),
    checkup_gaps: Array.isArray(body.gaps) ? body.gaps.map((g) => clean(g, 200)).filter(Boolean).slice(0, 12).join('\n') : '',
    source: clean(body.source, 200) || 'gbp-checkup',
    page: clean(body.page, 500),
    tags: ['gbp-checkup'],
    submitted_at: new Date().toISOString(),
  };

  const res = await fetch(env.GHL_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => null);
  if (!res?.ok) {
    console.error('GHL webhook failed', res?.status);
    return json({ error: 'not-delivered' }, 502);
  }
  return json({ ok: true });
};
