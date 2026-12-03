/* Versión web instalable (dist/web, docs/PWA.md): Chrome la da por instalable, el service worker queda activo
 * y la app abre sin conexión. Servidor local http (localhost cuenta como origen seguro). */
const path = require('path'), fs = require('fs'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { if (!process.env.PLAYWRIGHT_PATH) throw e; pw = require(process.env.PLAYWRIGHT_PATH); }
const W = path.join(__dirname, '..', 'dist', 'web');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
let ok = 0, bad = 0;
const check = (name, cond, extra = '') => { cond ? ok++ : bad++; console.log(' ', cond ? '✓' : '✗', name, cond ? '' : extra); };

(async () => {
  console.log('\nVersión web instalable (dist/web)');
  const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; const p = path.join(W, f);
    if (!p.startsWith(W) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
  await new Promise(res => srv.listen(0, '127.0.0.1', res)); const URL_ = 'http://localhost:' + srv.address().port + '/';
  const man = JSON.parse(fs.readFileSync(path.join(W, 'manifest.webmanifest'), 'utf8'));
  check('manifiesto: nombre, inicio, standalone, icono 512 y maskable', man.name && man.start_url && man.display === 'standalone' && man.icons.some(i => i.sizes === '512x512' && i.purpose === 'any') && man.icons.some(i => i.purpose === 'maskable'));
  check('iconos del manifiesto existen', man.icons.every(i => fs.existsSync(path.join(W, i.src))));
  // perfil persistente (en incógnito Chrome nunca ofrece instalar)
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'as-pwa-'));
  const c = await pw.chromium.launchPersistentContext(dir, { headless: true, ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}) }); const p = c.pages()[0] || await c.newPage(); const err = []; p.on('pageerror', e => err.push(String(e)));
  await p.goto(URL_); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(500);
  check('service worker activo y controlando la página', await p.evaluate(() => !!navigator.serviceWorker.controller));
  const s = await c.newCDPSession(p); const inst = await s.send('Page.getInstallabilityErrors');
  check('Chrome la da por instalable', inst.installabilityErrors.length === 0, JSON.stringify(inst.installabilityErrors));
  await c.setOffline(true); await p.reload(); await p.waitForFunction(() => window.T_ARRANQUE != null, null, { timeout: 10000 }).catch(() => { });
  check('sin conexión: la app abre', await p.evaluate(() => window.T_ARRANQUE != null && typeof loadFiles === 'function'));
  await p.click('#ldIn').catch(() => { }); await p.evaluate(() => { if ($('gdS').offsetParent) $('gdS').click(); $('emEx').click(); }); await p.waitForTimeout(800);
  check('sin conexión: carga el ejemplo y el PDF tiene su generador', await p.evaluate(async () => CH.some(c => c.x) && (await vendor('jspdf'), !!window.jspdf)));
  check('sin errores JS', err.length === 0, err.join(' | '));
  await c.close(); srv.close(); fs.rmSync(dir, { recursive: true, force: true });
  console.log('\nPWA: ' + ok + ' correctas, ' + bad + ' fallidas');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
