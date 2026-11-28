// Renderiza portada.html a PNG 2560x1440. Uso: node render.js [ruta_a_node_modules/three]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const threeDir = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  p.on('console', m => console.log('console:', m.text()));
  p.on('pageerror', e => console.log('error:', e.message));
  if (threeDir) await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => {
    const rel = r.request().url().split('three@0.160.0/')[1];
    r.fulfill({ path: path.join(threeDir, rel), contentType: 'application/javascript' });
  });
  await p.goto('file://' + path.join(__dirname, 'portada.html') + '?render');
  await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(__dirname, 'portada_youtube.png') });
  await b.close();
})();
