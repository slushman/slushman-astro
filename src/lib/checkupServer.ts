/**
 * Helpers for the check-up's Cloudflare Pages Functions (functions/api/checkup/).
 * Server only: this is where the Google API key is used, so never import it from a page.
 */

export interface Env {
  /** Google Cloud API key with only "Places API (New)" enabled. Set it in Cloudflare Pages > Settings > Variables and secrets. */
  GOOGLE_PLACES_API_KEY?: string;
  /** Go High Level inbound webhook URL for check-up leads. Optional until the GHL workflow exists. */
  GHL_WEBHOOK_URL?: string;
}

export interface Context {
  request: Request;
  env: Env;
}

export const PLACES = 'https://places.googleapis.com/v1';

/** Around Wentzville, MO, so local businesses come up first in the search box. */
export const WENTZVILLE = { latitude: 38.8114, longitude: -90.8529 };

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

/**
 * Every lookup costs money, so only accept calls from this site's own pages
 * (slushman.com, its Cloudflare previews, and local dev).
 */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin') ?? request.headers.get('referer');
  if (!origin) return false;
  try {
    const { hostname } = new URL(origin);
    const self = new URL(request.url).hostname;
    return hostname === self || hostname === 'www.slushman.com' || hostname === 'slushman.com' || hostname.endsWith('.slushman-astro.pages.dev') || hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

/** Google place IDs and session tokens are URL-safe strings. Reject anything else before it hits the API. */
export const safeId = (value: string | null | undefined, max = 300): string | null =>
  value && value.length <= max && /^[A-Za-z0-9_-]+$/.test(value) ? value : null;
