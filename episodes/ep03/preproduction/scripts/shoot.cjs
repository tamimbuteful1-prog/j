// Render storyboard stills: node scripts/shoot.cjs H1 S1A ...
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
srv.listen(4590, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const f of process.argv.slice(2)) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    p.on('console', m => { if (m.type() === 'error') console.log(f, 'console:', m.text()); });
    p.on('pageerror', e => console.log(f, 'pageerror:', e.message));
    const t = Date.now();
    await p.goto(`http://localhost:4590/rig/index.html?f=${f}`);
    await p.waitForFunction(() => window.__ready || window.__error, null, { timeout: 600000 });
    const err = await p.evaluate(() => window.__error); if (err) { console.log(f, 'ERROR', err); await p.close(); continue; }
    await p.locator('#stage').screenshot({ path: path.join(ROOT, 'frames', `${f}.png`) });
    console.log(f, 'ok', ((Date.now() - t) / 1000).toFixed(1) + 's');
    await p.close();
  }
  await b.close(); srv.close();
});
