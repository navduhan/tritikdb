import http from 'node:http';
import next from 'next';
import { normalizeIncomingUrl } from './src/lib/serverUrl.mjs';

const port = Number.parseInt(process.env.PORT || '3710', 10);
const hostname = process.env.HOSTNAME || '0.0.0.0';

const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();

const server = http.createServer((req, res) => {
  req.url = normalizeIncomingUrl(req.url || '/');
  handle(req, res);
});

// Allow long-running whole-proteome PPI/Consensus API proxy requests up to 5 minutes
server.headersTimeout = 310_000;
server.requestTimeout = 300_000;

server.listen(port, hostname, () => {
  console.log(`[tritikdb] Next.js production server listening on http://${hostname}:${port}`);
});
