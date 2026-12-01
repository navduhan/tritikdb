/**
 * Normalizes incoming HTTP request URLs for Next.js (`basePath: '/tritikbdb'`),
 * supporting both direct requests (`/tritikbdb/...`) and reverse-proxy setups
 * (such as Apache ProxyPass) that strip the `/tritikbdb` prefix before forwarding.
 */
export function normalizeIncomingUrl(rawUrl = '/', basePath = '/tritikbdb') {
  const qIdx = rawUrl.indexOf('?');
  const rawPathname = qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx);
  const search = qIdx === -1 ? '' : rawUrl.slice(qIdx);

  let pathname = rawPathname || '/';
  if (!pathname.startsWith('/')) {
    pathname = `/${pathname}`;
  }

  if (pathname === basePath || pathname.startsWith(`${basePath}/`)) {
    const trimmed =
      pathname.length > basePath.length ? pathname.replace(/\/+$/, '') : basePath;
    return `${trimmed}${search}`;
  }

  const strippedTrailing = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '';
  return `${basePath}${strippedTrailing}${search}`;
}
