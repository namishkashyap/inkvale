// Interaction smoke tests for the Inkvale concept site (needs serve.mjs running on 8790)
import { chromium } from 'playwright-core';
const B = process.env.ORIGIN || 'http://localhost:8790';
const START = process.env.START || '/';
const U = p => B + START.replace(/\/$/, '') + p;
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const results = [];
const ok = (name, pass, info = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`);
const page = async (opts = {}) => { const p = await b.newPage(opts); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.addInitScript(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; }); return p; };

// 1. every internal link resolves
{
  const p = await page();
  const seen = new Set(), queue = [START], bad = [];
  while (queue.length) {
    const u = queue.shift(); if (seen.has(u)) continue; seen.add(u);
    const r = await p.goto(B + u); if (!r.ok()) { bad.push(`${u} ${r.status()}`); continue; }
    const links = await p.$$eval('a[href^="/"]', as => as.map(a => a.getAttribute('href').split('#')[0].split('?')[0]).filter(Boolean));
    links.forEach(l => { if (!seen.has(l)) queue.push(l); });
    const imgs = await p.$$eval('img', is => is.filter(i => i.complete && i.naturalWidth === 0 && !i.src.includes('ytimg')).map(i => i.getAttribute('src')));
    if (imgs.length) bad.push(`${u} broken img: ${imgs.join(', ')}`);
    if (p.errs.length) bad.push(`${u} js: ${p.errs.join(' | ')}`), p.errs = [];
  }
  ok(`crawl ${seen.size} internal pages, links + images`, !bad.length, bad.join(' ; '));
  const wa = await p.goto(U('/')), waLinks = await p.$$eval('a[href*="wa.me"]', as => [...new Set(as.map(a => a.href.split('?')[0]))]);
  ok('WhatsApp links carry no phone number', waLinks.every(h => h === 'https://wa.me/'), waLinks.join(', '));
  await p.close();
}
// 2. quote form validation + WhatsApp hand-off
{
  const p = await page();
  await p.goto(U('/'));
  await p.click('#quote-form button[type=submit]');
  const errs = await p.$$eval('#quote-form .field.err', e => e.length);
  ok('quote form blocks empty submit', errs === 2, `${errs} fields flagged`);
  await p.fill('#f-name', 'Test Buyer'); await p.fill('#f-phone', '98765 43210'); await p.fill('#f-co', 'Test Foods');
  await p.click('#quote-form label.opt:has-text("Blister Foils")');
  await p.fill('#f-notes', 'Need batch + expiry on pouches, 40 m/min');
  await p.click('#quote-form button[type=submit]');
  await p.waitForTimeout(1200);
  const sent = await p.$eval('#quote-form form', f => f.classList.contains('sent'));
  const preview = await p.$eval('#quote-form form', f => f.dataset.preview || '');
  const toastOn = await p.evaluate(() => document.querySelector('.demo-toast.show')?.textContent || '');
  const opened = await p.evaluate(() => window.__opened.length);
  ok('quote form: success state, demo notice, nothing sent', sent && preview.includes('Blister Foils & Pouches') && preview.includes('Test Buyer') && /nothing was sent/i.test(toastOn) && opened === 0, toastOn.slice(0, 80));
  // contact links are intercepted with a demo notice
  await p.click('.wa-fab a'); await p.waitForTimeout(300);
  ok('WhatsApp button shows demo notice instead of opening', /not connected/i.test(await p.evaluate(() => document.querySelector('.demo-toast')?.textContent || '')) && p.url().startsWith(B));
  await p.close();
}
// 2b. no real-world details anywhere in the rendered pages
{
  const p = await page(); const hits = [];
  const BAD = /codejet|code jet|jalandhar|punjab|india|919779|9779168079|naresh|hoshiarpur|rama mandi|1440\d\d|gstin|\bgst\b|₹|\bmrp\b|\bist\b|trustseal|indiamart|nestl|cadbury|verka|daawat|cremica|bisleri|gmail|ytimg/i;
  for (const u of ['/', '/about-us/', '/products/', '/products/b200-batch-coder/', '/products/r2-roll-rewinder/', '/blog/', '/blog/tij-or-cij-which-coder-fits/', '/contact-us/', '/terms-of-supply/', '/privacy-policy/']) {
    await p.goto(U(u)); const html = await p.content(); const m = html.match(BAD); if (m) hits.push(`${u}: "${m[0]}"`);
  }
  ok('no real client details in any page', !hits.length, hits.join(', '));
  await p.close();
}
// 3. contact form preselect via ?product=
{
  const p = await page(); await p.goto(U('/contact-us/?product=Laser%20Marking'));
  ok('contact form preselects product from URL', (await p.$eval('#f-prod', s => s.value)) === 'Laser Marking');
  await p.close();
}
// 4. catalogue filters, search, sort, quick view
{
  const p = await page(); await p.goto(U('/products/'));
  const n0 = await p.$$eval('#pgrid .pcard', c => c.length);
  await p.check('input[name=cat][value="Handheld Printer"]');
  const n1 = await p.$$eval('#pgrid .pcard', c => c.length);
  await p.click('#clearF'); await p.fill('#q', 'rewind');
  const n2 = await p.$$eval('#pgrid .pcard h3', c => c.map(x => x.textContent));
  await p.fill('#q', ''); await p.selectOption('#sort', 'hl');
  const first = await p.$eval('#pgrid .pcard h3', h => h.textContent);
  ok('catalogue filter/search/sort', n0 === 6 && n1 === 2 && n2.length === 1 && /Rewinder/.test(n2[0]) && /B200/.test(first), `all=${n0} handheld=${n1} search=${n2} topPrice=${first}`);
  await p.hover('#pgrid .pcard'); await p.click('#pgrid .pcard .qv');
  const open = await p.$eval('#qv', m => m.classList.contains('open'));
  await p.keyboard.press('Escape');
  const closed = await p.$eval('#qv', m => !m.classList.contains('open'));
  ok('quick view opens and closes with Esc', open && closed);
  await p.close();
}
// 5. FAQ toggle + finder
{
  const p = await page(); await p.goto(U('/'));
  const d = p.locator('#faq details').nth(1);
  await d.locator('summary').click(); await p.waitForTimeout(500);
  ok('FAQ opens', await d.evaluate(e => e.open));
  await p.click('#finder label.opt:has-text("Metal")'); await p.click('#finder label.opt:has-text("Permanent")');
  ok('finder: metal + permanent → Laser', /Laser Marking/.test(await p.textContent('#finder .result-name')));
  await p.click('#finder label.opt:has-text("Pipes")'); await p.click('#finder label.opt:has-text("Fast")'); await p.click('#finder label.opt:has-text("Batch, dates")');
  ok('finder: pipes + fast → CIJ', /Continuous Inkjet/.test(await p.textContent('#finder .result-name')));
  await p.click('#finder label.opt:has-text("Cartons")'); await p.click('#finder label.opt:has-text("No conveyor")');
  ok('finder: cartons + no conveyor → Handheld', /Handheld/.test(await p.textContent('#finder .result-name')));
  // live line: batch input reaches packs
  await p.fill('#batch', 'zz99');
  await p.evaluate(() => document.getElementById('stage').ivStep(6));
  const txt = await p.$$eval('.pack .code', cs => cs.map(c => c.textContent).join(' '));
  ok('live line prints the typed batch code', txt.includes('B:ZZ99'));
  await p.close();
}
// 6. mobile: menu + no overflow on every page
{
  const p = await page({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const over = [];
  for (const u of ['/', '/about-us/', '/products/', '/products/b200-batch-coder/', '/blog/', '/blog/choosing-a-batch-coding-machine/', '/contact-us/', '/terms-of-supply/']) {
    await p.goto(U(u)); const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    if (w[0] > w[1]) over.push(`${u} ${w[0]}px`);
  }
  ok('mobile: no horizontal overflow', !over.length, over.join(', '));
  await p.goto(U('/')); await p.click('.burger'); await p.waitForTimeout(700);
  ok('mobile menu opens', await p.evaluate(() => document.body.classList.contains('menu-open') && getComputedStyle(document.querySelector('.mobile-menu')).visibility === 'visible'));
  await p.close();
  // phones with battery saver / reduce motion on must still get a running line, with a working pause
  const m = await page({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await m.goto(U('/')); await m.$eval('#stage', s => s.scrollIntoView({ block: 'center' }));
  const belt = () => m.$eval('#stage', s => parseFloat(s.style.getPropertyValue('--belt')) || 0);
  const a = await belt(); await m.waitForTimeout(1000); const c = await belt();
  await m.tap('#runLine'); const d = await belt(); await m.waitForTimeout(800); const e = await belt();
  ok('mobile + reduce motion: line runs and pauses', c > a && d === e, `belt ${a.toFixed(0)}→${c.toFixed(0)}, paused ${d === e}`);
  await m.close();
}
console.log(results.join('\n'));
await b.close();
