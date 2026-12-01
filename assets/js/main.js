/* Inkvale Coding Systems (fictional brand, portfolio concept) — interactions */
(() => {
  'use strict';
  const BASE = document.documentElement.dataset.base || '';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const wa = (msg) => `https://wa.me/?text=${encodeURIComponent(msg)}`;
  document.documentElement.classList.remove('no-js');

  /* ---------- header: hide on scroll down, ink-dot progress ---------- */
  const header = $('.header');
  const toTop = $('.to-top');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, y / max) : 0;
    header?.style.setProperty('--p', p);
    if (header && !document.body.classList.contains('menu-open')) header.classList.toggle('hide', y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) header?.classList.remove('hide');
    toTop?.classList.toggle('show', y > 800);
    toTop?.style.setProperty('--p', p);
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- mobile menu ---------- */
  const burger = $('.burger');
  burger?.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    $$('.mobile-menu a.mm').forEach((a, i) => a.style.transitionDelay = open ? `${.15 + i * .05}s` : '0s');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('.mobile-menu a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); document.body.style.overflow = ''; }));

  /* ---------- demo notice (fictional brand: contact links and forms don't go anywhere) ---------- */
  const toast = (title, body = '') => {
    let t = $('.demo-toast');
    if (!t) { t = document.createElement('div'); t.className = 'demo-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = `<b>${title}</b>${body ? `<span>${body.replace(/[<&]/g, m => m === '<' ? '&lt;' : '&amp;')}</span>` : ''}`;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 4200);
  };
  window.ivDemo = toast;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me"], a[href^="tel:"], a[href^="mailto:"]');
    if (!a) return;
    e.preventDefault();
    const h = a.getAttribute('href');
    if (h.includes('wa.me')) { const m = new URL(h).searchParams.get('text') || ''; toast('Demo site · WhatsApp is not connected', m ? `On a live site this opens a chat with: “${m.slice(0, 110)}${m.length > 110 ? '…' : ''}”` : ''); }
    else toast('Demo site · contact details are placeholders', h.startsWith('tel:') ? 'Inkvale is a fictional brand, so this number does not ring anywhere.' : 'Inkvale is a fictional brand, so this address does not receive mail.');
  });

  /* ---------- open / closed (visitor's local time, Mon–Sat 09:00–18:30) ---------- */
  const lt = new Date();
  const mins = lt.getHours() * 60 + lt.getMinutes();
  const isOpen = lt.getDay() !== 0 && mins >= 540 && mins < 1110;
  $$('[data-open-status]').forEach(el => {
    el.classList.toggle('closed', !isOpen);
    const t = el.querySelector('span') || el;
    t.textContent = isOpen ? 'Support desk open now · replies within 2 hrs' : 'Closed now · opens Mon–Sat 09:00';
    if (el.dataset.openStatus === 'short') t.textContent = isOpen ? 'Open now' : 'Closed now';
  });

  /* ---------- reveal, print-type, counters ---------- */
  $$('[data-print]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = '<span aria-hidden="true">' + [...text].map(c => `<span class="pc">${c.replace(/[<&]/g, m => m === '<' ? '&lt;' : '&amp;')}</span>`).join('') + '</span>';
  });
  const printIn = el => { $$('.pc', el).forEach((c, i) => c.style.transitionDelay = `${i * 28}ms`); el.classList.add('printed'); };
  const countUp = el => {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (reduce) { el.textContent = pre + end.toLocaleString('en-US', { minimumFractionDigits: dec }) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + (end * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    if (el.hasAttribute('data-print')) printIn(el);
    else if (el.dataset.count) countUp(el);
    else el.classList.add('in');
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.rv-up, [data-print], [data-count]').forEach(el => io.observe(el));
  // stagger children
  $$('[data-stagger]').forEach(g => $$(':scope > *', g).forEach((c, i) => { c.classList.add('rv-up'); c.style.setProperty('--d', `${i * 70}ms`); io.observe(c); }));

  /* ---------- buttons: ink fill from cursor + magnetic ---------- */
  $$('.btn').forEach(b => {
    b.addEventListener('pointerenter', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`); });
    b.addEventListener('pointerleave', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`); b.style.transform = ''; });
    if (!touch && !reduce && b.classList.contains('btn--mag')) b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
  });

  /* ---------- click → tiny ink burst ---------- */
  if (!reduce) addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('input,textarea,select,.stage')) return;
    for (let i = 0; i < 7; i++) {
      const d = document.createElement('i'); d.className = 'burst';
      d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
      document.body.appendChild(d);
      const a = Math.random() * Math.PI * 2, r = 10 + Math.random() * 18, s = .5 + Math.random();
      d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(${s})`, opacity: 0 }], { duration: 450 + Math.random() * 250, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => d.remove();
    }
  });

  /* ---------- hero word swap ---------- */
  const swap = $('.swap');
  if (swap && !reduce) {
    const items = $$('span', swap); let i = 0;
    setInterval(() => {
      items[i].classList.remove('on'); items[i].classList.add('out');
      const prev = items[i]; setTimeout(() => prev.classList.remove('out'), 700);
      i = (i + 1) % items.length; items[i].classList.add('on');
    }, 2600);
  }

  /* ---------- LIVE LINE simulator ---------- */
  const stage = $('#stage');
  if (stage) {
    const head = $('.head', stage), sensor = $('.sensor', stage), screen = $('.screen', stage);
    const batchIn = $('#batch'), speedIn = $('#speed'), speedOut = $('#speedOut');
    const countEl = $('#packCount'), cpsEl = $('#cps'), ppmEl = $('#ppm');
    const rollers = $$('.rollers i', stage);
    let type = 'mixed', packs = [], last = 0, beltX = 0, running = true, count = 12480, spawnI = 0;
    const now = new Date(), mm = String(now.getMonth() + 1).padStart(2, '0'), yy = String(now.getFullYear()).slice(2), ey = String(+yy + 2);
    const TYPES = {
      carton: { w: 124, h: 108, code: { x: 14, y: 40 }, lines: b => [`B:${b}`, `MFG ${mm}/${yy}`, `EXP ${mm}/${ey}`, `LOT 0417`],
        html: '<div style="width:124px;height:108px;background:linear-gradient(135deg,#dcbc85,#c49b5c);border-radius:3px;box-shadow:inset -10px 0 0 rgba(0,0,0,.08),inset 0 8px 0 rgba(255,255,255,.12)"><div style="position:absolute;left:0;right:0;top:0;height:10px;background:rgba(0,0,0,.06)"></div><div style="position:absolute;left:14px;top:14px;font:600 7px JetBrains Mono,monospace;color:rgba(60,40,10,.55);letter-spacing:.12em">THIS SIDE UP ↑</div></div>' },
      bottle: { w: 78, h: 146, code: { x: 9, y: 74 }, lines: b => [`B:${b}`, `MFG ${mm}/${yy}`, `EXP ${mm}/${ey}`],
        html: '<svg width="78" height="146" viewBox="0 0 78 146"><rect x="27" y="0" width="24" height="14" rx="3" fill="#d71920"/><path d="M30 14h18v14c0 6 22 12 22 30v80a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V58c0-18 22-24 22-30z" fill="#e9eef2" stroke="#b9c2ca"/><rect x="8" y="64" width="62" height="56" fill="#fff" stroke="#d8dde2"/><rect x="14" y="30" width="6" height="100" rx="3" fill="#fff" opacity=".7"/></svg>' },
      pouch: { w: 96, h: 124, code: { x: 12, y: 56 }, lines: b => [`B:${b}`, `MFG ${mm}/${yy}`, `EXP ${mm}/${ey}`, `LOT 2093`],
        html: '<svg width="96" height="124" viewBox="0 0 96 124"><defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stop-color="#2b6cb0"/><stop offset=".5" stop-color="#3b82c4"/><stop offset="1" stop-color="#245a94"/></linearGradient></defs><path d="M6 4h84l-2 112a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="url(#pg)"/><rect x="6" y="4" width="84" height="12" fill="#1e4e82"/><path d="M8 20h80" stroke="#9cc3ea" stroke-dasharray="3 3"/><rect x="10" y="50" width="76" height="54" rx="3" fill="#f7f7f2"/></svg>' },
    };
    const order = ['carton', 'bottle', 'pouch'];
    const batch = () => (batchIn.value.trim().toUpperCase().replace(/[^A-Z0-9\-\/]/g, '') || 'IV2611A').slice(0, 10);
    const speed = () => +speedIn.value; // m/min
    const pxs = () => speed() * 2.4; // px per second on screen
    const updateReadouts = () => {
      speedOut.textContent = `${speed()} m/min`;
      ppmEl.textContent = Math.round(speed() * 1000 / 210 / 1.0).toLocaleString('en-US');
      cpsEl.textContent = Math.round(speed() * 9.5).toLocaleString('en-US');
      screen.textContent = `B:${batch()}`;
    };
    speedIn.addEventListener('input', updateReadouts);
    batchIn.addEventListener('input', updateReadouts);
    $$('.tgl button', stage.closest('.line-sim')).forEach(b => b.addEventListener('click', () => {
      $$('.tgl button', stage.closest('.line-sim')).forEach(x => x.setAttribute('aria-pressed', x === b));
      type = b.dataset.type;
    }));
    updateReadouts();

    const spawn = () => {
      const t = type === 'mixed' ? order[spawnI++ % 3] : type, T = TYPES[t];
      const el = document.createElement('div'); el.className = 'pack'; el.innerHTML = T.html;
      el.style.width = T.w + 'px';
      const code = document.createElement('div'); code.className = 'code';
      code.style.left = T.code.x + 'px'; code.style.top = T.code.y + 'px';
      code.innerHTML = T.lines(batch()).map(l => [...l].map(c => `<span class="c">${c}</span>`).join('')).join('\n');
      el.appendChild(code); stage.appendChild(el);
      const chars = $$('.c', code).map(c => ({ el: c, x: T.code.x + c.offsetLeft + c.offsetWidth / 2, y: T.code.y + c.offsetTop + 5, on: false }));
      const p = { el, w: T.w, h: T.h, x: -T.w - 10, chars, done: false };
      p.el.style.transform = `translateX(${p.x}px)`;
      packs.push(p);
    };
    let warm = false;
    const dropAt = (x, y) => {
      if (reduce || warm || !Element.prototype.animate) return;
      const d =document.createElement('i'); d.className = 'drop';
      const nz = head.getBoundingClientRect(), st = stage.getBoundingClientRect();
      const sx = nz.left - st.left + nz.width / 2 + (Math.random() * 10 - 5), sy = nz.bottom - st.top;
      d.style.left = sx + 'px'; d.style.top = sy + 'px'; stage.appendChild(d);
      d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${x - sx}px, ${y - sy}px)`, opacity: .9 }], { duration: 120, easing: 'ease-in' }).onfinish = () => d.remove();
    };
    const frame = t => {
      if (!running) { last = t; return requestAnimationFrame(frame); }
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      step(dt);
      requestAnimationFrame(frame);
    };
    const step = dt => {
      const v = pxs(), W = stage.clientWidth, hx = W / 2, H = stage.clientHeight;
      beltX += v * dt;
      stage.style.setProperty('--belt', `${beltX}px`);
      rollers.forEach(r => r.style.setProperty('--rot', `${beltX * 3}deg`));
      const lastPack = packs[packs.length - 1];
      if (!lastPack || lastPack.x > 70) spawn();
      let firing = false, sensed = false;
      for (const p of packs) {
        p.x += v * dt;
        p.el.style.transform = `translateX(${p.x}px)`;
        if (p.x + p.w > hx - 120 && p.x < hx - 120) sensed = true;
        for (const c of p.chars) if (!c.on && p.x + c.x >= hx) {
          c.on = true; c.el.classList.add('on'); firing = true;
          if (Math.random() < .55) dropAt(p.x + c.x, H - 70 - p.h + c.y);
        }
        if (!p.done && p.chars.every(c => c.on)) { p.done = true; count++; countEl.textContent = count.toLocaleString('en-US'); }
      }
      head.classList.toggle('firing', firing);
      sensor.classList.toggle('hit', sensed);
      packs = packs.filter(p => { if (p.x > W + 20) { p.el.remove(); return false; } return true; });
    };
    stage.ivStep = (secs, fps = 60) => { for (let i = 0; i < secs * fps; i++) step(1 / fps); }; // test hook
    // The line is the core demo, so it runs on every device. Many phones switch on
    // "reduce motion" silently (battery saver), which used to freeze it; those visitors
    // now get a calmer line (no ink spray) and everyone gets a Pause / Play button.
    let inView = true, paused = false;
    const sync = () => { running = inView && !paused && !document.hidden; };
    warm = true; for (let i = 0; i < 540; i++) step(1 / 60); warm = false; // pre-fill the belt
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }).observe(stage);
    document.addEventListener('visibilitychange', sync);
    const runBtn = $('#runLine');
    runBtn?.addEventListener('click', () => {
      paused = !paused; sync();
      runBtn.setAttribute('aria-pressed', paused);
      runBtn.setAttribute('aria-label', paused ? 'Play the line' : 'Pause the line');
      $('span', runBtn).textContent = paused ? 'Play' : 'Pause';
      head.classList.remove('firing');
    });
    requestAnimationFrame(frame);
  }

  /* ---------- technology viz builders ---------- */
  $$('.viz-cij .stream').forEach(s => { for (let i = 0; i < 14; i++) { const d = document.createElement('i'); d.style.animationDelay = `${-i * .1}s`; d.style.setProperty('--dy', `${[-26, -14, -4, 8, 20, 0][i % 6]}px`); s.appendChild(d); } });
  $$('.viz-tij .drops').forEach(s => { for (let i = 0; i < 10; i++) { const d = document.createElement('i'); d.style.left = `${6 + (i % 5) * 11}px`; d.style.animationDelay = `${-i * .11}s`; s.appendChild(d); } });
  $$('.viz-tij .qr').forEach(q => {
    const bits = '1111111100000110111011011101101110110000011111111'.split('').map((b, i) => b === '1' || (i * 7 % 5 === 0));
    bits.forEach((on, i) => { const b = document.createElement('b'); if (on) b.className = 'on'; b.style.transitionDelay = `${i * 12}ms`; q.appendChild(b); });
  });
  // on touch devices, animate tech cards while visible
  if (touch) { const tio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('auto', e.isIntersecting)), { threshold: .5 }); $$('.tech').forEach(t => tio.observe(t)); }

  /* ---------- technology finder ---------- */
  const finder = $('#finder');
  if (finder) {
    const T = {
      online: { n: 'B200 Inline Batch Coder', l: BASE + '/products/b200-batch-coder/', w: 'Mounts over your conveyor and codes batch, dates, lot and QR on every pack as it passes. Nobody has to handle the product.' },
      handheld: { n: 'H1 Handheld Inkjet Printer', l: BASE + '/products/h1-handheld-printer/', w: 'A cordless, cartridge-based printer with a touchscreen. Right for short runs, mixed products and stations without a conveyor.' },
      tij: { n: 'T4 Inline TIJ Printer', l: BASE + '/products/t4-inline-tij-printer/', w: 'Sealed cartridges mean there is no ink system to look after. Crisp text and 2D codes on cartons, pouches and blister packs.' },
      cij: { n: 'Continuous Inkjet (CIJ)', l: BASE + '/contact-us/?product=Continuous%20Inkjet%20(CIJ)', w: 'Fires fast-drying ink from a distance without touching the product. Handles curved, quick-moving items like cable, pipe, bottles and jars.' },
      laser: { n: 'Laser Marking', l: BASE + '/contact-us/?product=Laser%20Marking', w: 'Permanent, ink-free marks on metal, hard plastics and medical packs that hold up to oil, heat and wash-down.' },
      tto: { n: 'R2 Roll Rewinder + Overprint', l: BASE + '/products/r2-roll-rewinder/', w: 'Adds dates and batch details to film and pre-printed labels on the roll, and rewinds them tight and even.' },
    };
    const S = {
      sub: { bottles: { online: 3, cij: 2, tij: 1 }, cartons: { online: 2, handheld: 2, tij: 2, cij: 1 }, pouch: { tij: 3, online: 2, tto: 1, cij: 1 }, pipes: { cij: 4, laser: 1 }, metal: { laser: 4, cij: 1 }, film: { tto: 4, tij: 1 } },
      line: { none: { handheld: 6 }, slow: { online: 2, tij: 2, tto: 1, laser: 1 }, fast: { cij: 3, online: 1, laser: 1 } },
      code: { text: { online: 1, handheld: 1, cij: 1 }, codes: { tij: 3, online: 1, handheld: 1, laser: 1 }, perm: { laser: 5 } },
    };
    const out = $('.a', finder);
    const run = () => {
      const f = new FormData(finder.querySelector('form'));
      const sel = ['sub', 'line', 'code'].map(k => [k, f.get(k)]).filter(([, v]) => v);
      if (!sel.length) return;
      const sc = Object.fromEntries(Object.keys(T).map(k => [k, 0]));
      sel.forEach(([k, v]) => Object.entries(S[k][v] || {}).forEach(([t, s]) => sc[t] += s));
      const ranked = Object.entries(sc).sort((a, b) => b[1] - a[1]);
      const max = Math.max(1, ranked[0][1]);
      const top = T[ranked[0][0]];
      const labels = { online: 'Inline coder', handheld: 'Handheld', tij: 'Industrial TIJ', cij: 'CIJ', laser: 'Laser', tto: 'TTO / Label' };
      const msg = `Hello Inkvale, I used the technology finder on your website. It suggested: ${top.n}. My product: ${f.get('sub') || '-'}, line: ${f.get('line') || '-'}, printing: ${f.get('code') || '-'}. Please advise and share a quote.`;
      out.innerHTML = `
        <span class="eyebrow" style="color:#ff6b63">Best match · ${sel.length}/3 answered</span>
        <div class="result-name">${top.n}</div>
        <p class="result-why">${top.w}</p>
        <div class="meter">${ranked.slice(0, 4).map(([k, v], i) => `<div class="${i ? '' : 'top'}"><span>${labels[k]}</span><i style="--w:0%"></i><span>${Math.round(v / max * 100)}%</span></div>`).join('')}</div>
        <div class="btn-row"><a class="btn btn--red btn--sm" href="${top.l}">View solution <span class="arr">→</span></a><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="${wa(msg)}">Ask on WhatsApp</a></div>`;
      requestAnimationFrame(() => requestAnimationFrame(() => $$('.meter i', out).forEach((el, i) => el.style.setProperty('--w', `${Math.round(ranked[i][1] / max * 100)}%`))));
    };
    finder.addEventListener('change', run);
  }

  /* ---------- FAQ smooth open ---------- */
  $$('.faq details').forEach(d => {
    const s = $('summary', d), a = $('.ans', d);
    s.addEventListener('click', e => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        a.animate([{ height: a.offsetHeight + 'px' }, { height: '0px' }], { duration: 300, easing: 'ease' }).onfinish = () => d.open = false;
      } else {
        d.open = true; const h = a.offsetHeight;
        a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
  });

  /* ---------- forms → validated, then WhatsApp hand-off ---------- */
  $$('form[data-quote]').forEach(form => {
    const params = new URLSearchParams(location.search);
    if (params.get('product')) { const s = $('[name=product]', form); if (s) { [...s.options].forEach(o => { if (o.value === params.get('product') || o.text === params.get('product')) s.value = o.value; }); } }
    const check = f => {
      const wrap = f.closest('.field'); if (!wrap) return true;
      let ok = f.checkValidity();
      if (f.name === 'phone') ok = /^[+\d][\d\s-]{8,15}$/.test(f.value.trim());
      wrap.classList.toggle('err', !ok); wrap.classList.toggle('ok', ok && !!f.value);
      const m = $('.msg', wrap); if (m) m.textContent = ok ? '' : (f.dataset.msg || 'Please check this field');
      return ok;
    };
    $$('input,textarea,select', form).forEach(f => f.addEventListener('blur', () => f.required || f.value ? check(f) : 0));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fields = $$('input[required],textarea[required]', form);
      const bad = fields.filter(f => !check(f));
      if (bad.length) { bad[0].focus(); return; }
      const fd = new FormData(form);
      const lines = [`Hello Inkvale, I'd like a quotation.`];
      for (const [k, v] of fd) if (v && k !== 'website') lines.push(`${({ name: 'Name', phone: 'Phone', email: 'Email', company: 'Company', substrate: 'Product substrate', product: 'Product / solution', industry: 'Industry', contact: 'Preferred contact', notes: 'Requirement' })[k] || k}: ${v}`);
      form.classList.add('sent');
      const ref = 'IV-' + Date.now().toString(36).toUpperCase().slice(-6);
      const st = $('.stamp', form); if (st) st.textContent = `ENQ ${ref}`;
      form.dataset.preview = lines.join('\n') + `\nRef: ${ref}`; // what a live site would send
      setTimeout(() => toast('Demo form · nothing was sent', 'Inkvale is a fictional brand. On a live site this enquiry would go straight to the sales team.'), 700);
    });
    $('[data-reset]', form)?.addEventListener('click', () => { form.reset(); form.classList.remove('sent'); $$('.field', form).forEach(f => f.classList.remove('ok', 'err')); });
  });

  /* ---------- copy to clipboard ---------- */
  $$('.copyable').forEach(c => c.addEventListener('click', () => {
    navigator.clipboard?.writeText(c.dataset.copy || c.textContent.trim());
    c.classList.add('copied'); setTimeout(() => c.classList.remove('copied'), 1600);
  }));

  /* ---------- video tiles (poster placeholders in this concept; lite YouTube if a data-id is set) ---------- */
  $$('.vid').forEach(v => v.addEventListener('click', () => {
    if (!v.dataset.id) return toast('Video placeholder', `“${v.dataset.title || 'Demo reel'}” — a real product film would play here.`);
    if ($('iframe', v)) return;
    v.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.id}?autoplay=1&rel=0" title="Product video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`);
  }));

  /* ---------- timeline fill ---------- */
  const tl = $('.timeline');
  if (tl) {
    const fill = $('.fill', tl), items = $$('.tl', tl);
    const upd = () => {
      const r = tl.getBoundingClientRect(), mid = innerHeight * .6;
      const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      tl.style.setProperty('--tp', p);
      items.forEach(i => i.classList.toggle('on', i.getBoundingClientRect().top < mid));
    };
    addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); upd();
  }

  /* ---------- product gallery zoom ---------- */
  $$('.pd-gallery').forEach(g => {
    if (touch) return;
    g.addEventListener('pointermove', e => { const r = g.getBoundingClientRect(); g.style.setProperty('--zx', `${(e.clientX - r.left) / r.width * 100}%`); g.style.setProperty('--zy', `${(e.clientY - r.top) / r.height * 100}%`); });
    g.addEventListener('pointerenter', () => g.classList.add('zoom'));
    g.addEventListener('pointerleave', () => g.classList.remove('zoom'));
  });

  /* ---------- "print your own code" demo on product pages ---------- */
  const demo = $('.printer-demo');
  if (demo) {
    const txt = $('.ptxt', demo), ph = $('.phead', demo), box = $('.box', demo);
    let timer;
    const render = () => {
      clearTimeout(timer);
      const v = $$('input', demo).map(i => `${i.dataset.k}${i.value.toUpperCase()}`).filter(Boolean);
      txt.innerHTML = v.map(l => [...l].map(c => `<span class="c">${c}</span>`).join('')).join('\n');
      const cs = $$('.c', txt).map(c => ({ c, x: c.offsetLeft })).sort((a, b) => a.x - b.x);
      let i = 0; const maxX = cs.length ? cs[cs.length - 1].x : 0;
      const tick = () => {
        if (i >= cs.length) { ph.style.left = '50%'; return; }
        const x = cs[i].x; while (i < cs.length && cs[i].x === x) cs[i++].c.classList.add('on');
        ph.style.left = `calc(50% - 110px + 16px + ${x}px)`;
        timer = setTimeout(tick, reduce ? 0 : 28);
      };
      tick();
    };
    $$('input', demo).forEach(i => i.addEventListener('input', render));
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { render(); o.disconnect(); } }, { threshold: .4 }).observe(demo);
  }

  /* ---------- sticky product CTA ---------- */
  const sticky = $('.sticky-cta'), heroEnd = $('.pd-hero');
  if (sticky && heroEnd) {
    new IntersectionObserver(([e]) => sticky.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(heroEnd);
  }

  /* ---------- TOC highlight ---------- */
  const toc = $('.toc');
  if (toc) {
    const links = $$('a', toc), map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); } }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((_, id) => { const h = document.getElementById(id); if (h) tio.observe(h); });
  }

  /* ---------- reading progress ---------- */
  const rb = $('.read-bar'), art = $('.prose[data-article]');
  if (rb && art) addEventListener('scroll', () => { const r = art.getBoundingClientRect(); rb.style.setProperty('--rp', Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)))); }, { passive: true });
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title: document.title, url: location.href }); } catch (_) {} }
    else { navigator.clipboard?.writeText(location.href); b.title = 'Link copied'; b.animate([{ transform: 'scale(1.2)' }, { transform: 'none' }], 300); }
  }));

  /* ---------- blog filter ---------- */
  const bq = $('#blogSearch');
  if (bq) {
    const cards = $$('[data-post]');
    const f = () => { const q = bq.value.toLowerCase(); let n = 0; cards.forEach(c => { const show = c.textContent.toLowerCase().includes(q); c.style.display = show ? '' : 'none'; n += show; }); $('#blogEmpty').hidden = n > 0; };
    bq.addEventListener('input', f);
  }

  /* ---------- footer wordmark letters ---------- */
  $$('.wordmark').forEach(w => { w.innerHTML = [...w.textContent].map(c => `<span>${c}</span>`).join(''); });

  /* ---------- WhatsApp nudge after 25s ---------- */
  const fab = $('.wa-fab');
  if (fab) setTimeout(() => { fab.classList.add('nudge'); setTimeout(() => fab.classList.remove('nudge'), 5000); }, 25000);
})();
