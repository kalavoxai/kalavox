export const config = {
  matcher: '/:path*',
};

const BLOCKED_API = [
  '/api/signup',
  '/api/login',
  '/api/me',
  '/api/coin-packs',
  '/api/generate-music',
  '/api/payments/manual',
];

export default function middleware(req) {
  const url = new URL(req.url);
  const path = url.pathname;

  if (process.env.COMING_SOON !== 'true') return;
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return;

  const secret = process.env.PREVIEW_SECRET;

  if (secret && url.searchParams.get('preview') === secret) {
    url.searchParams.delete('preview');
    return new Response(null, {
      status: 302,
      headers: {
        Location: url.toString(),
        'Set-Cookie': `kv_preview=${secret}; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }

  const cookie = req.headers.get('cookie') || '';
  const hasBypass = secret && cookie.includes(`kv_preview=${secret}`);
  if (hasBypass) return;

  if (path === '/coming-soon' || path === '/coming-soon/') return;
  if (path.startsWith('/assets/') || path.startsWith('/fonts/')) return;
  if (/\.(css|js|png|jpg|jpeg|svg|ico|webp|woff|woff2|ttf|txt)$/i.test(path)) return;

  if (path.startsWith('/api/fx/') || path === '/api/fx-rates') return;
  if (path.startsWith('/api/admin/')) return;

  if (BLOCKED_API.some(p => path === p || path.startsWith(p + '/'))) {
    return Response.json(
      { error: 'coming_soon', message: 'KalaVox is coming soon.' },
      { status: 503 }
    );
  }
  if (path.startsWith('/api/')) {
    return Response.json({ error: 'coming_soon' }, { status: 503 });
  }

  url.pathname = '/coming-soon/';
  url.search = '';
  return Response.redirect(url, 302);
}