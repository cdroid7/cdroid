const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await p.goto('file://' + __dirname + '/portada.svg');
  await p.screenshot({ path: __dirname + '/portada_youtube.png' });
  await b.close();
})();
