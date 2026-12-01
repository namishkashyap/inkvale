// Builds the Inkvale Coding Systems concept site into ../site
// Inkvale is a FICTIONAL brand: every name, number, contact detail, review,
// customer logo and image on this site is invented for a design portfolio.
import fs from 'node:fs';
import path from 'node:path';
import { I } from './icons.mjs';

const SITE = path.resolve('../site');
const OUT = path.resolve(process.env.OUT || SITE);
const BASE = (process.env.BASE || '').replace(/\/$/, ''); // e.g. /inkvale for GitHub Pages
if (OUT !== SITE) fs.cpSync(path.join(SITE, 'assets'), path.join(OUT, 'assets'), { recursive: true });
const withBase = html => BASE ? html.replace(/(href|src)="\/(?!\/)/g, '$1="' + BASE + '/').replace(/"(url|img)":"\//g, '"$1":"' + BASE + '/') : html;
const C = JSON.parse(fs.readFileSync('content.json', 'utf8'));
const DOMAIN = (process.env.DOMAIN || 'https://namishkashyap.github.io/inkvale').replace(/\/$/, '');
const BRAND = 'Inkvale', FULL = 'Inkvale Coding Systems';
const PHONE = '+00 123 456 7890', TEL = 'tel:+001234567890';
const EMAIL = 'hello@inkvale.example';
const HOURS = 'Mon–Sat 09:00–18:30';
const wa = m => `https://wa.me/?text=${encodeURIComponent(m)}`; // demo: intercepted by main.js
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------------- brand mark (inline so it can use the page fonts) ---------------- */
const MARK = (x = 0, y = 4, s = 32) => {
  const d = s / 32;
  const dots = [[9, 9, 1], [16, 9, .55], [23, 9, 1], [9, 16, .55], [16, 16, 1], [23, 16, .55], [9, 23, 1], [16, 23, .55], [23, 23, 1]];
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${7 * d}" fill="#d71920"/>${dots.map(([cx, cy, o]) => `<circle cx="${x + cx * d}" cy="${y + cy * d}" r="${2.4 * d}" fill="#fff" opacity="${o}"/>`).join('')}`;
};
const LOGO = (h = 40) => `<svg viewBox="0 0 172 40" height="${h}" role="img" aria-label="${FULL}">${MARK()}<text x="42" y="24.5" font-family="Archivo, Arial, sans-serif" font-weight="800" font-size="19.5" letter-spacing="1.6" fill="currentColor">INKVALE</text><text x="42.5" y="34.5" font-family="'JetBrains Mono', monospace" font-weight="600" font-size="6.3" letter-spacing="2.2" fill="currentColor" opacity=".55">CODING SYSTEMS</text></svg>`;

/* ---------------- product data (fictional models) ---------------- */
const PRODUCTS = [
  { slug: 'b200-batch-coder', name: 'B200 Inline Batch Coder', cat: 'Coding Machine', price: 18500, old: 19900, rating: 4.9, reviews: 46, stock: true, tag: 'Best Seller', specs: { 'Print Height': '1.5 – 16 mm', 'Line Speed': 'Up to 300 m/min', 'Interface': '7" touchscreen', 'Ink System': 'Closed-loop, quick-dry' }, desc: 'Inline coder that prints batch, dates and lot codes on cartons, bottles and pouches while the conveyor keeps moving.' },
  { slug: 'h1-handheld-printer', name: 'H1 Handheld Inkjet Printer', cat: 'Handheld Printer', price: 1450, old: 1790, rating: 4.8, reviews: 38, stock: true, tag: 'Popular', specs: { 'Print Height': '2 – 18 mm', 'Hand Speed': 'Up to 60 m/min', 'Head': 'Thermal inkjet', 'Prints': 'Text, logos, barcodes' }, desc: 'Cordless handheld inkjet printer for cartons, sacks, cable and timber. No conveyor needed.' },
  { slug: 't4-inline-tij-printer', name: 'T4 Inline TIJ Printer', cat: 'Inkjet Printer', price: 2690, old: 3150, rating: 4.7, reviews: 52, stock: true, tag: 'Cartridge', specs: { 'Type': 'Fixed-mount TIJ', 'Resolution': 'Up to 600 dpi', 'Cartridge': 'Sealed, swap-in', 'Best On': 'Cartons, labels, blisters' }, desc: 'Fixed-mount thermal inkjet printer with swap-in cartridges for crisp text and 2D codes.' },
  { slug: 'h0-mini-hand-coder', name: 'H0 Mini Hand Coder', cat: 'Handheld Printer', price: 0, old: 0, rating: 4.6, reviews: 14, stock: false, tag: 'On Request', specs: { 'Type': 'Manual hand coder', 'Size': 'Palm-size', 'Operation': 'One button', 'Availability': 'On request' }, desc: 'Palm-size manual coder for small batches, spot marking and sample runs.' },
  { slug: 'c3-conveyor-coding-station', name: 'C3 Conveyor Coding Station', cat: 'Coding Machine', price: 8900, old: 9800, rating: 4.8, reviews: 29, stock: true, tag: 'Popular', specs: { 'Type': 'Complete coding station', 'Conveyor': 'Stainless, variable speed', 'Sync': 'Encoder + photo-eye', 'Delivery': 'Pre-tested as one unit' }, desc: 'Stainless belt conveyor, sensor, encoder and printer, delivered as one tested coding station.' },
  { slug: 'r2-roll-rewinder', name: 'R2 Roll Rewinder', cat: 'Rewinding Machine', price: 6400, old: 7900, rating: 4.7, reviews: 21, stock: true, tag: 'New', specs: { 'Type': 'Roll-to-roll rewinder', 'Material': 'Labels, film, paper', 'Control': 'Tension + speed', 'Option': 'Overprint head mount' }, desc: 'Roll-to-roll rewinder that winds labels, film and paper into tight, even rolls.' },
].map(p => ({ ...p, img: `/assets/img/product-${p.slug}.svg`, url: `/products/${p.slug}/` }));
const P = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));

const NAV = [['/', 'Home'], ['/about-us/', 'About Us'], ['/products/', 'Products'], ['/blog/', 'Blog'], ['/contact-us/', 'Contact Us']];

/* ---------------- shared chrome ---------------- */
const head = ({ title, desc, url, schema = [] }) => `<!doctype html>
<html lang="en" class="no-js" data-base="${BASE}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${DOMAIN}${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${DOMAIN}${url}">
<meta name="theme-color" content="#0d0e10">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Doto:wght@700..900&family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@500..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">${JSON.stringify([{ '@context': 'https://schema.org', '@type': 'Organization', name: FULL, url: DOMAIN, description: 'Fictional coding and marking equipment brand created for a website design portfolio.' }, ...schema])}</script>
</head>
<body>`;

const header = (active) => `
<a class="sr-only" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap">
  <div class="tb-left"><span class="status-dot" data-open-status><i></i><span>Support desk · ${HOURS}</span></span><span class="tb-hide">Concept website · fictional brand</span><span class="tb-hide">Sample print before you buy</span></div>
  <a href="mailto:${EMAIL}" class="tb-hide">${EMAIL}</a>
</div></div>
<header class="header">
  <div class="wrap">
    <a class="logo" href="/" aria-label="${FULL} — home">${LOGO()}</a>
    <nav class="nav" aria-label="Main">
      ${NAV.map(([h, t]) => h === '/products/' ? `<div class="has-mega"><a href="${h}"${active === h ? ' aria-current="page"' : ''}>${t} ${I.chev}</a>
        <div class="mega">${PRODUCTS.map(p => `<a href="${p.url}"><img src="${p.img}" alt="" loading="lazy"><span><b>${p.name}</b><small>${p.cat}</small></span></a>`).join('')}
        <a class="mega-all" href="/products/"><span>See the full range: coders, printers, conveyors, inks</span><span>→</span></a></div></div>`
    : `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
    </nav>
    <div class="header-cta">
      <a class="header-phone" href="${TEL}">${I.phone}<span>${PHONE}</span></a>
      <a class="btn btn--red btn--sm btn--mag" href="#quote-form">Get a Quote ${I.arrow}</a>
      <button class="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="progress" aria-hidden="true"></div>
</header>
<nav class="mobile-menu" aria-label="Mobile">
  ${NAV.map(([h, t], i) => `<a class="mm" href="${h}">${t}<small>0${i + 1}</small></a>${h === '/products/' ? `<div class="mm-sub">${PRODUCTS.map(p => `<a href="${p.url}">${p.name}</a>`).join('')}</div>` : ''}`).join('')}
  <div class="btn-row"><a class="btn btn--red" href="${TEL}">Call ${PHONE}</a><a class="btn btn--wa" href="${wa('Hello Inkvale, I would like a quote.')}" target="_blank" rel="noopener">WhatsApp</a></div>
</nav>
<main id="main">`;

const quoteSection = () => `
<section class="band" id="contact"><div class="wrap">
  <div><h2>Tell Us About Your Line. We'll Match the Coder.</h2><p>Technical advice, a print trial on your own pack and a written price, usually within two working hours.</p></div>
  <div class="btn-row"><a class="btn btn--mag" href="#quote-form">Get a Quote ${I.arrow}</a><a class="btn btn--ghost-l" href="${wa('Hello Inkvale, I would like to know more about your coding machines.')}" target="_blank" rel="noopener">Ask on WhatsApp →</a></div>
</div></section>
<section class="section ink" id="quote-form"><div class="wrap quote">
  <div class="left">
    <span class="eyebrow" data-print>Quote &amp; technical spec</span>
    <h2>Describe the pack. We'll spec the printer.</h2>
    <p class="lead" style="color:#b5b8bf">A few details about what you code and how fast it moves is all we need to recommend a machine.</p>
    <ul class="checklist"><li>Print trial on your packaging before you commit</li><li>Advice or a written price within 2 working hours</li><li>Installation, operator training and consumables</li></ul>
    <div class="trust-chips" style="margin-top:6px"><span>Itemised quotes</span><span>1-year warranty</span><span>Trained installers</span></div>
  </div>
  ${quoteForm()}
