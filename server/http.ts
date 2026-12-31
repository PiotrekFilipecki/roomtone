import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpServer } from './mcp.ts';

const buildDir = new URL('../dist/', import.meta.url);
const assetName = /^\/assets\/[\w.-]+\.(?:css|js|woff2|png|webp)$/;
const mimeTypes: Record<string, string> = {
  css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  html: 'text/html; charset=utf-8', woff2: 'font/woff2', png: 'image/png', webp: 'image/webp'
};

const send = (res: ServerResponse, status: number, message: string) => {
  res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }).end(message);
};

function isAllowedRequest(req: IncomingMessage, publicOrigin?: URL) {
  const port = req.socket.localPort;
  const hosts = publicOrigin ? [publicOrigin.host] : [`localhost:${port}`, `127.0.0.1:${port}`];
  const origins = publicOrigin ? [publicOrigin.origin] : hosts.map(host => `http://${host}`);
  return Boolean(req.headers.host && hosts.includes(req.headers.host)
    && (!req.headers.origin || origins.includes(req.headers.origin)));
}

async function handleMcp(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'allow': 'POST', 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Send MCP messages using POST.' } }));
    return;
  }
  const mcp = createMcpServer();
  // Stateless HTTP uses a new transport for every request. Tools only read fixtures.
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.once('close', () => { void mcp.close(); });
  res.setHeader('cache-control', 'no-store');
  await mcp.connect(transport);
  await transport.handleRequest(req, res);
}

async function serveBuild(path: string, req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  const file = path === '/' ? 'index.html' : path.slice(1);
  const isAsset = assetName.test(path);
  if (!isAsset && file !== 'index.html' && file !== 'callback.html') return send(res, 404, 'Not found');

  try {
    const body = await readFile(new URL(file, buildDir));
    const extension = file.slice(file.lastIndexOf('.') + 1);
    res.writeHead(200, {
      'content-type': mimeTypes[extension],
      // Vite fingerprints the generated assets by content. HTML must pick up new deploys.
      'cache-control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
      'content-length': body.byteLength
    }).end(req.method === 'HEAD' ? undefined : body);
  } catch (reason) {
    if ((reason as NodeJS.ErrnoException).code === 'ENOENT') return send(res, 404, 'Not found');
    throw reason;
  }
}

export async function createRoomtoneServer(options: { dev?: boolean; publicOrigin?: URL } = {}) {
  const vite = options.dev
    ? await import('vite').then(({ createServer: createVite }) => createVite({ server: { middlewareMode: true, hmr: false } }))
    : undefined;

  const server = createServer(async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff');
    if (!isAllowedRequest(req, options.publicOrigin)) return send(res, 403, 'Origin or host not allowed');
    const path = req.url?.split('?')[0];
    if (!path) return send(res, 400, 'Missing path');

    try {
      if (path === '/api/mcp') {
        await handleMcp(req, res);
        return;
      }
      if (vite) {
        vite.middlewares(req, res, () => send(res, 404, 'Not found'));
        return;
      }
      await serveBuild(path, req, res);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) send(res, 500, 'Request failed');
      else res.end();
    }
  });
  if (vite) server.once('close', () => { void vite.close(); });
  return server;
}

if (import.meta.main) {
  const dev = process.argv.includes('--dev');
  const publicOrigin = process.env.ROOMTONE_ORIGIN ? new URL(process.env.ROOMTONE_ORIGIN) : undefined;
  // 4173 is Vite’s conventional preview port, reused for this app’s single server.
  const port = Number(process.env.PORT ?? 4173);
  const host = process.env.HOST ?? '127.0.0.1';
  const server = await createRoomtoneServer({ dev, publicOrigin });
  server.listen(port, host, () => console.log(`Roomtone on http://${host}:${port}`));
}
