/**
 * Revalidate the homepage cache for the deployment currently handling the
 * admin write. Vercel scopes x-prerender-revalidate to this deployment.
 */
export async function revalidateHomePage(): Promise<{ revalidated: boolean }> {
  const bypassToken = process.env.VERCEL_BYPASS_TOKEN?.trim();
  const deploymentHost = process.env.VERCEL_URL?.trim();

  if (!bypassToken || !deploymentHost) {
    console.warn('[isr] VERCEL_BYPASS_TOKEN or VERCEL_URL is missing; homepage cache was not revalidated.');
    return { revalidated: false };
  }

  const hostname = deploymentHost
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');

  const headers = new Headers({
    'x-prerender-revalidate': bypassToken,
  });

  // Optional: allow the self-request to pass Vercel Deployment Protection
  // when this project has configured an automation bypass secret.
  const protectionBypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();
  if (protectionBypass) {
    headers.set('x-vercel-protection-bypass', protectionBypass);
  }

  try {
    const response = await fetch(`https://${hostname}/`, {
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