</div></section>`;

const quoteForm = (full = false) => `
  <form class="form" data-quote novalidate>
    <h3>${full ? 'Enquiry &amp; Quotation Request' : 'Request a Quote &amp; Technical Spec'}</h3>
    ${full ? '<p class="note">Tell us what you need and an application engineer will reply. Fields marked * are required.</p>' : ''}
    <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true">
    <div class="row">
      <div class="field"><input id="f-name${full ? 2 : ''}" name="name" placeholder=" " required autocomplete="name" data-msg="Please enter your name"><label for="f-name${full ? 2 : ''}">Your Name *</label><span class="msg"></span></div>
      <div class="field"><input id="f-phone${full ? 2 : ''}" name="phone" type="tel" placeholder=" " required autocomplete="tel" inputmode="tel" data-msg="Enter a valid phone number"><label for="f-phone${full ? 2 : ''}">Phone Number *</label><span class="msg"></span></div>
    </div>
    ${full ? `<div class="row"><div class="field"><input id="f-email" name="email" type="email" placeholder=" " required autocomplete="email" data-msg="Enter a valid email"><label for="f-email">Email Address *</label><span class="msg"></span></div>
      <div class="field"><input id="f-co2" name="company" placeholder=" " autocomplete="organization"><label for="f-co2">Company / Plant Name</label></div></div>
    <div class="row"><div class="field"><select id="f-prod" name="product"><option value="">Select a solution (optional)</option>${[...PRODUCTS.map(p => p.name), 'Continuous Inkjet (CIJ)', 'Laser Marking', 'Ink &amp; TIJ Cartridges', 'Belt Conveyor / Encoder', 'Other / Not Sure'].map(o => `<option>${o}</option>`).join('')}</select><label for="f-prod">Product / Solution</label></div>
      <div class="field"><select id="f-ind" name="industry"><option value="">Select your industry (optional)</option>${['Food &amp; Beverage', 'Pharmaceutical', 'FMCG &amp; Cosmetics', 'Pipes &amp; Cables', 'Outer Packaging', 'Chemicals &amp; Agro', 'Industrial Manufacturing', 'Other'].map(o => `<option>${o}</option>`).join('')}</select><label for="f-ind">Industry</label></div></div>
    <div class="sub-chips"><span>Preferred contact method</span><div class="opts">${['Phone Call', 'Email', 'WhatsApp Message'].map((o, i) => `<label class="opt"><input type="radio" name="contact" value="${o}"${i === 1 ? ' checked' : ''}><span>${o}</span></label>`).join('')}</div></div>`
    : `<div class="field"><input id="f-co" name="company" placeholder=" " autocomplete="organization"><label for="f-co">Company / Plant Name</label></div>
    <div class="sub-chips"><span>What do you print on?</span><div class="opts">${['Bottles &amp; Jars', 'Shipping Cartons', 'Blister Foils &amp; Pouches', 'Pipes, Cables &amp; Extrusions', 'Metal &amp; Machined Parts', 'Something Else'].map((o, i) => `<label class="opt"><input type="radio" name="substrate" value="${o.replace(/&amp;/g, '&')}"${i === 0 ? ' checked' : ''}><span>${o}</span></label>`).join('')}</div></div>`}
    <div class="field"><textarea id="f-notes${full ? 2 : ''}" name="notes" placeholder=" "${full ? ' required data-msg="Tell us a little about your requirement"' : ''}></textarea><label for="f-notes${full ? 2 : ''}">${full ? 'Message / Requirement *' : 'What should the code show?'}</label><span class="msg"></span></div>
    <button class="btn btn--red btn--block btn--mag" type="submit">${full ? 'Send Enquiry' : 'Request My Quote'} ${I.arrow}</button>
    <p class="note">Demo form: Inkvale is a fictional brand, so nothing you type is sent or stored.</p>
    <div class="done" role="status"><div><div class="tick"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5L20 7"/></svg></div><h3>Enquiry received.</h3><p class="muted">On a live site an application engineer would reply shortly. This is a demo, so nothing was sent.</p><div class="stamp">ENQ</div><p style="margin-top:18px"><button type="button" class="link-arrow red" data-reset>Send another <span>→</span></button></p></div></div>
  </form>`;

const footer = () => `</main>
<footer class="footer">
  <div class="wrap">
    <div class="cols">
      <div class="about"><a href="/" style="display:inline-block;color:#fff;margin-bottom:20px" aria-label="${FULL} — home">${LOGO(44)}</a>
        <p>Batch coders, inkjet printers and complete coding stations for packaging lines that run long shifts and can't afford a smudged date.</p>
        <p class="concept-note"><b>Concept website.</b> Inkvale is a fictional brand. Names, products, reviews and contact details are placeholders.</p>
        <span class="vb">✓ Every machine tested before dispatch</span></div>
      <div><h4>Company</h4><ul>${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>
      <div><h4>Products</h4><ul>${PRODUCTS.map(p => `<li><a href="${p.url}">${p.name}</a></li>`).join('')}</ul></div>
      <div><h4>Support</h4><ul><li>Sales &amp; service line:<br><a href="${TEL}" style="color:#fff;font-weight:600">${PHONE}</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li><li>${HOURS} <span class="status-dot" data-open-status="short" style="margin-left:6px"><i></i><span></span></span></li><li><a href="/contact-us/#enquiry">Book an on-site visit →</a></li></ul></div>
    </div>
  </div>
  <div class="wordmark" aria-hidden="true">INKVALE</div>
  <div class="wrap base"><span>© 2016 – 2026 ${FULL} · fictional brand, website design concept</span><nav><a href="/terms-of-supply/">Terms of Supply</a><a href="/privacy-policy/">Privacy Policy</a><a href="#main">Back to Top ↑</a></nav></div>
</footer>
<div class="wa-fab"><a href="${wa('Hello Inkvale, I would like a quote for a coding machine.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${I.wa}</a><span class="tip">Need a price? Ask us on WhatsApp</span></div>
<button class="to-top" aria-label="Back to top"><svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/></svg>${I.up}</button>
<script src="/assets/js/main.js" defer></script>
</body></html>`;

const page = (meta, active, body) => head(meta) + header(active) + body + quoteSection() + footer();
const crumbs = (...items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${items.map(([h, t]) => `<span>/</span>${h ? `<a href="${h}">${t}</a>` : `<b style="color:#fff;font-weight:500">${t}</b>`}`).join('')}</nav>`;
const faqList = (items, open = 0) => `<div class="faq">${items.map(([q, a], i) => `<details${i === open ? ' open' : ''}><summary>${q}<span class="pm" aria-hidden="true"></span></summary><div class="ans"><div>${a}</div></div></details>`).join('')}</div>`;
const faqSchema = items => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
const money = n => '$' + n.toLocaleString('en-US');
const pcard = (p, opts = {}) => `<article class="pcard crop">
  <a class="pimg" href="${p.url}" aria-label="${esc(p.name)}"><span class="badge${p.tag === 'Best Seller' || p.tag === 'Popular' ? ' r' : ''}">${opts.badge || p.tag}</span><img src="${p.img}" alt="${esc(p.name)} illustration" loading="lazy"></a>
  ${opts.qv ? `<button class="qv" data-qv="${p.slug}" aria-label="Quick view ${esc(p.name)}">${I.eye}</button>` : ''}
  <div class="pbody"><span class="cat">${p.cat}</span><h3><a href="${p.url}">${p.name}</a></h3><p>${opts.text || p.desc}</p>
  ${opts.price ? `<div style="display:flex;justify-content:space-between;align-items:end;gap:10px;margin-top:6px"><div class="price">${p.price ? `${money(p.price)}<s>${money(p.old)}</s><small>Indicative · excl. freight</small>` : 'Price on request'}</div><span class="stock${p.stock ? '' : ' no'}">${p.stock ? 'In stock' : 'On request'}</span></div>` : ''}
  <div class="pfoot"><a class="btn btn--ghost btn--sm" href="${p.url}">More About</a><a class="btn btn--red btn--sm" href="${wa(`Hello Inkvale, I would like a quote for the ${p.name}.`)}" target="_blank" rel="noopener">Get Quote</a></div></div>
</article>`;

/* ---------------- shared content blocks ---------------- */
const TECH = [
  ['batch', 'Inline Batch Coding', 'An inline coder prints lot number, production date and expiry on each pack as it passes, without stopping the line.', '/products/b200-batch-coder/', '<div class="mbelt"></div><div class="mhead"></div><div class="mbox"></div><div class="mbox"></div>'],
  ['cij', 'Continuous Inkjet (CIJ)', 'CIJ fires a steady stream of quick-dry ink from a distance, so it can code curved, wet or fast-moving products such as cable and jars.', '/contact-us/?product=Continuous%20Inkjet%20(CIJ)', '<div class="noz"></div><div class="plate"></div><div class="plate b"></div><div class="stream"></div><div class="gutter"></div>'],
  ['tij', 'Thermal Inkjet (TIJ)', 'TIJ prints from a sealed cartridge, so there is no ink system to service. It gives sharp text and 2D codes on cartons and blister packs.', '/products/t4-inline-tij-printer/', '<div class="cart"></div><div class="drops"></div><div class="qr"></div>'],
  ['laser', 'Laser Marking', 'A laser marks metal, hard plastic and medical packaging permanently, with no ink and nothing to dry.', '/contact-us/?product=Laser%20Marking', '<div class="plate"></div><div class="etch">SN-04417-IV</div><div class="beam"></div>'],
  ['label', 'Label &amp; Film Overprinting', 'Add dates and batch details to flexible film and pre-printed labels on the roll, at full winding speed.', '/products/r2-roll-rewinder/', '<div class="reel a"></div><div class="reel b"></div><div class="web"></div>'],
  ['turnkey', 'Complete Coding Stations', 'Printer, conveyor, sensor and encoder arrive as one unit that has already run together, so commissioning takes hours, not days.', '/products/c3-conveyor-coding-station/', '<svg viewBox="0 0 300 132"><path class="flow" d="M40 66H120M150 66H230M135 52V30H230" stroke="#ff3b30" stroke-width="2" fill="none"/><g fill="#2a2e35" stroke="#5a5f69"><rect class="node" x="14" y="50" width="30" height="32" rx="4"/><rect class="node" x="118" y="48" width="34" height="36" rx="4" style="animation-delay:-.6s"/><circle class="node" cx="246" cy="66" r="16" style="animation-delay:-1.2s"/><rect class="node" x="232" y="16" width="30" height="26" rx="4" style="animation-delay:-1.6s"/></g><g font-family="JetBrains Mono" font-size="9" fill="#9a9ea6"><text x="12" y="100">SENSOR</text><text x="114" y="102">PRINTER</text><text x="226" y="100">ENCODER</text><text x="268" y="34">HMI</text></g></svg>'],
];
const techCards = () => `<div class="grid g3" data-stagger>${TECH.map(([k, t, d, l, viz], i) => `<article class="tech crop"><div class="viz viz-${k}" aria-hidden="true">${viz}</div><span class="num">0${i + 1} / 06</span><h3>${t}</h3><p>${d}</p><a class="link-arrow" href="${l}">Learn more <span>→</span></a></article>`).join('')}</div>`;

const RANGE = [
  ['Handheld Printers', 'Cordless printers you carry to the product: cartons, sacks, timber and metal. No fixed line required.', 'See the H1 Handheld', '/products/h1-handheld-printer/', 'HH'],
  ['Mini Hand Coders', 'A palm-size coder for sample runs, spot marking and the odd batch that does not justify a full printer.', 'See the H0 Mini', '/products/h0-mini-hand-coder/', 'H0'],
  ['Inline Batch Coders', 'Automatic coders that sit over the conveyor and print every pack as it passes, at full line speed.', 'See the B200', '/products/b200-batch-coder/', 'B#'],
  ['Thermal Inkjet Printers', 'Fixed-mount TIJ for crisp text and 2D codes, with cartridges that swap in seconds.', 'See the T4', '/products/t4-inline-tij-printer/', 'TIJ'],
  ['Coding Stations', 'Belt, sensor, encoder and printer built and tested together, then delivered ready to plug in.', 'See the C3 Station', '/products/c3-conveyor-coding-station/', 'C3'],
  ['Inks &amp; Cartridges', 'Quick-dry, pigmented and food-contact inks, plus TIJ cartridges matched to porous and glossy surfaces.', 'Ask About Consumables', '/contact-us/?product=Ink%20%26%20TIJ%20Cartridges', 'INK'],
  ['Belt Conveyors', 'Stainless conveyors with variable speed, guide rails and the length your layout needs.', 'Get a Conveyor Quote', '/contact-us/?product=Belt%20Conveyor%20%2F%20Encoder', 'CV'],
  ['Encoders &amp; Sensors', 'An encoder reports belt speed to the printer so the code stays the same width when the line speeds up or slows down.', 'Ask About Encoders', '/contact-us/?product=Belt%20Conveyor%20%2F%20Encoder', 'ENC'],
  ['Roll Rewinders', 'Winds labels, film and paper into tight, even rolls, with an optional overprint head on the web.', 'See the R2 Rewinder', '/products/r2-roll-rewinder/', 'RW'],
];

const SECTORS = [
  ['F&amp;B', 'Food &amp; Beverage', 'Quick-dry inks for snack film, cans and surfaces that come off the filler damp.', 'fnb', 'EXP 05/27\nB:F2611'],
  ['Pharma', 'Pharmaceutical &amp; Medical', 'High-resolution 2D codes on blister foil and carton flaps from a TIJ head.', 'pharma', 'LOT P0426\n▚▞▚ GTIN'],
  ['Cosmetics', 'FMCG &amp; Personal Care', 'Small, tidy lot codes on glossy tubes and jars that sit inside the artwork.', 'fmcg', 'LOT C118\nBB 06/27'],
  ['Logistics', 'Packaging &amp; Warehousing', 'Large, readable marks on shipping cartons, crates and sacks.', 'box', 'BOX 24×1L\nDISP 11/26'],
  ['Extrusion', 'Cables, Pipes &amp; Extrusions', 'Running length marks on pipe and wire, printed without slowing the extruder.', 'cable', '0125m ▸ 0126m\n4mm² · CU'],
  ['Engineering', 'Automotive &amp; Machinery', 'Permanent part marks that survive oil, heat and the parts washer.', 'gear', 'SN 04417\nPN-AX20'],
];

const REVIEWS = [
  ['3 weeks ago', 'We fitted the B200 to our carton line and stopped hand-stamping dates the same week. The codes are crisp, and our operators learned the touchscreen in an afternoon.', 'MR', 'Mara Rennick', 'Production lead · snack co-packer'],
  ['2 months ago', 'Two H1 handhelds for the dispatch bay. They are light, quick to set up, and a cartridge swap takes seconds. Support answered a template question the same morning.', 'DO', 'Dev Okonjo', 'Warehouse manager · logistics'],
  ['5 months ago', 'They ran print trials on our foil before quoting, which stopped us buying the wrong ink. The T4 has run every shift since it was installed.', 'LC', 'Lena Castell', 'Packaging engineer · healthcare'],
];
const VIDEOS = ['Carton line · B200', 'Handheld · H1', 'Pouches · T4', 'Laser · metal parts', 'Labels · R2', 'Bottles · C3'];
const LOGOS = Array.from({ length: 8 }, (_, i) => `logo-client-${i + 1}.svg`);
const logoStrip = () => `<div class="logos"><div class="track">${Array(2).fill(LOGOS.map(f => `<div class="lg"><img src="/assets/img/${f}" alt="" loading="lazy"></div>`).join('')).join('')}</div></div><p class="mono" style="text-align:center;font-size:12px;color:var(--mute);margin-top:14px">Customer brands shown are invented for this concept.</p>`;

const HOME_FAQ = [
  ['Which coding machine should I start with?', 'Start from the line, not the catalogue. A conveyor running all shift needs an inline coder such as the <a href="/products/b200-batch-coder/">B200</a>. Short runs and mixed products suit a handheld. Tell us the product and line speed and we will suggest one.'],
  ['What does a batch coding machine cost?', 'It depends on the model, print area, ink and accessories. The catalogue shows indicative prices, and a formal quote itemises the machine, freight, installation and training.'],
  ['What does a TIJ printer cost to run?', 'Running cost is mostly cartridges. A <a href="/products/t4-inline-tij-printer/">T4</a> cartridge prints a known number of characters, so we can estimate cost per code from your own artwork before you buy.'],
  ['Can your machines print dates, lot numbers and QR codes?', 'Yes. Every model prints text, production and expiry dates, lot and batch numbers, and most print barcodes and QR codes as well.'],
  ['What is the difference between TIJ and CIJ?', 'TIJ uses a sealed cartridge and needs almost no maintenance. CIJ uses an ink tank and solvent, and suits curved, wet or very fast products. Our <a href="/blog/">TIJ or CIJ guide</a> goes into detail.'],
  ['Do you make handheld printers?', 'Yes. The <a href="/products/h1-handheld-printer/">H1 Handheld</a> covers cartons, sacks and cable, and the H0 Mini handles small batches and spot marking.'],
  ['Do you supply conveyors, ink and spares?', 'Yes. Conveyors, encoders, sensors, inks and cartridges all come from us, so one supplier covers the whole coding station.'],
  ['Can I get a sample print before ordering?', 'Yes. Send us a few packs and we will print them with the recommended ink and send photos or the samples back.'],
  ['Do you build the machines yourselves?', 'We design and assemble our own machines and run every unit on a test belt before it ships.'],
  ['Do you deliver and install?', 'Yes. We deliver, install and train your operators. Lead time depends on the model and your line.'],
  ['How do I order?', 'Send an enquiry or call. We confirm the spec, send a written quote, and schedule delivery and installation once you approve it.'],
];

const finder = () => `<div class="finder" id="finder">
  <form class="q" onsubmit="return false">
    <fieldset><legend><b>01</b> What do you code on?</legend><div class="opts">${[['bottles', 'Bottles &amp; jars'], ['cartons', 'Cartons &amp; boxes'], ['pouch', 'Pouches, blister &amp; foil'], ['pipes', 'Pipes, cables &amp; extrusions'], ['metal', 'Metal &amp; engineering parts'], ['film', 'Labels, film &amp; rolls']].map(([v, t]) => `<label class="opt"><input type="radio" name="sub" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend><b>02</b> How does your line run?</legend><div class="opts">${[['none', 'No conveyor / small batches'], ['slow', 'Conveyor · up to 60 m/min'], ['fast', 'Fast, continuous line']].map(([v, t]) => `<label class="opt"><input type="radio" name="line" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend><b>03</b> What must the code show?</legend><div class="opts">${[['text', 'Batch, dates &amp; lot'], ['codes', 'Barcodes, QR &amp; 2D codes'], ['perm', 'Permanent, ink-free mark']].map(([v, t]) => `<label class="opt"><input type="radio" name="code" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>
  </form>
  <div class="a" aria-live="polite">
    <span class="eyebrow" style="color:#ff6b63">Technology finder</span>
    <div class="result-name">Not sure which technology you need?</div>
    <p class="result-why">Answer on the left and the recommendation updates as you go.</p>
    <p class="empty">▚ Waiting for input…</p>
  </div>
</div>`;

/* =========================================================
   HOME
   ========================================================= */
const home = () => page({ title: 'Batch Coders & Inkjet Printers | Inkvale Coding Systems', desc: 'Inkvale builds batch coding machines, thermal inkjet printers, handheld coders and complete conveyor coding stations. A fictional brand for a design portfolio.', url: '/', schema: [faqSchema(HOME_FAQ)] }, '/', `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <span class="chip"><i></i>Coding &amp; Marking Equipment</span>
      <h1><span class="kick">Every pack, <span class="swap" aria-hidden="true"><span class="on">coded.</span><span>dated.</span><span>batched.</span><span>traced.</span></span><span class="sr-only">coded.</span></span><span class="h1-sub">Batch coders, inkjet printers and <b class="red">complete coding stations</b> for lines that never stop</span></h1>
      <p class="lead">Inkvale builds the printers, conveyors and inks that put a clean batch number, date or barcode on every pack. Each machine runs on our test belt before it ships, and the engineer who specified it is the one who answers when you call.</p>
      <p class="hero-sub">Est. 2016 · Tested before dispatch · Concept brand</p>
      <div class="btn-row" style="margin-top:28px"><a class="btn btn--red btn--mag" href="#solutions">Explore Solutions ${I.arrow}</a><a class="btn btn--ghost btn--mag" href="#quote-form">Get a Quote</a></div>
      <div class="hero-stats">
        <div class="stat"><b data-count="1140">0</b><span>Chars / Sec Speed</span></div>
        <div class="stat"><b data-count="0.05" data-suf=" mm">0</b><span>Dot Precision</span></div>
        <div class="stat"><b>IP55 / IP65</b><span>Stainless Build</span></div>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-photo"><img src="/assets/img/hero-line.svg" alt="Illustration of an Inkvale print head coding cartons and bottles on a belt conveyor" width="1474" height="1067" fetchpriority="high"><div class="scan" aria-hidden="true"></div>
        <div class="tag"><span>B200 Inline Coder &amp; C3 Conveyor Station</span><span class="pill-ok">Production Ready</span></div></div>
      <div class="float-card fc1"><span class="ic">★</span><span><b>4.9 average rating</b>Post-install customer survey</span></div>
      <div class="float-card fc2"><span class="ic" style="background:#0d0e10">✓</span><span><b>Print-tested first</b>Every ink trialled on your pack</span></div>
    </div>
  </div>

  <div class="line-sim" aria-label="Interactive production line demo">
    <div class="wrap">
      <div class="line-head">
        <div class="ttl"><span class="status-dot"><i></i></span><b>Live line</b> · Try it: type your batch code &amp; set the speed</div>
        <div class="controls">
          <label class="ctrl">BATCH <input id="batch" type="text" value="IV2611A" maxlength="10" aria-label="Batch code to print" spellcheck="false"></label>
          <label class="ctrl">SPEED <input id="speed" type="range" min="15" max="120" value="45" aria-label="Line speed"><output id="speedOut">45 m/min</output></label>
          <div class="ctrl">PACK <div class="tgl">${[['mixed', 'Mixed'], ['carton', 'Carton'], ['bottle', 'Bottle'], ['pouch', 'Pouch']].map(([v, t], i) => `<button type="button" data-type="${v}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></div>
          <button type="button" class="ctrl run" id="runLine" aria-pressed="false" aria-label="Pause the line"><svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg><svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a.6.6 0 0 0 .9.5l9-5.5a.6.6 0 0 0 0-1l-9-5.5a.6.6 0 0 0-.9.5z"/></svg><span>Pause</span></button>
        </div>
      </div>
    </div>
    <div class="stage" id="stage">
      <div class="head"><div class="arm"></div><div class="body"><span class="led"></span><div class="screen">B:IV2611A</div></div><div class="nozzle"></div></div>
      <div class="sensor" title="Photo-eye sensor"></div>
      <div class="belt"></div><div class="rollers">${'<i></i>'.repeat(14)}</div><div class="legs"><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="wrap line-foot"><span class="counter">Packs coded <b id="packCount">12,480</b></span><span>Throughput <b id="ppm">214</b> packs/min</span><span>Print rate <b id="cps">428</b> chars/sec</span><span>Encoder-synced · non-contact print</span></div>
  </div>
</section>

<div class="trust" aria-label="Highlights"><div class="track">${Array(2).fill(['Established 2016', 'Tested before dispatch', 'Print trial on your pack', '1-year on-site warranty', 'Installation &amp; training', 'Inks matched to your surface', '4.9★ customer rating'].map(t => `<span class="item">${t}</span>`).join('')).join('')}</div></div>

<section class="section" id="solutions"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Core capabilities</span><h2>Coding Technology Matched to <em>Your Line</em></h2></div><p class="lead">Each technology suits a different surface, speed and budget. Hover a card (or scroll on a phone) to watch how it marks.</p></div>
  ${techCards()}
  <div class="cta-band"><p>Not sure which one fits? Tell us what you pack and we will point you to one.</p><div class="btn-row"><a class="btn btn--wa btn--mag" href="${wa('Hello Inkvale, I am not sure which coding technology I need. Can you suggest one?')}" target="_blank" rel="noopener">Ask on WhatsApp</a><a class="btn btn--ghost-l" href="${TEL}">Call ${PHONE}</a></div></div>
</div></section>

<section class="section paper2" id="finder-sec"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Technology finder</span><h2>Three questions. <em>One right machine.</em></h2></div><p class="lead">Answer for your own line and see which technology fits best, then send the result to an engineer in one tap.</p></div>
  ${finder()}
</div></section>

<section class="section" id="catalog"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Featured machines</span><h2>Equipment for <em>Clean, Repeatable</em> Codes</h2></div><div><p class="lead">Pick a model and ask for a price.</p><p class="mono" style="font-size:13px;color:var(--mute)">● Most models in stock. We ship once your order is confirmed.</p></div></div>
  <div class="grid g4" data-stagger>
    ${pcard(P['c3-conveyor-coding-station'], { badge: 'Coding Station', text: 'Conveyor, sensor, encoder and printer that code every pack automatically, with dates, lot and QR.' })}
    ${pcard(P['h0-mini-hand-coder'], { badge: 'Handheld', text: 'A palm-size coder for spot marking and small batches.' })}
    ${pcard(P['h1-handheld-printer'], { badge: 'Handheld', text: 'A cordless printer for cartons, sacks and cable.' })}
    ${pcard(P['t4-inline-tij-printer'], { badge: 'Cartridge', text: 'A fixed-mount TIJ printer for continuous lines.' })}
  </div>
</div></section>

<section class="section dark" id="range"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Complete range</span><h2 style="color:#fff">Coders, Printers, Conveyors &amp; Consumables</h2></div><p class="lead">Everything a coding station needs, from a palm-size coder to a full rewinder.</p></div>
  <div class="range">${RANGE.map(([t, d, c, l, g], i) => `<a href="${l}" data-n="${String(i + 1).padStart(2, '0')}"><h3>${t}</h3><p>${d}</p><span class="link-arrow">${c} <span>→</span></span><span class="ghost" aria-hidden="true">${g}</span></a>`).join('')}</div>
</div></section>

<section class="section" id="industries"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Sector solutions</span><h2>Built for <em>Demanding</em> Industries</h2></div><p class="lead">Codes that stay legible on lines that run fast, dusty, wet or hot. Hover a sector to see a typical code.</p></div>
  <div class="grid g3" data-stagger>${SECTORS.map(([tg, t, d, ic, s]) => `<article class="ind"><div class="top"><span class="tagline">${tg}</span><span class="icon">${I[ic]}</span></div><div><h3 style="margin-bottom:8px">${t}</h3><p>${d}</p></div><span class="sample" aria-hidden="true">${s}</span></article>`).join('')}</div>
  <div class="cta-band"><p>Want to see it on your own pack? Send a few samples and we will print them.</p><a class="btn btn--red btn--mag" href="${wa('Hello Inkvale, I would like to request a sample print on my pack.')}" target="_blank" rel="noopener">Request a Sample Print ${I.arrow}</a></div>
</div></section>

<section class="section paper2" id="advantage"><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-print>The Inkvale difference</span><h2>Dependable Coding. <em>Engineers on the Other End of the Line.</em></h2><p class="lead">Solid hardware, and people who answer when a line needs attention.</p></div>
  <div class="adv" data-stagger>${[['Belt-Tested Hardware', 'Every printer and conveyor runs a full test cycle on our belt before it is packed.'], ['Application Engineering', 'We check your surface, match the ink and set the machine up on your line.'], ['One Supplier', 'Printers, conveyors, sensors, encoders and inks, all specified to work together.'], ['Sized to Your Output', 'We spec for your real throughput, so you do not pay for capacity you never use.'], ['Stock You Can Count On', 'Spares, inks and cartridges kept on the shelf for every model we sell.'], ['Support That Picks Up', 'A direct line to the service desk whenever your line needs help.']].map(([t, d], i) => `<div><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="section" id="reviews"><div class="wrap">
  <div class="reviews">
    <div class="score"><div><span class="eyebrow" style="color:#ff6b63">Customer rating</span><div class="big" data-count="4.9">0</div><div class="stars" aria-label="5 stars">★★★★★</div></div><p class="muted" style="margin:0">Average score from post-installation surveys (sample data for this concept)</p><a class="btn btn--ghost btn--sm" href="/contact-us/">Talk to a customer →</a></div>
    <div class="rv-track" data-stagger>${REVIEWS.map(([w, q, av, n, l]) => `<figure class="rv" style="margin:0"><div class="meta"><span class="stars">★★★★★</span><span>${w}</span></div><q>“${q}”</q><figcaption class="who"><span class="av">${av}</span><span><b>${n}</b><small>${l}</small></span></figcaption></figure>`).join('')}</div>
  </div>
</div></section>

<section class="section dark section--tight" id="videos"><div class="wrap">
  <div class="sec-head sec-head--split" style="margin-bottom:32px"><div><span class="eyebrow" data-print>On the line</span><h2 style="color:#fff">See the machines running on real production lines</h2></div><p class="lead">Demos, installs and print samples. Tap to play.</p></div>
  <div class="vids">${VIDEOS.map((t, i) => `<button class="vid" data-title="${esc(t)}" aria-label="Play video: ${esc(t)}"><img src="/assets/img/vid-${i + 1}.svg" alt="" loading="lazy"><span class="play">▶</span><span class="lbl">${t}</span></button>`).join('')}</div>
</div></section>

<section class="section" id="heritage"><div class="wrap two-col">
  <div>
    <span class="eyebrow" data-print>Our story &amp; commitment</span>
    <h2 style="margin-bottom:24px">Built by Engineers Who Have Stood Next to the <em class="red" style="font-style:normal">Filler</em></h2>
    <p class="lead">Inkvale started in 2016 as two packaging engineers tired of smudged dates and printers nobody could fix. We still design and assemble every machine in our own workshop, and we still answer the phone ourselves.</p>
    <p class="muted">The range now covers inline and handheld printers, thermal inkjet, conveyors, encoders and quick-dry inks, used by food, pharma, automotive and packaging plants.</p>
    <a class="link-arrow red" href="/about-us/" style="margin-top:10px">Read our story <span>→</span></a>
  </div>
  <dl class="facts" style="margin:0">
    <div><dt>Founded</dt><dd>2016</dd></div>
    <div><dt>Focus</dt><dd>Coding &amp; Marking</dd></div>
    <div><dt>Model Range</dt><dd>6 machines + consumables</dd></div>
    <div><dt>Support</dt><dd>Phone, email &amp; on-site</dd></div>
    <div class="full"><dt>Contact</dt><dd><span class="copyable mono" data-copy="${EMAIL}">${EMAIL}</span></dd></div>
  </dl>
</div>
<div class="wrap" style="margin-top:60px">${logoStrip()}</div>
</section>

<section class="section paper2" id="faq"><div class="wrap faq-wrap">
  <div class="faq-aside"><span class="eyebrow" data-print>Technical hub</span><h2>What buyers ask before choosing a coding machine</h2><p class="lead">Short answers on printer types, pricing, consumables and support. Missing yours? Ask the team.</p>
    <div class="help-card"><b style="font-size:18px">Not sure which printer fits your line?</b><p>Share your product, surface and line speed and we will recommend a model.</p><div class="btn-row"><a class="btn btn--red btn--sm" href="${TEL}">Call ${PHONE}</a><a class="btn btn--ghost btn--sm" href="#quote-form">Get a quote</a></div></div></div>
  ${faqList(HOME_FAQ)}
</div></section>`);

/* =========================================================
   ABOUT
   ========================================================= */
const about = () => page({ title: 'About Inkvale | Coding & Marking Equipment', desc: 'Meet the engineering team behind Inkvale batch coders, inkjet printers and coding stations. A fictional brand created for a design portfolio.', url: '/about-us/' }, '/about-us/', `
<section class="phero"><div class="wrap">
  ${crumbs([null, 'About Us'])}
  <div class="phero-grid">
    <div><span class="eyebrow" data-print>Coding &amp; marking engineers</span><h1>About Inkvale</h1>
      <p class="lead">The team behind our batch coders, handheld printers, thermal inkjet systems, conveyors and after-sales service, building for packaging lines since 2016.</p>
      <div class="btn-row" style="margin-top:26px"><a class="btn btn--red btn--mag" href="/products/">Explore the Range ${I.arrow}</a><a class="btn btn--ghost" href="#quote-form">Request a Quote</a></div>
      <div class="kpis"><div class="stat"><b>2016</b><span>Established</span></div><div class="stat"><b data-count="600" data-suf=" DPI">0</b><span>Max Print Resolution</span></div><div class="stat"><b>CIJ · TIJ · Laser</b><span>Core Technologies</span></div></div>
      <div class="trust-chips"><span>Established 2016</span><span>Engineering-led</span><span>Tested before dispatch</span><span>Concept brand</span></div>
    </div>
    <figure class="fig" style="margin:0"><div class="fig-cap"><b>FIG. 01 — Production Cell</b><span>Print head · non-contact</span></div><img src="/assets/img/fig-production-cell.svg" alt="Illustration of an inkjet print head coding bottles on a conveyor" loading="lazy"><div class="fig-foot">C3 Conveyor Coding Station<span>300 m/min · IP55</span></div></figure>
  </div>
</div></section>

<section class="section"><div class="wrap two-col">
  <div><span class="eyebrow" data-print>Who we are</span><h2 style="margin-bottom:24px">A Coding &amp; Marking Company Built Around How Lines Really Run</h2>
    <p class="lead">Inkvale designs, assembles and supports coding equipment. Plants come to us when they need dates, batch numbers and barcodes that read cleanly on every pack, and support that keeps going after the installer leaves.</p>
    <p>Most coding problems are not printer problems. They come from the wrong ink for the surface, a head mounted too far from the pack, or a line that changes speed without telling the printer. So we start with your substrate, speed and environment before we recommend anything. A coder that looks good on one sample pouch is not the same as one that survives three shifts on a bottling line.</p>
    <p>The range covers inline batch coders, handheld and thermal inkjet printers, conveyor coding stations and roll rewinders, plus the inks, cartridges and spares that keep them printing at full speed.</p>
    <div class="tags"><span>Industrial Coding</span><span>Marking Systems</span><span>Line Integration</span><span>Technical Support</span><span>Consumables &amp; Spares</span></div></div>
  <div style="display:grid;gap:16px"><dl class="facts" style="margin:0">
    <div><dt>Founded</dt><dd>2016</dd></div><div><dt>Structure</dt><dd>Private company</dd></div>
    <div class="full"><dt>Leadership</dt><dd>Engineering-led founding team</dd></div>
    <div class="full"><dt>Workshop</dt><dd>Assembly, belt testing &amp; sample lab</dd></div>
    <div><dt>Email</dt><dd><span class="copyable mono" data-copy="${EMAIL}">${EMAIL}</span></dd></div><div><dt>Status</dt><dd>Fictional concept brand</dd></div>
  </dl><a class="btn btn--red btn--mag" href="#quote-form">Discuss Your Application ${I.arrow}</a></div>
</div></section>

<section class="section dark"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Company numbers</span><h2 style="color:#fff">Key Facts, Spec-Sheet Style</h2></div><p class="lead">Company data laid out the way we lay out machine specifications: short, precise and easy to check.</p></div>
  <div class="kfacts">
    <div><small>Est.</small><b>2016</b><p>Years building coding &amp; marking equipment</p></div>
    <div><small>Models</small><b data-count="6">0</b><p>Machines, from palm-size coders to full stations</p></div>
    <div><small>Support desk</small><b data-count="80" data-suf="%">0</b><p>Issues fixed on the first call</p></div>
    <div><small>Range</small><b data-count="9">0</b><p>Product groups, including inks, encoders and conveyors</p></div>
  </div>
  <div class="grid g2" style="margin-top:20px"><div class="stand" style="grid-template-columns:1fr 1fr;grid-column:1/-1">
    <div><span class="eyebrow">Product range</span><h3>Inkjet Printers</h3><p>Handheld, TIJ and inline coders, plus cartridges and inks</p></div>
    <div><span class="eyebrow">Applications</span><h3>Batch Coding</h3><p>Dates, batch, lot, expiry, barcode and QR codes</p></div></div></div>
  <div class="cta-band" style="background:var(--steel-2)"><p>Conveyors, encoders and rewinders round out the range, so one supplier can equip the whole coding station.</p><a class="btn btn--red" href="#quote-form">Get a Quote ${I.arrow}</a></div>
</div></section>

<section class="section"><div class="wrap two-col">
  <div style="position:sticky;top:calc(var(--header-h) + 40px)"><span class="eyebrow" data-print>Our story</span><h2 style="margin-bottom:20px">Ten Years of Making Codes Read Right</h2><p class="lead">Inkvale has grown from a two-person workshop into a full coding-room supplier for manufacturing plants.</p></div>
  <div class="timeline"><span class="fill"></span>
    ${[['2016', 'Two Engineers, One Workshop', 'Inkvale starts out building print-head brackets and encoder kits for packaging lines, then ships its first inline coder at the end of the year.'], ['2018', 'First Complete Coding Station', 'The C3 conveyor station launches: belt, sensor, encoder and printer, tested together before they leave the workshop.'], ['2021', 'Thermal Inkjet Range', 'The T4 and the H1 Handheld bring sealed-cartridge printing to carton lines, labels and dispatch bays.'], ['Today', 'The Whole Coding Room', 'Inline and handheld printers, thermal inkjet, conveyors, encoders, rewinders, and the inks and cartridges that feed them.']].map(([y, t, d]) => `<div class="tl"><span class="yr">${y}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}
  </div>
</div></section>

<section class="section paper2"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>What we do</span><h2>Engineering &amp; Technology <em>Capabilities</em></h2></div><p class="lead">Six disciplines with one goal: codes that are legible, durable and correct at full line speed.</p></div>
  <div class="grid g3" data-stagger>${[['Inline Batch Coding', 'Automatic coders for bottles, tins, pouches and cartons, locked to the belt through a rotary encoder so the code never stretches.', ['Bottles', 'Pouches', 'Cartons']], ['Continuous Inkjet (CIJ)', 'High-speed continuous inkjet with automatic ink circulation and viscosity control, built for long shifts on beverage, cable and HDPE lines.', ['Beverages', 'Cables', 'HDPE']], ['Thermal Inkjet (TIJ)', 'Handheld and fixed-mount TIJ printers with cartridges that swap in moments. Fine text and 2D codes for pharma packs, cartons and labels.', ['Pharma', 'Cartons', 'Barcodes']], ['Laser Marking', 'Galvo laser heads for metal, engineering plastics and auto parts. No ink, no drying, and marks that survive solvents and abrasion.', ['Metals', 'Polymers', 'Auto Parts']], ['Labelling &amp; Rewinding', 'Overprinting on the roll, plus rewinders that keep label and film reels tight and even.', ['Labels', 'Film', 'Rolls']], ['Line Integration', 'Variable-speed stainless conveyors, mark sensors and encoders, laid out around your existing line.', ['Conveyors', 'Sensors', 'Encoders']]].map(([t, d, tags], i) => `<article class="cap crop"><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p><div class="tags">${tags.map(x => `<span>${x}</span>`).join('')}</div></article>`).join('')}</div>
</div></section>

<section class="section"><div class="wrap approach">
  <div><span class="eyebrow" data-print>Engineering approach</span><h2 style="margin-bottom:22px">Specified for the Surface. <em class="red" style="font-style:normal">Proven on the Belt.</em></h2>
    <p class="lead">Every recommendation starts with your packaging, line speed and plant conditions. We check ink adhesion, contrast, dry time and wash-down resistance before we name a machine, so what arrives on your floor is what passed the test.</p>
    <ul class="checklist" style="margin-top:24px"><li>Print trials on your packaging before purchase</li><li>Speed sync through encoders and mark sensors</li><li>48-hour pre-delivery test run on our belt</li><li>Installation, operator training and consumables supply</li></ul></div>
  <figure class="fig" style="margin:0;background:var(--ink);color:#fff"><div class="fig-cap"><b>FIG. 02 — Laser Station</b><span>Marking field · 110 × 110 mm</span></div><img src="/assets/img/fig-laser-station.svg" alt="Illustration of a fiber laser head etching a serial number into a metal part" loading="lazy" style="object-fit:contain;background:#fff"><div class="fig-foot">Fiber Laser Marking Head<span>Permanent Mark · No Consumables · No Drying Time</span></div></figure>
</div></section>

<section class="section paper2"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Industries we serve</span><h2>Where Our <em>Coders Work</em></h2></div><p class="lead">Typical production environments for our coding, marking and line-integration systems.</p></div>
  <div class="ind-list">${[['Food &amp; Beverage', 'Expiry and batch codes on bottles, cans, pouches and lids, printed in line without slowing the filler.'], ['Pharmaceuticals', 'Fine 600 dpi text and 2D codes on blister foil, cartons and strip packs.'], ['FMCG &amp; Personal Care', 'Small lot codes on laminates, tubes and sachets that sit neatly within the artwork.'], ['Packaging &amp; Warehousing', 'Large handheld or inline marks on shipping cartons, crates and sacks for dispatch tracking.'], ['Automotive &amp; Components', 'Laser part numbers and DataMatrix codes that survive oil, washing and heat.'], ['Chemicals &amp; Agro', 'Rub-resistant codes on HDPE cans, drums and bags that stay readable through storage.'], ['Electrical &amp; Cables', 'Running length marks on wire, cable and pipe, in pigmented ink that stands out on dark insulation.'], ['Industrial Manufacturing', 'Part IDs, serial numbers and traceability marks on tools and engineered goods.']].map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="section"><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-print>Why Inkvale</span><h2>Practical Value for <em>Production Teams</em></h2><p class="lead">No superlatives, just the reasons plants keep working with us.</p></div>
  <div class="adv" data-stagger>${[['Precision at Speed', 'Code position and contrast checked at your actual line speed, not just on a bench sample.'], ['Fits Your Line', 'Encoders, sensors and brackets specified for your existing conveyor layout.'], ['Application-First', 'Recommendations driven by surface, ink adhesion and environment, never by which machine has the best margin.'], ['Advice Before &amp; After', 'Help choosing the right printer and ink, and a team to call once it is running.'], ['A Desk That Answers', 'Calls go straight to the service desk, and most issues are fixed on the first call.'], ['Built to Last', 'Cartridges, spares and service available for the whole working life of the machine.']].map(([t, d], i) => `<div><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="section dark"><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-print>Quality · Reliability · Support</span><h2 style="color:#fff">How We Stand Behind Every System</h2></div>
  <div class="stand" data-stagger>${[['Tested Before Dispatch', 'Each machine runs a full calibration cycle before it ships, so your team unpacks a unit that is already set up.'], ['Engineer-Led Service', 'Service calls are handled by the engineers who commission our machines, people who know the equipment.'], ['Spares &amp; Consumables', 'Inks, cartridges, filters and wear parts on the shelf, so your line stays stocked without long lead times.']].map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  <div class="sec-head" style="margin:80px 0 30px"><span class="eyebrow" data-print>Proof, not promises</span><h2 style="color:#fff">Tested. Documented. Accountable.</h2></div>
  <div class="stand" data-stagger>
    <div><h3>Sample-Tested Quotes</h3><p>We print on your actual packaging before we quote, so the ink and head are proven on your surface.</p></div>
    <div><h3>Documented Installs</h3><p>Every installation ships with a calibration report and the settings used, so anyone can rebuild the setup later.</p></div>
    <div><h3>Customer Feedback</h3><p>We ask for a rating after every installation and publish the average, good or bad.</p><p style="margin-top:14px"><a class="link-arrow" style="color:#ff6b63" href="/#reviews">Read reviews <span>→</span></a></p></div>
  </div>
</div></section>

<section class="section section--tight"><div class="wrap"><div class="sec-head sec-head--center" style="margin-bottom:30px"><span class="eyebrow">Customers</span><p class="lead">Used by production teams in food, pharma, packaging and industrial manufacturing.</p></div>
${logoStrip()}</div></section>`);

/* =========================================================
   PRODUCTS (catalogue)
   ========================================================= */
const PROD_FAQ = [
  ['How do I choose between handheld, TIJ and inline coders?', 'Handhelds suit flexible stations and low-to-medium volume. TIJ gives high-resolution codes on slower or static surfaces. Inline coders and coding stations handle continuous, high-speed lines. Share your speed, surface and code content and we will shortlist the right model.'],
  ['Do the listed prices include delivery and installation?', 'Catalogue prices are indicative. A formal quote lists freight, on-site installation and operator training separately, so you can see exactly what you are paying for.'],
  ['Can you test print on our packaging?', 'Yes. Send sample bottles, pouches, cartons or labels. We print them with the recommended cartridge or ink and send back photos, video or the samples themselves.'],
  ['What warranty and support come with the machines?', 'Every machine carries a one-year on-site warranty, direct access to an engineer and an optional service plan. Consumables and interface parts stay available for the life of the machine.'],
];
const products = () => {
  const cats = [...new Set(PRODUCTS.map(p => p.cat))];
  return page({ title: 'Products | Inkvale Coding Systems', desc: 'Inline batch coders, handheld inkjet printers, thermal inkjet printers, conveyor coding stations and roll rewinders from Inkvale (a fictional concept brand).', url: '/products/', schema: [faqSchema(PROD_FAQ)] }, '/products/', `
<section class="phero"><div class="wrap">
  ${crumbs([null, 'Products'])}
  <span class="eyebrow" data-print>● Product catalogue</span>
  <h1 style="max-width:20ch">Batch Coders, Inkjet Printers &amp; Coding Stations</h1>
  <p class="lead">Handheld printers, thermal inkjet, inline batch coders, complete conveyor stations, roll rewinders and the inks that run them, all built for continuous production.</p>
  <div class="trust-chips"><span>Itemised Quotes</span><span>Print Trial First</span><span>Installation &amp; Training Included</span><span>1-Year On-Site Warranty</span></div>
  <div class="btn-row" style="margin-top:26px"><a class="btn btn--red btn--mag" href="#catalogue">Browse Products ↓</a><a class="btn btn--ghost" href="#quote-form">Get a Quote</a></div>
  <div class="kpis"><div class="stat"><b data-count="300" data-suf="+">0</b><span>Lines Equipped</span></div><div class="stat"><b data-count="9">0</b><span>Product Groups</span></div><div class="stat"><b>2 hr</b><span>Quote Response Time</span></div><div class="stat"><b>4.9★</b><span>Customer Rating</span></div></div>
</div></section>

<section class="section" id="catalogue"><div class="wrap cat-layout">
  <aside class="filters" aria-label="Filters">
    <h4>Filters <button type="button" id="clearF">Clear all</button></h4>
    <div class="grp"><span>Product categories</span>${cats.map(c => `<label class="ck"><span><input type="checkbox" name="cat" value="${c}"> ${c}</span><small>${PRODUCTS.filter(p => p.cat === c).length}</small></label>`).join('')}</div>
    <div class="grp"><span>Availability</span><label class="ck"><span><input type="checkbox" id="fStock"> In stock only</span></label><label class="ck"><span><input type="checkbox" id="fSale"> On sale</span></label></div>
    <div class="grp"><span>Max price</span><input type="range" id="fMax" min="0" max="20000" step="500" value="20000"><div class="rng"><span>$0</span><span id="fMaxOut">$20,000</span></div></div>
    <div class="help-card" style="padding:18px"><b>Need help choosing?</b><p style="font-size:14px">Share your line speed, surface and what the code must show. We will recommend a handheld, TIJ or inline coder within 2 working hours.</p><a class="btn btn--red btn--sm" href="#quote-form">Ask an engineer</a></div>
  </aside>
  <div>
    <div class="cat-bar"><label class="search">${I.search}<input id="q" type="search" placeholder="Search printers, machines, inks…" aria-label="Search products"></label>
      <div style="display:flex;gap:12px;align-items:center"><span class="count" id="count"></span><select class="sel" id="sort" aria-label="Sort by"><option value="default">Default sorting</option><option value="lh">Price: Low to High</option><option value="hl">Price: High to Low</option><option value="disc">Biggest Discount</option><option value="az">Name: A to Z</option></select></div></div>
    <div class="pgrid" id="pgrid"></div>
  </div>
</div></section>

<section class="section section--tight paper2"><div class="wrap perks" data-stagger>
  ${[['truck', 'Fast Dispatch', 'In-stock printers and consumables ship within 48 hours of order confirmation.'], ['tool', 'Installation Included', 'On-site mounting, encoder sync and operator training with every coding machine.'], ['shield', '1-Year Warranty', 'On-site cover, with genuine cartridges and inks kept in stock.'], ['user', 'Engineer Support', 'A direct line for handheld, inline and line-integration questions.']].map(([ic, t, d]) => `<div class="perk"><span class="ic">${I[ic]}</span><h3 style="font-size:18px">${t}</h3><p>${d}</p></div>`).join('')}
</div></section>

<section class="section dark"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Why Inkvale</span><h2 style="color:#fff">The Right Technology for Every Line</h2></div><p class="lead">From palm-size coders to full conveyor stations, each unit is matched to your surface, speed and code content before it ships.</p></div>
  <div class="stand" style="grid-template-columns:repeat(2,1fr)" data-stagger>${[['Technology Matching', 'We recommend CIJ, TIJ or handheld from your line speed and print resolution, not from whatever is in stock.'], ['Ready for Your Line', 'Brackets, encoders and conveyor interfaces prepared so the machine drops into your existing layout.'], ['Matched Consumables', 'Cartridges and inks chosen for your materials, for consistent print quality.'], ['Rewinding &amp; Handling', 'Roll rewinders and web-handling options when your process needs controlled winding.']].map(([t, d]) => `<div><h3>✓ ${t}</h3><p>${d}</p></div>`).join('')}</div>
  <div class="bignums"><div><b data-count="99.2" data-suf="%">0</b><span>Uptime across installed machines</span></div><div><b>&lt;2 hrs</b><span>Engineering response time</span></div><div><b data-count="300" data-suf="+">0</b><span>Lines equipped</span></div><div><b data-count="12" data-suf="+">0</b><span>Industries served</span></div></div>
</div></section>

<section class="section paper2"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Technology finder</span><h2>Not sure? <em>Let the line decide.</em></h2></div><p class="lead">Three quick answers about your pack and line, and we will point you to the right machine.</p></div>
  ${finder()}
</div></section>

<section class="section"><div class="wrap faq-wrap">
  <div class="faq-aside"><span class="eyebrow" data-print>Buyer guide</span><h2>Frequently Asked Questions</h2></div>
  ${faqList(PROD_FAQ)}
</div></section>

<div class="modal" id="qv" role="dialog" aria-modal="true" aria-labelledby="qvTitle"><div class="box"><button class="x" aria-label="Close">✕</button><div class="mimg"><img alt="" src="/assets/img/favicon.svg"></div><div class="mbody"></div></div></div>
<script>window.IV_PRODUCTS=${JSON.stringify(PRODUCTS)};</script>
<script src="/assets/js/catalogue.js" defer></script>`);
};

/* =========================================================
   PRODUCT DETAIL
   ========================================================= */
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const withIds = html => { const toc = []; const out = html.replace(/<h([23])>(.*?)<\/h\1>/g, (m, l, inner) => { const t = inner.replace(/<[^>]+>/g, '').trim(); const id = slugify(t); if (l === '2' || toc.length < 14) toc.push([id, t, l]); return `<h${l} id="${id}">${inner}</h${l}>`; }); return { html: out, toc }; };
const productPage = (c) => {
  const p = P[c.slug];
  const { html, toc } = withIds(c.details.replace(/<p><a href="(\/contact-us\/[^"]*|[^"]*wa\.me[^"]*)">([^<]+)<\/a><\/p>/g, `<p><a class="btn btn--red btn--sm pd-sample-btn" style="text-decoration:none;color:#fff" href="${wa(`Hello Inkvale, I would like a sample print for the ${p.name}.`)}" target="_blank" rel="noopener">$2 →</a></p>`));
  const faqs = c.faqs.map(f => [f.q, f.a]);
  const msg = `Hello Inkvale, I would like to enquire about the ${p.name}.`;
  const related = PRODUCTS.filter(x => x.slug !== p.slug).slice(0, 3);
  return page({ title: c.title, desc: c.desc, url: p.url, schema: [faqSchema(faqs), { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: c.desc, brand: { '@type': 'Brand', name: BRAND } }] }, '/products/', `
<section class="phero"><div class="wrap">
  ${crumbs(['/products/', 'Products'], [null, p.name])}
  <div class="pd-hero">
    <div class="pd-gallery"><img src="${p.img}" alt="${esc(p.name)} illustration" width="800" height="800"><span class="hint">⊕ Hover to zoom</span></div>
    <div class="pd-info">
      <span class="eyebrow" data-print>Industrial product · ${p.cat}</span>
      <h1>${c.h1}</h1>
      <div class="stars-row"><span class="stars">★★★★★</span><span>${p.rating} · ${p.reviews} customer ratings</span></div>
      <div class="pd-price"><b>Price on Request</b><span>${c.priceNote}</span></div>
      <div class="btn-row" style="margin-top:22px"><a class="btn btn--wa btn--mag" href="${wa(msg)}" target="_blank" rel="noopener">${I.wa.replace('width="26" height="26"', 'width="18" height="18"')} Get a Quote on WhatsApp</a><a class="btn btn--ghost" href="/contact-us/?product=${encodeURIComponent(p.name)}">Contact Us</a></div>
      <div class="pd-trust"><span>Technical Assistance</span><span>Installation Support</span><span>On-Site Service</span></div>
      <dl class="facts" style="margin-top:28px;background:var(--steel-2);border-color:var(--line-d)">${Object.entries(p.specs).map(([k, v]) => `<div style="border-color:var(--line-d)"><dt style="color:var(--mute-d)">${k}</dt><dd style="color:#fff">${v}</dd></div>`).join('')}</dl>
    </div>
  </div>
</div></section>

<section class="section"><div class="wrap pd-layout">
  <nav class="toc" aria-label="On this page"><span>On this page</span>${toc.filter(t => t[2] === '2' || toc.filter(x => x[2] === '2').length < 3).slice(0, 12).map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}<a href="#faqs">FAQs</a></nav>
  <div>
    <div class="sec-head" style="margin-bottom:36px"><span class="eyebrow" data-print>Product details</span><h2 class="h2-sm">How it works, where it fits and what it can print.</h2></div>
    <div class="printer-demo" style="margin-bottom:56px">
      <div><span class="eyebrow" style="color:#ff6b63">Try it · live print preview</span><h3 style="color:#fff;font-size:26px;margin-bottom:10px">See your code on a pack</h3><p class="muted" style="color:var(--mute-d)">Type your own batch, dates and lot number and the head prints them column by column, the way the ${p.name} does on a line.</p>
        <div class="fields"><label>Batch<input data-k="B:" value="IV2611A" maxlength="10"></label><label>MFG<input data-k="MFG " value="11/26" maxlength="8"></label><label>EXP<input data-k="EXP " value="10/28" maxlength="8"></label><label>LOT<input data-k="LOT " value="0417" maxlength="9"></label></div></div>
      <div class="mock-pack"><div class="box"><div class="ptxt"></div></div><div class="phead"></div></div>
    </div>
    <div class="prose">${html}</div>
  </div>
</div></section>

<section class="section paper2"><div class="wrap two-col">
  <div><span class="eyebrow" data-print>More about this product</span><h2 style="margin-bottom:20px">${c.moreTitle}</h2><div class="prose">${c.more}</div>
    <a class="btn btn--wa btn--mag" style="margin-top:12px" href="${wa(`Hello Inkvale, please share the price for the ${p.name}.`)}" target="_blank" rel="noopener">Get Price on WhatsApp →</a></div>
  <div class="help-card"><span class="eyebrow" style="color:#ff6b63">Need more information?</span><h3 style="color:#fff;font-size:28px">Get Your Quote Today</h3><p>${c.quote}</p><div class="btn-row"><a class="btn btn--red" href="/contact-us/?product=${encodeURIComponent(p.name)}">Request a Quote →</a><a class="btn btn--ghost btn--sm" href="${TEL}">${PHONE}</a></div></div>
</div></section>

<section class="section dark"><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-print>Why choose Inkvale?</span><h2 style="color:#fff">What You Get With the ${p.name}</h2><p class="lead">Product guidance and support that carries on after installation.</p></div>
  <div class="why5" data-stagger>${c.why.map((w, i) => `<div><span class="ic">${['⚙', '✓', '☎', '★', '➜'][i]}</span><h3>${w.t}</h3><p>${w.d}</p></div>`).join('')}</div>
</div></section>

<section class="section" id="faqs"><div class="wrap faq-wrap">
  <div class="faq-aside"><span class="eyebrow" data-print>FAQs</span><h2>Frequently Asked Questions</h2><p class="lead">Common questions about this machine, ordering, installation and support.</p></div>
  ${faqList(faqs)}
</div></section>

<section class="section section--tight paper2"><div class="wrap">
  <div class="sec-head" style="margin-bottom:30px"><span class="eyebrow">Related equipment</span><h2>Complete the coding station</h2></div>
  <div class="related">${related.map(r => pcard(r)).join('')}</div>
</div></section>

<div class="sticky-cta" aria-hidden="false"><img src="${p.img}" alt=""><div class="sp"><b>${p.name}</b><small>Price on request · reply within 2 hrs</small></div><a class="btn btn--wa btn--sm" href="${wa(msg)}" target="_blank" rel="noopener">WhatsApp quote</a></div>`);
};

/* =========================================================
   BLOG
   ========================================================= */
const excerpt = html => { const t = strip((html.match(/<p>([\s\S]*?)<\/p>/) || [, html])[1]); return t.length > 170 ? t.slice(0, 165).replace(/\s+\S*$/, '') + '…' : t; };
const readTime = html => `${Math.max(3, Math.round(strip(html).split(' ').length / 220))} min read`;
const POSTS = C.posts.map((p, i) => ({ ...p, date: ['November 24, 2026', 'November 10, 2026'][i] || 'October 2026', read: readTime(p.body), cat: 'Guides', excerpt: excerpt(p.body) }));
const blog = () => page({ title: 'Coding & Marking Guides | Inkvale', desc: 'Practical guides on batch coding, inkjet printing and packaging lines from the Inkvale engineering team (fictional concept brand).', url: '/blog/' }, '/blog/', `
<section class="phero"><div class="wrap phero-grid">
  <div>${crumbs([null, 'Blog'])}<span class="eyebrow" data-print>Insights &amp; expertise</span><h1>Coding &amp; Marking Insights</h1><p class="lead">Practical guides, technology explainers and lessons from real installs, written by the people who commission the machines.</p></div>
  <div class="fig"><div class="fig-cap"><b>FIG. 01 — Knowledge Base</b><span>CIJ · TIJ · Laser</span></div><div style="padding:30px 22px;font:800 22px/1.3 var(--f-dot);color:#fff;letter-spacing:.06em">ENGINEERING NOTES<br><span style="color:var(--red-2)">FROM THE CODING</span><br>&amp; MARKING FLOOR</div></div>
</div></section>
<section class="section"><div class="wrap">
  <div class="blog-tools"><label class="search" style="max-width:420px">${I.search}<input id="blogSearch" type="search" placeholder="Search insights" aria-label="Search insights"></label><div class="filter-pills"><button aria-pressed="true">All Insights</button><button aria-pressed="false" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===this))">Guides · ${POSTS.length}</button></div></div>
  <span class="eyebrow">Latest insight</span>
  <a class="feat" data-post href="/blog/${POSTS[0].slug}/"><div class="fi"><img src="${POSTS[0].image}" alt="${esc(POSTS[0].imageAlt)}"></div><div class="fb"><div class="meta-row"><span class="cat">${POSTS[0].cat}</span>·<span>${POSTS[0].date}</span>·<span>${POSTS[0].read}</span></div><h2 style="font-size:clamp(28px,3vw,42px)">${POSTS[0].title}</h2><p class="muted">${POSTS[0].excerpt}</p><span class="link-arrow red">Read article <span>→</span></span></div></a>
  <div class="grid g2" style="margin-top:20px">${POSTS.slice(1).map(p => `<a class="post-card" data-post href="/blog/${p.slug}/"><div class="pi"><img src="${p.image}" alt="${esc(p.imageAlt)}" loading="lazy"></div><div class="pb"><div class="meta-row"><span class="cat">${p.cat}</span>·<span>${p.date}</span>·<span>${p.read}</span></div><h3>${p.title}</h3><p>${p.excerpt}</p><span class="link-arrow red">Read article <span>→</span></span></div></a>`).join('')}
    <div class="help-card" style="align-content:center"><span class="eyebrow" style="color:#ff6b63">Ask an engineer</span><h3 style="color:#fff;font-size:26px">Have a coding question we haven't covered?</h3><p>Send it over. We usually answer within 2 working hours.</p><a class="btn btn--wa btn--sm" href="${wa('Hello Inkvale, I have a question about coding & marking:')}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>
  <p id="blogEmpty" class="no-res" hidden>No articles match that search.</p>
</div></section>`);

const postPage = p => {
  const { html, toc } = withIds(p.body);
  const others = POSTS.filter(x => x.slug !== p.slug);
  return page({ title: p.metaTitle, desc: p.desc, url: `/blog/${p.slug}/`, schema: [{ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, datePublished: new Date(p.date).toISOString().slice(0, 10), author: { '@type': 'Organization', name: FULL } }] }, '/blog/', `
<div class="read-bar" aria-hidden="true"></div>
<section class="phero" style="padding-bottom:110px"><div class="wrap art-head">${crumbs(['/blog/', 'Blog'], [null, p.cat])}<div class="meta-row" style="color:var(--mute-d);margin-bottom:18px"><span class="cat">${p.cat}</span>·<span>${p.date}</span>·<span>${p.read}</span></div><h1 style="max-width:22ch">${p.title}</h1></div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <div class="art-cover" style="max-width:1000px"><img src="${p.image}" alt="${esc(p.imageAlt)}" width="1024" height="576"></div>
  <div class="pd-layout" style="margin-top:56px">
    <nav class="toc" aria-label="In this article"><span>In this article</span>${toc.filter(t => t[2] === '2').map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}<div class="share" style="margin-top:20px"><a href="${'https://wa.me/?text=' + encodeURIComponent(p.title + ' ' + DOMAIN + '/blog/' + p.slug + '/')}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${I.wa.replace('width="26" height="26"', 'width="16" height="16"')}</a><button data-share aria-label="Share or copy link">${I.share}</button></div></nav>
    <article class="prose" data-article>${html}
      <div class="help-card" style="margin-top:48px"><b style="font-size:20px;color:#fff">Need help choosing for your line?</b><p>Share your product, surface and line speed. We will recommend a model and run a sample print.</p><div class="btn-row"><a class="btn btn--red btn--sm" href="#quote-form">Get a quote</a><a class="btn btn--wa btn--sm" href="${wa(`Hello Inkvale, I read "${strip(p.title)}" and would like advice.`)}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>
    </article>
  </div>
</div></section>
<section class="section section--tight paper2"><div class="wrap"><span class="eyebrow">Keep reading</span><div class="grid g2" style="margin-top:10px">${others.map(o => `<a class="post-card" href="/blog/${o.slug}/"><div class="pi"><img src="${o.image}" alt="${esc(o.imageAlt)}" loading="lazy"></div><div class="pb"><div class="meta-row"><span class="cat">${o.cat}</span>·<span>${o.date}</span></div><h3>${o.title}</h3><p>${o.excerpt}</p></div></a>`).join('')}</div></div></section>`);
};

/* =========================================================
   CONTACT
   ========================================================= */
const CONTACT_FAQ = [
  ['What information helps you quote accurately?', 'The surface you print on, approximate line speed, what the code must show (batch, dates, lot, barcode), and whether you need a handheld, an inline coder or a full station with conveyor and encoder. More detail usually means a faster, more accurate reply.'],
  ['Can you help me choose between handheld, TIJ and other technologies?', 'Yes. We look at your surface, print quality, line speed and environment, then recommend handheld, TIJ, CIJ, laser or overprinting, with a print trial where it helps.'],
  ['Can you fit equipment to an existing line?', 'Yes. We supply and advise on conveyors, encoders and sensors, and specify brackets so the coder works with your current layout and speed.'],
  ['How do I ask for product information or a price?', `Call <a href="${TEL}">${PHONE}</a> (${HOURS}) or use the enquiry form above. Mention the product group you are interested in and we will send specifications and pricing guidance.`],
];
const contact = () => page({ title: 'Contact Inkvale | Coding & Marking Equipment', desc: 'Contact the Inkvale team about batch coders, inkjet printers and coding stations. Fictional brand with placeholder contact details, created for a design portfolio.', url: '/contact-us/', schema: [faqSchema(CONTACT_FAQ)] }, '/contact-us/', `
<section class="phero"><div class="wrap phero-grid">
  <div>${crumbs([null, 'Contact Us'])}<span class="eyebrow" data-print>Get in touch</span><h1>Let’s Talk About Your Coding &amp; Marking Needs</h1>
    <p class="lead">Talk to an application engineer about handheld printers, thermal inkjet, inline batch coders, coding stations, conveyors, encoders or rewinders for your line.</p>
    <div class="btn-row" style="margin-top:26px"><a class="btn btn--red btn--mag" href="#enquiry">Send an Enquiry ${I.arrow}</a><a class="btn btn--ghost" href="${TEL}">${PHONE}</a></div>
    <div class="kpis"><div class="stat"><b>2 Hrs</b><span>Quote response, working hours</span></div><div class="stat"><b data-count="80" data-suf="%">0</b><span>Issues fixed on the first call</span></div><div class="stat"><b>Mon–Sat</b><span>09:00 – 18:30</span></div></div></div>
  <figure class="fig" style="margin:0"><div class="fig-cap"><b>FIG. 01 — Coding Station</b><span>Print head · non-contact</span></div><img src="/assets/img/fig-coding-station.svg" alt="Illustration of a coding station with controller, print head and belt conveyor" loading="lazy"><div class="fig-foot">Sales &amp; Service Line<a href="${TEL}" style="color:var(--red-2)">${PHONE}</a></div></figure>
</div></section>

<section class="section"><div class="wrap">
  <div class="sec-head sec-head--split"><div><span class="eyebrow" data-print>Reach us directly</span><h2>Contact Channels</h2></div><p class="lead">Use any channel below for quotes, application advice or line-integration support.</p></div>
  <div class="channels" data-stagger>
    <div class="channel"><span class="ic">${I.phone}</span><span class="eyebrow" style="margin:0">Phone</span><span class="val"><span class="copyable" data-copy="${PHONE}">${PHONE}</span></span><p>Direct line for application advice, pricing and technical help.</p><a class="btn btn--red btn--sm" href="${TEL}">Call Us</a></div>
    <div class="channel"><span class="ic">${I.tool}</span><span class="eyebrow" style="margin:0">On-site service</span><span class="val">Install · Training · Repairs</span><p>Engineers schedule visits once your machine is confirmed, and come back whenever the line needs them.</p><a class="btn btn--ghost btn--sm" href="#enquiry">Book a Visit</a></div>
    <div class="channel"><span class="ic">${I.clock}</span><span class="eyebrow" style="margin:0">Business hours</span><span class="val">09:00 – 18:30</span><p>Monday to Saturday. Messages that arrive outside these hours are answered the next working day.</p><span class="open-now" data-open-status="short"><i></i><span>Mon – Sat</span></span></div>
    <div class="channel"><span class="ic">${I.mail}</span><span class="eyebrow" style="margin:0">Email</span><span class="val"><span class="copyable" data-copy="${EMAIL}" style="font-size:15px">${EMAIL}</span></span><p>Send product details, photos of your packaging or a short brief.</p><a class="btn btn--ghost btn--sm" href="mailto:${EMAIL}">Get in Touch</a></div>
  </div>
</div></section>

<section class="section dark" id="enquiry"><div class="wrap quote">
  <div class="left"><span class="eyebrow" data-print>Start the conversation</span><h2>Tell Us What You Need</h2><p class="lead">Clear details help us recommend the right printer, coder or conveyor setup faster. Useful things to include:</p>
    <div class="need">${[['Product / Application', 'What you mark: bottles, pouches, cartons, pipes, cable or parts.'], ['Production Line', 'Line speed, your conveyor type and the mounting space available.'], ['Coding Req.', 'Batch numbers, MFG / EXP dates, lot codes, barcodes or serials.'], ['Technology Interest', 'Handheld, thermal inkjet, inline coder, CIJ, laser or rewinding.'], ['Volume / Lines', 'Units per day and how many lines need equipment.'], ['Other', 'Wash-down conditions, encoder integration or your project timeline.']].map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join('')}</div>
    <p class="mono" style="font-size:13px;color:var(--mute-d)">We aim to reply with advice or a quote within 2 working hours (${HOURS}).</p></div>
  ${quoteForm(true)}
</div></section>

<section class="section"><div class="wrap two-col" style="align-items:stretch">
  <div><span class="eyebrow" data-print>Service &amp; support</span><h2 style="margin-bottom:20px">One Desk for Quotes, Spares and Service Calls</h2><p class="lead">The same team handles pre-sale advice, installation scheduling, spare parts and consumables, so you never have to explain your line twice.</p>
    <dl class="facts" style="margin:24px 0"><div><dt>Business Hours</dt><dd>${HOURS}</dd></div><div><dt>Response Time</dt><dd>Within 2 working hours</dd></div><div><dt>Sales &amp; Service</dt><dd><a href="${TEL}">${PHONE}</a></dd></div><div><dt>Email</dt><dd><span class="copyable mono" data-copy="${EMAIL}">${EMAIL}</span></dd></div></dl>
    <div class="btn-row"><a class="btn btn--red btn--mag" href="#enquiry">Book a Service Visit ${I.arrow}</a><a class="btn btn--ghost" href="${TEL}">Call the Desk</a></div></div>
  <figure class="fig" style="margin:0"><div class="fig-cap"><b>FIG. 02 — Service Bay</b><span>Calibration · belt test</span></div><img src="/assets/img/fig-production-cell.svg" alt="Illustration of a print head coding bottles during a calibration run" loading="lazy"><div class="fig-foot">Every unit runs on our test belt before dispatch<span>48-hour run</span></div></figure>
</div></section>

<section class="section paper2"><div class="wrap">
  <div class="sec-head"><span class="eyebrow" data-print>Why contact Inkvale</span><h2>What to Expect When You Reach Out</h2><p class="lead">Enquiries are handled by the people who specify and install the equipment, not a call centre.</p></div>
  <div class="adv" style="grid-template-columns:repeat(4,1fr)" data-stagger>${[['Technology Matching', 'We match handheld, TIJ or inline coders to your surface, speed and code content before suggesting a model.'], ['Line Integration Advice', 'Guidance on conveyors, encoders and brackets so the coder fits your existing line.'], ['Clear Running Costs', 'Straight answers on cartridges, inks and the ongoing cost of the system you choose.'], ['Clear Next Steps', 'Plain communication from the first enquiry through quote, installation and after-sales.']].map(([t, d], i) => `<div style="padding:30px 24px;border-right:1px solid var(--line)"><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="section"><div class="wrap approach">
  <figure class="fig" style="margin:0;background:var(--ink);color:#fff"><div class="fig-cap"><b>FIG. 03 — Handheld Coding</b><span>Print zone · non-contact</span></div><img src="/assets/img/fig-handheld.svg" alt="Illustration of a handheld inkjet printer marking dates on a stack of cartons" loading="lazy" style="object-fit:contain;background:#fff"><div class="fig-foot">The Right Machine Starts With the Right Conversation.<span>Surface Tested · Speed Synced · Line Proven</span></div></figure>
  <div><span class="eyebrow" data-print>Application-first approach</span><h2 style="margin-bottom:20px">Specified for Your Surface. <em class="red" style="font-style:normal">Proven on Your Line.</em></h2><p class="lead">A printer that looks good on a sample is not always the one that runs three shifts on a bottling line. Share your real production conditions and we will recommend equipment that matches them.</p>
    <ul class="checklist" style="margin-top:22px"><li>Print trials on your packaging before purchase</li><li>An honest comparison of handheld, TIJ, CIJ and laser</li><li>Conveyor, encoder and sensor layout planned for your line</li><li>Installation, training and ongoing cartridge supply</li></ul></div>
</div></section>

<section class="section paper2"><div class="wrap faq-wrap"><div class="faq-aside"><span class="eyebrow" data-print>Common questions</span><h2>Before You Contact Us</h2></div>${faqList(CONTACT_FAQ)}</div></section>`);

/* =========================================================
   LEGAL
   ========================================================= */
const legal = (slug) => {
  const L = C.legal[slug]; const { html, toc } = withIds(L.body);
  return page({ title: L.metaTitle, desc: L.desc || `${L.title} — ${FULL}`, url: `/${slug}/` }, '', `
<section class="phero"><div class="wrap">${crumbs([null, L.title])}<span class="eyebrow" data-print>Legal</span><h1>${L.title}</h1><p class="lead">${FULL} · fictional company · sample text for a design portfolio, with no legal effect</p></div></section>
<section class="section legal"><div class="wrap pd-layout"><nav class="toc" aria-label="On this page"><span>On this page</span>${toc.filter(t => t[2] === '2').map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav><article class="prose">${html}</article></div></section>`);
};

/* =========================================================
   WRITE
   ========================================================= */
const write = (rel, html) => { const f = path.join(OUT, rel, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, withBase(html)); console.log('✓', '/' + rel.replace(/\\/g, '/')); };
write('', home());
write('about-us', about());
write('products', products());
for (const c of C.products) write(`products/${c.slug}`, productPage(c));
write('blog', blog());
for (const p of POSTS) write(`blog/${p.slug}`, postPage(p));
write('contact-us', contact());
write('terms-of-supply', legal('terms-of-supply'));
write('privacy-policy', legal('privacy-policy'));
fs.writeFileSync(path.join(OUT, '404.html'), withBase(page({ title: 'Page not found | Inkvale', desc: 'Page not found', url: '/404' }, '', `<section class="phero" style="padding:120px 0"><div class="wrap"><span class="eyebrow">Error 404</span><h1 class="dot" style="font-size:clamp(60px,12vw,160px)">MISPRINT</h1><p class="lead">This page didn't make it off the line. Head back home or browse the catalogue.</p><div class="btn-row" style="margin-top:24px"><a class="btn btn--red" href="/">Home</a><a class="btn btn--ghost" href="/products/">Products</a></div></div></section>`)));
fs.writeFileSync(path.join(OUT, 'assets/img/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${MARK(4, 4, 32)}</svg>`);
console.log('done');
