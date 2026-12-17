import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAgentRoute } from './travel-agent.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const envText = await readFile(path.join(root, '.env'), 'utf8').catch(() => '');
for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
}
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};
const json = (res, status, data) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(data));
};

http.createServer(async (req, res) => {
  const pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
  if (pathname === '/api/travel-agent') {
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 64000) return json(res, 413, { error: '请求内容过长' });
    }
    try {
      const body = JSON.parse(raw);
      const result = await buildAgentRoute(body);
      return json(res, 200, result);
    } catch (error) {
      return json(res, error.status || 500, { error: error.message || '路线生成失败' });
    }
  }
  if (pathname === '/api/health') return json(res, 200, { ok: true, agentConfigured: Boolean(process.env.DEEPSEEK_API_KEY) });
  if (pathname.startsWith('/.env') || pathname.startsWith('/.git')) return json(res, 404, { error: 'Not found' });
  const safe = path.normalize(decodeURIComponent(pathname)).replace(/^[/\\]+/, '');
  const file = path.resolve(root, safe || 'index.html');
  if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) return json(res, 403, { error: 'Forbidden' });
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'x-content-type-options': 'nosniff' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}).listen(Number(process.env.PORT || 8000), process.env.HOST || '127.0.0.1', () => {
  console.log(`Tripwise ready at http://${process.env.HOST || '127.0.0.1'}:${process.env.PORT || 8000}`);
});
