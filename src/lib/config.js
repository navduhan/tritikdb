export const BASE_PATH = '/tritikbdb';

/**
 * Browser & SSR safe API base URL.
 * Defaults to same-origin '/tritikbdb/wheatbackend' proxied by Next.js
 * so local development and HTTPS production have zero CORS or Mixed-Content issues.
 */
export const API_BASE = (
  process.env.NEXT_PUBLIC_BACKEND_URL || `${BASE_PATH}/wheatbackend`
).replace(/\/+$/, '');

/**
 * Prefixes static public assets with Next.js basePath ('/tritikbdb') safely.
 */
export function assetPath(relPath) {
  if (!relPath) return '';
  if (/^(https?:|data:|blob:)/i.test(relPath)) return relPath;
  const clean = relPath.replace(/^\.\//, '');
  const normalized = clean.startsWith('/') ? clean : `/${clean}`;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}
