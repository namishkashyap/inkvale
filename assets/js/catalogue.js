/* Products catalogue: filter, search, sort, quick view */
(() => {
  const P = window.IV_PRODUCTS || [];
  const grid = document.getElementById('pgrid');
  if (!grid) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const inr = n => '$' + n.toLocaleString('en-US');
  const wa = m => `https://wa.me/?text=${encodeURIComponent(m)}`;
  const esc = s => String(s).replace(/[&<"]/g, c => ({ '&': '&amp;', '<': '&lt;', '"': '&quot;' })[c]);
  const q = $('#q'), sort = $('#sort'), stock = $('#fStock'), sale = $('#fSale'), max = $('#fMax'), maxOut = $('#fMaxOut'), count = $('#count');

  const card = (p, i) => `<article class="pcard crop" style="animation-delay:${i * 60}ms">
    <a class="pimg" href="${p.url}"><span class="badge${/Best|Popular/.test(p.tag) ? ' r' : ''}">${p.tag}</span><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></a>
    <button class="qv" data-qv="${p.slug}" aria-label="Quick view ${esc(p.name)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>
    <div class="pbody"><span class="cat">${p.cat}</span><h3><a href="${p.url}">${p.name}</a></h3>
      <div style="display:flex;gap:8px;align-items:center"><span class="stars">★★★★★</span><span class="mono" style="font-size:12px;color:var(--mute)">${p.rating} · ${p.reviews} reviews</span></div>
      <p>${p.desc}</p>
      <dl class="specs">${Object.entries(p.specs).slice(0, 2).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div style="display:flex;justify-content:space-between;align-items:end;gap:10px;margin-top:6px"><div class="price">${p.price ? `${inr(p.price)}<s>${inr(p.old)}</s><small>Indicative · excl. freight</small>` : 'Price on request'}</div><span class="stock${p.stock ? '' : ' no'}">${p.stock ? 'In stock' : 'On request'}</span></div>
      <div class="pfoot"><a class="btn btn--ghost btn--sm" href="${p.url}">More About</a><a class="btn btn--red btn--sm" href="${wa(`Hello Inkvale, I would like a quote for the ${p.name}.`)}" target="_blank" rel="noopener">Get Quote</a></div>
    </div></article>`;

  const render = () => {
    const cats = $$('input[name=cat]:checked').map(c => c.value);
    const term = q.value.trim().toLowerCase();
    let list = P.filter(p => (!cats.length || cats.includes(p.cat)) && (!stock.checked || p.stock) && (!sale.checked || p.old > p.price && p.price) && (p.price <= +max.value) && (!term || (p.name + p.desc + p.cat + Object.values(p.specs).join(' ')).toLowerCase().includes(term)));
    const s = sort.value;
    if (s === 'lh') list.sort((a, b) => (a.price || 1e9) - (b.price || 1e9));
    if (s === 'hl') list.sort((a, b) => b.price - a.price);
    if (s === 'disc') list.sort((a, b) => (b.old - b.price) / (b.old || 1) - (a.old - a.price) / (a.old || 1));
    if (s === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = list.length ? list.map(card).join('') : `<div class="no-res"><p class="dot" style="font-size:28px;color:var(--ink)">NO MATCH</p><p>No products match these filters. <button class="link-arrow red" id="resetInline">Clear filters <span>→</span></button></p></div>`;
    count.textContent = `${list.length} of ${P.length} products`;
    maxOut.textContent = inr(+max.value);
    $('#resetInline')?.addEventListener('click', clear);
  };
  const clear = () => { $$('input[name=cat]').forEach(c => c.checked = false); stock.checked = sale.checked = false; max.value = max.max; q.value = ''; sort.value = 'default'; render(); };
  [q, sort, stock, sale, max, ...$$('input[name=cat]')].forEach(el => el.addEventListener('input', render));
  $('#clearF').addEventListener('click', clear);
  render();

  // quick view
  const modal = $('#qv'), box = modal.querySelector('.mbody'), img = modal.querySelector('.mimg img');
  let lastFocus;
  const open = slug => {
    const p = P.find(x => x.slug === slug); if (!p) return;
    lastFocus = document.activeElement;
    img.src = p.img; img.alt = p.name;
    box.innerHTML = `<span class="eyebrow" style="margin:0">${p.cat}</span><h3 id="qvTitle" style="font-size:28px">${p.name}</h3>
      <div style="display:flex;gap:8px;align-items:center"><span class="stars">★★★★★</span><span class="mono" style="font-size:12px;color:var(--mute)">${p.rating} · ${p.reviews} reviews</span><span class="stock${p.stock ? '' : ' no'}" style="margin-left:auto">${p.stock ? 'In stock' : 'On request'}</span></div>
      <p style="color:#4a4d53;margin:0">${p.desc}</p>
      <table class="spec-table">${Object.entries(p.specs).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>
      <div class="price">${p.price ? `${inr(p.price)}<s>${inr(p.old)}</s><small>Indicative · final quote lists freight &amp; installation</small>` : 'Price on request'}</div>
      <div class="btn-row"><a class="btn btn--wa" href="${wa(`Hello Inkvale, I would like a quote for the ${p.name}.`)}" target="_blank" rel="noopener">Get Quote on WhatsApp</a><a class="btn btn--ghost" href="${p.url}">Full details →</a></div>`;
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    modal.querySelector('.x').focus();
  };
  const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; lastFocus?.focus(); };
  grid.addEventListener('click', e => { const b = e.target.closest('[data-qv]'); if (b) open(b.dataset.qv); });
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.x')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
})();
