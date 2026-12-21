import { getRequestHeader, getRequestURL, type H3Event } from 'h3';

/**
 * Revalidate the homepage on the same hostname that received the admin write.
 * This keeps Preview branch aliases and Production custom domains in the
 * correct Vercel ISR cache scope, and forwards cookies for Deployment Protection.
 */
export async function revalidateHomePage(event: H3Event): Promise<{ revalidated: boolean }> {
  const bypassToken = process.env.BYPASS_TOKEN?.trim();

  if (!bypassToken) {
    console.warn('[isr] BYPASS_TOKEN is missing; homepage cache was not revalidated.');
    return { revalidated: false };
  }

  const origin = getRequestURL(event).origin;
  const headers = new Headers({
    'x-prerender-revalidate': bypassToken,
  });

  const cookie = getRequestHeader(event, 'cookie');
  if (cookie) headers.set('cookie', cookie);

  // Optional automation bypass for projects using Vercel Deployment Protection.
  const protectionBypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();
  if (protectionBypass) {
    headers.set('x-vercel-protection-bypass', protectionBypass);
  }

  try {
    const response = await fetch(new URL('/', origin), {
      method: 'HEAD',
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('[isr] Homepage revalidation failed:', response.status, response.statusText);
      return { revalidated: false };
    }

    return { revalidated: true };
  } catch (error) {
    console.error('[isr] Homepage revalidation request failed:', error);
    return { revalidated: false };
  }
}
