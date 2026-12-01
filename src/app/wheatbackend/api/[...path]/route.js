export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const FALLBACK_PUBLIC_BACKEND = 'https://bioinfo.usu.edu/wheatbackend';

function getCandidateUpstreams() {
  if (process.env.WHEATBACKEND_INTERNAL_URL) {
    return [process.env.WHEATBACKEND_INTERNAL_URL.replace(/\/+$/, '')];
  }
  return ['http://127.0.0.1:3715', FALLBACK_PUBLIC_BACKEND];
}

async function proxyRequest(request, context) {
  const resolvedParams = await context.params;
  const pathSegments = Array.isArray(resolvedParams?.path) ? resolvedParams.path : [];
  const subPath = pathSegments.map((seg) => encodeURIComponent(seg)).join('/');
  const search = request.nextUrl.search || '';

  const method = request.method || 'GET';
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

  const forwardHeaders = new Headers();
  const contentType = request.headers.get('content-type');
  const accept = request.headers.get('accept');
  if (contentType) forwardHeaders.set('content-type', contentType);
  if (accept) forwardHeaders.set('accept', accept);

  const upstreams = getCandidateUpstreams();
  let lastError = null;

  for (const base of upstreams) {
    const targetUrl = `${base}/api/${subPath}${search}`;
    try {
      const upstreamRes = await fetch(targetUrl, {
        method,
        headers: forwardHeaders,
        body: hasBody ? bodyBuffer : undefined,
        cache: 'no-store',
      });

      const responseHeaders = new Headers();
      const resContentType = upstreamRes.headers.get('content-type');
      const resDisposition = upstreamRes.headers.get('content-disposition');
      if (resContentType) responseHeaders.set('content-type', resContentType);
      if (resDisposition) responseHeaders.set('content-disposition', resDisposition);
      responseHeaders.set('cache-control', 'no-store');

      return new Response(upstreamRes.body, {
        status: upstreamRes.status,
        headers: responseHeaders,
      });
    } catch (err) {
      lastError = err;
    }
  }

  return Response.json(
    {
      error: 'Unable to reach TritiKBdb backend service.',
      detail: lastError ? 'Upstream connection failed' : 'Unknown upstream error',
    },
    { status: 502 }
  );
}

export async function GET(request, context) {
  return proxyRequest(request, context);
}

export async function POST(request, context) {
  return proxyRequest(request, context);
}

export async function HEAD(request, context) {
  return proxyRequest(request, context);
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
