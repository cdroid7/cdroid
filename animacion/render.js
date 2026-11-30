// Renderiza escena.html a video MP4 (9 s, 30 fps, 1080x1920, sin audio).
// Uso: node render.js <ruta a node_modules/three> [segundos separados por coma para probar]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const threeDir = process.argv[2];
const test = process.argv[3];
const FPS = 30, DUR = 9, W = 1080, H = 1920;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('error:', e.message));
  if (threeDir) await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => {
    r.fulfill({ path: path.join(threeDir, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' });
  });
  await p.goto('file://' + path.join(__dirname, 'escena.html') + `?render&w=${W}&h=${H}`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const out = path.join(__dirname, 'frames');
  fs.mkdirSync(out, { recursive: true });
  const times = test ? test.split(',').map(Number) : [...Array(FPS * DUR).keys()].map(i => i / FPS);
  for (let i = 0; i < times.length; i++) {
    await p.evaluate(t => window.renderAt(t), times[i]);
    const name = test ? `test_${times[i]}.png` : `f${String(i).padStart(4, '0')}.png`;
    await p.screenshot({ path: path.join(out, name) });
    if (i % 30 === 0) console.log('frame', i, '/', times.length);
  }
  await b.close();
  if (!test) {
    execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${out}/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart -an ${path.join(__dirname, 'escena.mp4')}`);
    console.log('video listo');
  }
})();
