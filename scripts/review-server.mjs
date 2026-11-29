import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export async function serveReviewBuild(checkout) {
  const dist = join(checkout, 'dist');
  const mime = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const server = createServer(async (req, res) => {
    const path = resolve(dist, '.' + new URL(req.url, 'http://localhost').pathname);
    try {
      if (path !== dist && !path.startsWith(dist + '/')) throw new Error('Invalid review path');
      const isDir = (await stat(path)).isDirectory();
      const file = isDir ? join(path, 'index.html') : path;
      res.setHeader('Content-Type', mime[file.split('.').pop()] ?? 'application/octet-stream');
      res.end(await readFile(file));
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, url: 'http://127.0.0.1:' + server.address().port };
}
