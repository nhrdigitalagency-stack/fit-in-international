interface PagesContext {
  request: Request;
  next: () => Promise<Response>;
}

/**
 * Ensures Cloudflare Pages preview deployments (*.pages.dev) are never indexed
 * by search engines while production (fitininternational.com) remains indexable.
 */
export async function onRequest(context: PagesContext): Promise<Response> {
  const response = await context.next();
  const hostname = new URL(context.request.url).hostname.toLowerCase();

  if (
    hostname !== 'fitininternational.com' &&
    hostname !== 'www.fitininternational.com'
  ) {
    const patched = new Response(response.body, response);
    patched.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return patched;
  }

  return response;
}
