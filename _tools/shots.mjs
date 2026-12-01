// node shots.mjs <url-path> <name> [width] [height]  -> section screenshots into scratchpad/shots
import { chromium } from 'playwright-core';
const [, , p = '/', name = 'home', w = '1440', h = '900', mode = 'sections'] = process.argv;
const OUT = 'C:/Users/thenk/AppData/Local/Temp/claude/5528fb355a181032/ca1ecbaf-91a2-4253-8153-627cd94ca493/scratchpad/shots';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const mobile = +w < 700;
const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
await pg.goto('http://localhost:8790' + p, { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: '.rv-up{opacity:1!important;transform:none!important}' });
await pg.evaluate(() => document.querySelectorAll('[data-print]').forEach(e => e.classList.add('printed')));
const H = await pg.evaluate(() => document.documentElement.scrollHeight);
let i = 0;
for (let y = 0; y < H; y += +h - 60) {
  await pg.evaluate(y => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y); }, y);
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: `${OUT}/${name}_${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 });
}
console.log(name, 'height', H, 'shots', i, 'overflowX', await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'errors', errs);
await b.close();
