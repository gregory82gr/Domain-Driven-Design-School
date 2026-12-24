/* Hand-drawn SVG figures: small drawing helpers (DDD.fig) and figureEl, which shows a figure whose
   parts can be clicked and explained. */
window.DDD = window.DDD || {};
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" class="ft${o.cls ? ' ' + o.cls : ''}" text-anchor="${o.a || 'middle'}">${esc(t)}</text>`;
  function box(k, x, y, w, h, c, title, sub, o = {}) {
    const ty = sub ? y + h / 2 - 3 : y + h / 2 + 5;
    return `<g${k ? ` data-k="${k}"` : ''}><rect class="fs ${c}${o.dash ? ' fdash' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx == null ? 10 : o.rx}"/>` +
      (o.stereo ? T(x + w / 2, y + 15, o.stereo, { cls: 'fsm' }) : '') +
      T(x + w / 2, o.stereo ? ty + 6 : ty, title, { cls: 'fbold' }) + (sub ? T(x + w / 2, (o.stereo ? ty + 6 : ty) + 17, sub, { cls: 'fsm' }) : '') + '</g>';
  }
  function arrow(x1, y1, x2, y2, o = {}) {
    let s = `<line class="fa${o.dash ? ' fdash' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#@ah)"${o.both ? ' marker-start="url(#@ahs)"' : ''}/>`;
    if (o.label) s += T(o.lx != null ? o.lx : (x1 + x2) / 2, o.ly != null ? o.ly : (y1 + y2) / 2 - 6, o.label, { cls: 'fsm flab', a: o.la });
    return s;
  }
  const path = (d, o = {}) => `<path class="fa${o.dash ? ' fdash' : ''}" d="${d}" fill="none" marker-end="url(#@ah)"/>` + (o.label ? T(o.lx, o.ly, o.label, { cls: 'fsm flab', a: o.la }) : '');
  /* Shared SVG markers: #@ah (small filled arrow), #@ahs (reverse), #@tri (hollow triangle: generalization),
     #@open (open arrowhead), #@fill (filled arrowhead: synchronous message), #@dia / #@fdia (hollow / filled diamond). */
  let figN = 0;
  function figSvg(f, extra) {
    const n = ++figN;
    const mk = (id, d, refX, w, hgt, cls) => `<marker id="f${n}${id}" viewBox="0 0 ${w} ${hgt}" refX="${refX}" refY="${hgt / 2}" markerWidth="${w}" markerHeight="${hgt}" markerUnits="userSpaceOnUse" orient="auto"><path d="${d}" class="${cls}"/></marker>`;
    const defs = `<defs>` +
      `<marker id="f${n}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fa-head"/></marker>` +
      `<marker id="f${n}ahs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M10,0 L0,5 L10,10 z" class="fa-head"/></marker>` +
      mk('tri', 'M1,1 L15,8 L1,15 z', 15, 16, 16, 'fm-hollow') + mk('ftri', 'M1,1 L15,8 L1,15 z', 15, 16, 16, 'fm-fill') + mk('open', 'M1,1 L12,6 L1,11', 12, 13, 12, 'fm-open') +
      mk('fill', 'M1,1 L12,6 L1,11 z', 12, 13, 12, 'fm-fill') + mk('dia', 'M1,6 L9,1 L17,6 L9,11 z', 1, 18, 12, 'fm-hollow') +
      mk('fdia', 'M1,6 L9,1 L17,6 L9,11 z', 1, 18, 12, 'fm-fill') + `</defs>`;
    return `<svg class="fig-svg${f.small ? ' fig-small' : ''}${f.w <= 500 ? ' fig-narrow' : ''}${extra ? ' ' + extra : ''}" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(f.title || '')}">${defs}${f.svg.replace(/#@(\w+)/g, `#f${n}$1`)}</svg>`;
  }
  DDD.figSvg = figSvg;

  function figureEl(f) {
    const h = DDD.h;
    const info = h('div', { class: 'fig-info', 'aria-live': 'polite' }, h('span', { class: 'muted' }, 'Select a part of the figure.'));
    const wrap = h('div', { class: 'fig-wrap', html: figSvg(f) });
    const parts = f.parts || {};
    const keys = Object.keys(parts);
    const textOf = k => (Array.isArray(parts[k]) ? parts[k][1] : parts[k]);
    const labelOf = k => { if (Array.isArray(parts[k])) return parts[k][0]; const g = wrap.querySelector(`[data-k="${k}"] .fbold`) || wrap.querySelector(`g[data-k="${k}"] text`); return g ? g.textContent : k; };
    let btns = [];
    const select = k => {
      wrap.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('on', e.getAttribute('data-k') === k));
      info.innerHTML = '';
      if (k && parts[k]) info.append(h('span', { html: textOf(k) }));
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    wrap.querySelectorAll('[data-k]').forEach(e => { if (parts[e.getAttribute('data-k')]) e.classList.add('fk'); });
    wrap.addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (t && parts[t.getAttribute('data-k')]) select(t.getAttribute('data-k')); });
    btns = (f.chips || keys).filter(k => wrap.querySelector(`[data-k="${k}"]`)).map(k => h('button', { class: 'chip fig-chip', 'data-k': k, 'aria-pressed': 'false', onclick: () => select(k) }, labelOf(k)));
    const fig = h('figure', { class: 'fig' }, f.title ? h('h3', null, f.title) : null, wrap, keys.length ? info : null,
      btns.length ? h('div', { class: 'chips fig-chips', role: 'group', 'aria-label': 'Parts of the figure' }, ...btns) : null,
      f.caption ? h('figcaption', { class: 'muted small', html: f.caption }) : null);
    if (f.sel) select(f.sel);
    return fig;
  }
  DDD.figureEl = figureEl;

  DDD.fig = { T, box, arrow, path, esc };
})();
