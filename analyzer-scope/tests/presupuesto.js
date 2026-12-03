/* Presupuesto de Analyzer Scope: que el crecimiento no degrade la app sin avisar (docs/PRESUPUESTO.md).
 *
 *   cd tests && npm test          (lo ejecuta después de smoke.js)
 *   node presupuesto.js           (solo el presupuesto)
 *
 * Límites en presupuesto.json. Sale con código 1 si se pasa alguno. */
const path = require('path'), fs = require('fs'), zlib = require('zlib');
let pw; try { pw = require('playwright'); } catch (e) { if (!process.env.PLAYWRIGHT_PATH) throw e; pw = require(process.env.PLAYWRIGHT_PATH); }
const FILE = path.resolve(process.env.APP || path.join(__dirname, '..', 'dist', 'analyzer-scope.html'));
const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'presupuesto.json'), 'utf8'));
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
let ok = 0, bad = 0;
const check = (name, v, max, u) => { const c = v <= max; c ? ok++ : bad++; console.log(' ', c ? '✓' : '✗', name + ':', v, u, '(máx. ' + max + ' ' + u + ')'); };

(async () => {
  console.log('\nPresupuesto (tests/presupuesto.json)');
  const html = fs.readFileSync(FILE), txt = html.toString('utf8');
  check('tamaño del HTML', Math.round(html.length / 1024), L.html_kb, 'KB');
  check('tamaño servido con gzip', Math.round(zlib.gzipSync(html, { level: 6 }).length / 1024), L.html_gzip_kb, 'KB');
  const js = (txt.match(/<script>([\s\S]*?)<\/script>/g) || []).reduce((n, s) => n + s.length, 0);
  check('JavaScript que se analiza al abrir', Math.round(js / 1024), L.js_inicio_kb, 'KB');
  // las partes más grandes, para saber qué crece
  const partes = [];
  txt.replace(/<script type="text\/plain" id="([^"]+)">([\s\S]*?)<\/script>/g, (_, id, c) => partes.push([id + ' (gzip, al usarlo)', c.length]));
  const k = txt.match(/<script>const FONT_OS[\s\S]*?<\/script>/); if (k) ['FONT_OS', 'EJEMPLOS', 'SCRIPTS_BASE', 'CATALOGO'].forEach(n => { const i = k[0].indexOf('const ' + n + '='), j = k[0].indexOf(';const ', i + 5); if (i >= 0) partes.push([n, (j < 0 ? k[0].length : j) - i]); });
  partes.push(['estilos', ((txt.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1]).length], ['código de la app (src/js)', (txt.match(/<script>(?!const FONT_OS)[\s\S]*?<\/script>/g) || []).filter(s => s.length > 50000).reduce((n, s) => n + s.length, 0)]);
  console.log('    partes:', partes.sort((a, b) => b[1] - a[1]).map(([n, v]) => n + ' ' + Math.round(v / 1024) + ' KB').join(' · '));

  const b = await pw.chromium.launch({ headless: true, ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}) });
  // arranque: escritorio y móvil (CPU ×4), mediana de 3
  for (const [nom, cpu, max] of [['arranque (escritorio)', 1, L.arranque_ms], ['arranque (móvil, CPU ×4)', 4, L.arranque_movil_ms]]) {
    const t = [];
    for (let i = 0; i < 3; i++) {
      const c = await b.newContext({ viewport: cpu > 1 ? { width: 390, height: 844 } : { width: 1366, height: 800 } }); await c.route(/^https?:/, r => r.abort());
      const p = await c.newPage(); const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await p.goto('file://' + FILE); await p.waitForFunction(() => window.T_ARRANQUE != null, null, { timeout: 30000 });
      t.push(await p.evaluate(() => window.T_ARRANQUE)); await c.close();
    }
    check(nom, t.sort((a, b) => a - b)[1], max, 'ms');
  }
  // lo pesado no se carga al abrir + sin errores JS
  {
    const c = await b.newContext(); await c.route(/^https?:/, r => r.abort()); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(String(e)));
    await p.goto('file://' + FILE); await p.waitForTimeout(600);
    check('librerías pesadas cargadas al abrir (jsPDF, GifTool)', await p.evaluate(() => (window.jspdf ? 1 : 0) + (window.GifTool ? 1 : 0)), 0, '');
    check('errores JS al abrir', err.length, 0, err.join(' | ')); await c.close();
  }
  // accesibilidad (axe-core): fallos graves o críticos en portada, señal, menús y pestañas; ES/EN, claro/oscuro, escritorio/móvil
  const graves = new Map();
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 844 }]) for (const lang of ['es', 'en']) for (const light of [false, true]) {
    const c = await b.newContext({ viewport: vp, reducedMotion: 'reduce' }); await c.route(/^https?:/, r => r.abort()); const p = await c.newPage();
    await p.goto('file://' + FILE); await p.waitForTimeout(300); await p.addScriptTag({ content: AXE });
    const run = async tag => { for (const v of await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id + ' ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))) { if (!graves.has(v)) graves.set(v, []); graves.get(v).push(vp.width + '/' + lang + '/' + (light ? 'claro' : 'oscuro') + '/' + tag); } };
    if (lang === 'es' && !light) await run('portada');
    await p.click('#ldIn'); await p.evaluate(([lang, light]) => { setLang(lang); setTheme(light); if ($('gdS').offsetParent) $('gdS').click(); $('emEx').click(); }, [lang, light]); await p.waitForTimeout(900);
    await run('señal');
    for (const g of ['#gRu', '#gMo', '#gEx', '#gAj']) { await p.click(g + ' .gb').catch(() => { }); await p.waitForTimeout(120); await run(g); await p.keyboard.press('Escape'); }
    await p.click('#bMore').catch(() => { }); await p.waitForTimeout(120); await run('menú'); await p.keyboard.press('Escape');
    for (const t of ['D', 'C', 'M', 'K', 'X', 'F', 'G', 'I', 'O']) { await p.evaluate(t => showTab(t), t); await p.waitForTimeout(150); await run('pestaña ' + t); }
    await c.close();
  }
  for (const [v, d] of graves) console.log('    axe:', v, '←', d.slice(0, 3).join(', '), d.length > 3 ? '(+' + (d.length - 3) + ')' : '');
  check('accesibilidad: fallos graves (axe)', graves.size, L.axe_graves, '');
  await b.close();
  console.log('\nPRESUPUESTO: ' + ok + ' dentro, ' + bad + ' fuera');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
