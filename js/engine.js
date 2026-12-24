/* Interactive engine: UML + object diagrams, animated messages,
   C# highlighting with tagged lines, and a step player ("lab"). */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  let svgCounter = 0;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, attrs, ...children) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) if (c != null) n.append(c.nodeType ? c : document.createTextNode(c));
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  const clone = o => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- geometry ---------- */
  function borderPoint(box, tx, ty) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const dx = tx - cx, dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };
    const t = Math.min(dx ? (box.w / 2) / Math.abs(dx) : Infinity, dy ? (box.h / 2) / Math.abs(dy) : Infinity);
    return { x: cx + dx * t, y: cy + dy * t };
  }
  const center = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

  function edgePoints(geom, e) {
    const a = geom[e.from], b = geom[e.to];
    if (!a || !b) return null;
    const via = (e.via || []).map(p => ({ x: p[0], y: p[1] }));
    if (!via.length) { const ca = center(a), cb = center(b); return [borderPoint(a, cb.x, cb.y), borderPoint(b, ca.x, ca.y)]; }
    return [anchor(a, via[0]), ...via, anchor(b, via[via.length - 1])];
  }
  // Orthogonal attach: if the bend point lines up with the box, connect straight to that side.
  function anchor(b, p) {
    if (p.x >= b.x && p.x <= b.x + b.w) return { x: p.x, y: p.y < b.y ? b.y : b.y + b.h };
    if (p.y >= b.y && p.y <= b.y + b.h) return { x: p.x < b.x ? b.x : b.x + b.w, y: p.y };
    return borderPoint(b, p.x, p.y);
  }

  function defs(svg, uid) {
    const d = el('defs', null, svg);
    const mk = (id, path, refX, w, filled, cls, high = 12) => {
      const m = el('marker', { id: uid + id, viewBox: `0 0 ${w} ${high}`, refX, refY: high / 2, markerWidth: w, markerHeight: high, markerUnits: 'userSpaceOnUse', orient: 'auto' }, d);
      el('path', { d: path, class: cls + (filled ? ' filled' : '') }, m);
    };
    for (const v of ['', '-hl']) {
      const cls = 'mk' + v;
      mk('tri' + v, 'M1,1 L13,6 L1,11 z', 13, 14, false, cls);
      mk('arrow' + v, 'M1,1 L11,6 L1,11', 11, 12, false, cls + ' open');
      mk('diamond' + v, 'M1,6 L8,1 L15,6 L8,11 z', 1, 16, false, cls);
      mk('fdiamond' + v, 'M1,6 L8,1 L15,6 L8,11 z', 1, 16, true, cls);
      mk('ftri' + v, 'M1,1 L13,6 L1,11 z', 13, 14, true, cls);
      mk('ball' + v, 'M0,20 h5 a11,11 0 1 1 22,0 a11,11 0 1 1 -22,0', 0, 30, false, cls, 40);
      mk('socket' + v, 'M16,4 a16,16 0 0 0 0,32', 0, 20, false, cls + ' open', 40);
    }
  }

  const EDGE_STYLE = {
    inherit: { end: 'tri' },
    realize: { end: 'tri', dashed: true },
    assoc: { end: 'arrow' },
    dep: { end: 'arrow', dashed: true },
    aggregate: { start: 'diamond', end: 'arrow' },
    compose: { start: 'fdiamond', end: 'arrow' },
    line: {},
    extension: { end: 'ftri' }, // from a stereotype to the metaclass it extends
    ball: { end: 'ball' },      // to a box with the shape 'ball': the interface is offered...
    socket: { end: 'socket' }   // ...or needed
  };

  function drawEdge(g, uid, geom, e, hl) {
    const pts = edgePoints(geom, e);
    if (!pts) return;
    const st = EDGE_STYLE[e.type || 'assoc'];
    const sfx = hl ? '-hl' : '';
    const p = el('polyline', {
      points: pts.map(p => `${p.x},${p.y}`).join(' '),
      class: 'edge' + (st.dashed || e.dashed ? ' dashed' : '') + (hl ? ' hl' : '') + (e.cls ? ' ' + e.cls : ''),
      'marker-end': st.end ? `url(#${uid}${st.end}${sfx})` : null,
      'marker-start': st.start ? `url(#${uid}${st.start}${sfx})` : null,
      'data-id': e.id
    }, g);
    if (e.label) {
      const mid = midpoint(pts);
      const t = el('text', { x: mid.x + (e.labelDx || 0), y: mid.y - 6 + (e.labelDy || 0), class: 'edge-label' + (hl ? ' hl' : ''), 'text-anchor': 'middle' }, g);
      t.textContent = e.label;
    }
    return p;
  }

  function midpoint(pts) {
    let total = 0; const segs = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(l); total += l; }
    let half = total / 2;
    for (let i = 0; i < segs.length; i++) {
      if (half <= segs[i]) { const t = segs[i] ? half / segs[i] : 0; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t }; }
      half -= segs[i];
    }
    return pts[0];
  }

  /* ---------- UML class diagram ---------- */
  const LINE = 16;
  function umlNodeHeight(n) {
    let hh = n.stereo ? 40 : 28;
    if (n.fields && n.fields.length) hh += n.fields.length * LINE + 8;
    if (n.methods && n.methods.length) hh += n.methods.length * LINE + 8;
    return hh;
  }

  /* Nodes that are not class boxes, for the other UML diagrams of the Practice tab. */
  function drawShape(g, n, b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const text = (y, cls) => { el('text', { x: cx, y, class: cls || 'title', 'text-anchor': 'middle' }, g).textContent = n.title; };
    if (n.shape === 'start' || n.shape === 'end') {
      el('circle', { cx, cy, r: b.w / 2, class: n.shape === 'end' ? 'box' : 'dot' }, g);
      if (n.shape === 'end') el('circle', { cx, cy, r: b.w / 2 - 5, class: 'dot' }, g);
    } else if (n.shape === 'diamond') {
      el('path', { d: `M${cx},${b.y} L${b.x + b.w},${cy} L${cx},${b.y + b.h} L${b.x},${cy} z`, class: 'box' }, g);
    } else if (n.shape === 'actor') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: 'transparent' }, g);
      el('path', { d: `M${cx},${b.y + 20} v22 M${cx - 15},${b.y + 29} h30 M${cx},${b.y + 42} l-12,18 M${cx},${b.y + 42} l12,18`, class: 'box' }, g);
      el('circle', { cx, cy: b.y + 11, r: 9, class: 'box' }, g);
      text(b.y + b.h - 4);
    } else if (n.shape === 'folder') {
      el('path', { d: `M${b.x},${b.y + 16} v-16 h${b.w * 0.4} v16`, class: 'box' }, g);
      el('rect', { x: b.x, y: b.y + 16, width: b.w, height: b.h - 16, class: 'box' }, g);
      text(cy + 13);
    } else if (n.shape === 'component') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 3, class: 'box' }, g);
      el('path', { d: `M${b.x + b.w - 24},${b.y + 8} h14 v17 h-14 z M${b.x + b.w - 28},${b.y + 11} h8 v4 h-8 z M${b.x + b.w - 28},${b.y + 18} h8 v4 h-8 z`, class: 'box' }, g);
      text(cy + 8);
    } else if (n.shape === 'node') { // a 3D box
      const d = 12;
      el('path', { d: `M${b.x},${b.y + d} l${d},${-d} h${b.w - d} v${b.h - d} l${-d},${d} h${d - b.w} z M${b.x},${b.y + d} h${b.w - d} v${b.h - d} M${b.x + b.w - d},${b.y + d} l${d},${-d}`, class: 'box' }, g);
      el('text', { x: cx - d / 2, y: b.y + d + 18, class: 'stereo', 'text-anchor': 'middle' }, g).textContent = n.stereo ? `\u00AB${n.stereo}\u00BB` : '';
      el('text', { x: cx - d / 2, y: b.y + d + (n.stereo ? 37 : 28), class: 'title', 'text-anchor': 'middle' }, g).textContent = n.title;
    } else if (n.shape === 'ref') { // a whole interaction, drawn elsewhere
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'box' }, g);
      el('path', { d: `M${b.x},${b.y} h34 v10 l-7,8 h-27 z`, class: 'box' }, g);
      el('text', { x: b.x + 6, y: b.y + 13, class: 'stereo' }, g).textContent = 'ref';
      text(cy + 13);
    } else if (n.shape === 'part') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 2, class: 'box' }, g);
      text(cy + 5);
    } else if (n.shape === 'port') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'box' }, g);
      el('text', { x: b.x - 8, y: cy + 5, class: 'title', 'text-anchor': 'end' }, g).textContent = n.title;
    } else if (n.shape === 'ball') {
      el('rect', { x: b.x, y: b.y - 22, width: b.w, height: b.h + 22, fill: 'transparent' }, g);
      el('circle', { cx, cy, r: b.w / 2 - 5, class: 'box' }, g);
      text(b.y - 8);
    } else {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: n.shape === 'oval' ? b.h / 2 : 14, class: 'box' }, g);
      text(cy + 5);
    }
  }

  function renderUml(svg, uml, hl) {
    hl = hl || {};
    const hn = new Set(hl.nodes || []), he = new Set(hl.edges || []), dim = new Set(hl.dim || []);
    svg.innerHTML = '';
    const uid = svg.dataset.uid || (svg.dataset.uid = 'u' + (++svgCounter) + '-');
    svg.setAttribute('viewBox', `0 0 ${uml.width} ${uml.height}`);
    defs(svg, uid);
    const show = new Set(hl.show || []);
    const nodes = uml.nodes.filter(n => !n.opt || show.has(n.id));
    const geom = {};
    for (const n of nodes) geom[n.id] = { x: n.x, y: n.y, w: n.w, h: n.h || umlNodeHeight(n) };
    svg._geom = geom;
    if (uml.frames) for (const f of uml.frames) {
      el('rect', { x: f.x, y: f.y, width: f.w, height: f.h, rx: 10, class: 'uml-frame' + (f.cls ? ' ' + f.cls : '') }, svg);
      if (f.label) { const t = el('text', { x: f.x + 10, y: f.y + 16, class: 'uml-frame-label' }, svg); t.textContent = f.label; }
    }
    const ge = el('g', { class: 'edges' }, svg);
    for (const e of uml.edges) drawEdge(ge, uid, geom, e, he.has(e.id));
    const gn = el('g', { class: 'nodes' }, svg);
    for (const n of nodes) {
      const b = geom[n.id];
      const kind = n.kind || 'class';
      const g = el('g', { class: `uml-node k-${kind}` + (hn.has(n.id) ? ' hl' : '') + (dim.has(n.id) ? ' dim' : '') + (n.opt ? ' is-new' : ''), 'data-id': n.id }, gn);
      if (n.shape) { drawShape(g, n, b); continue; }
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 6, class: 'box' }, g);
      let y = b.y + 18;
      if (n.stereo) {
        const s = el('text', { x: b.x + b.w / 2, y: b.y + 15, class: 'stereo', 'text-anchor': 'middle' }, g);
        s.textContent = `\u00AB${n.stereo}\u00BB`;
        y = b.y + 31;
      }
      const t = el('text', { x: b.x + b.w / 2, y, class: 'title' + (n.abstract ? ' abstract' : ''), 'text-anchor': 'middle' }, g);
      t.textContent = n.title;
      y = b.y + (n.stereo ? 40 : 28);
      for (const list of [n.fields, n.methods]) {
        if (!list || !list.length) continue;
        el('line', { x1: b.x, x2: b.x + b.w, y1: y, y2: y, class: 'sep' }, g);
        y += 4;
        for (const m of list) {
          y += LINE;
          const isAbs = m.startsWith('~');
          const txt = el('text', { x: b.x + 8, y: y - 3, class: 'member' + (isAbs ? ' abstract' : '') }, g);
          txt.textContent = isAbs ? m.slice(1) : m;
        }
        y += 4;
      }
    }
    if (uml.notes) for (const note of uml.notes) {
      const g = el('g', { class: 'uml-note' }, gn);
      const lines = note.text.split('\n');
      const hgt = lines.length * 15 + 10;
      el('path', { d: `M${note.x},${note.y} h${note.w - 10} l10,10 v${hgt - 10} h-${note.w} z`, class: 'note-box' }, g);
      lines.forEach((ln, i) => { const t = el('text', { x: note.x + 8, y: note.y + 17 + i * 15, class: 'note-text' }, g); t.textContent = ln; });
    }
  }

  /* ---------- C# highlighting ---------- */
  const KW = new Set(('abstract as async await base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach get goto if implicit in init int interface internal is lock long namespace new null object operator out override params private protected public readonly record ref required return sbyte sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile when where while with yield nameof').split(' '));

  function highlightLine(line) {
    const re = /(\/\/.*$)|(\$?@?"(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)')|(\b\d+(?:\.\d+)?[mMfFdDlL]?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g;
    let out = '', m;
    while ((m = re.exec(line))) {
      if (m[1]) out += `<span class="c-com">${esc(m[1])}</span>`;
      else if (m[2] || m[3]) out += `<span class="c-str">${esc(m[2] || m[3])}</span>`;
      else if (m[4]) out += `<span class="c-num">${esc(m[4])}</span>`;
      else if (m[5]) {
        const w = m[5];
        const rest = line.slice(re.lastIndex);
        if (KW.has(w)) out += `<span class="c-kw">${w}</span>`;
        else if (/^\s*(<[^>]*>)?\s*\(/.test(rest) && !/^[A-Z]/.test(w)) out += `<span class="c-fn">${w}</span>`;
        else if (/^[A-Z]/.test(w)) out += /^\s*\(/.test(rest) && line.slice(0, m.index).trimEnd().endsWith('.') ? `<span class="c-fn">${w}</span>` : `<span class="c-type">${w}</span>`;
        else out += esc(w);
      } else out += esc(m[0]);
    }
    return out;
  }

  /* Lines may end with `// @tag` or `// @tag1,tag2`; tags are stripped and indexed. */
  function parseCode(src) {
    const lines = src.replace(/^\n+|\s+$/g, '').split('\n');
    const tags = {};
    const clean = lines.map((ln, i) => {
      const m = ln.match(/\s*\/\/ @([\w,-]+)\s*$/);
      if (m) {
        for (const t of m[1].split(',')) (tags[t] = tags[t] || []).push(i);
        return ln.slice(0, m.index);
      }
      return ln;
    });
    return { lines: clean, tags };
  }

  function renderCode(container, src) {
    const parsed = parseCode(src);
    container.innerHTML = '';
    const pre = h('pre', { class: 'code' });
    const code = h('code');
    parsed.lines.forEach((ln, i) => {
      code.append(h('span', { class: 'ln', 'data-line': i, html: `<span class="ln-no">${i + 1}</span>${highlightLine(ln) || ' '}` }));
    });
    pre.append(code);
    container.append(pre);
    container._parsed = parsed;
    container._src = src;
    return parsed;
  }

  Object.assign(DDD, { h, esc, renderUml, renderCode, highlightLine });
})();
