// Inline SVG charts for the Self-Reflection page; each reads the JSON printed beside it.
// Helpers follow assets/js/prefix-overview.js.
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}, parent) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.append(node);
  return node;
};
const text = (content, attrs, parent) => {
  const node = el('text', attrs, parent);
  node.textContent = content;
  return node;
};
const readData = (scope) => JSON.parse(scope.querySelector('script[type="application/json"]').textContent);
const makeTooltip = () => {
  const tip = document.createElement('div');
  tip.className = 'dc-tooltip';
  tip.hidden = true;
  return tip;
};
// Place the tooltip beside an x position given in viewBox units, flipping left near the right edge.
const placeTooltip = (tip, svg, width, x, html) => {
  const box = svg.getBoundingClientRect();
  const left = (x / width) * box.width;
  tip.innerHTML = html;
  tip.hidden = false;
  tip.style.left = `${left}px`;
  tip.classList.toggle('dc-tooltip--left', left > box.width * 0.6);
};
const pointerXY = (event, svg, W, H) => {
  const box = svg.getBoundingClientRect();
  return [((event.clientX - box.left) / box.width) * W, ((event.clientY - box.top) / box.height) * H];
};
// Hover the nearest of the given points ({x, y, html} in viewBox units) and show its tooltip.
const hoverPoints = (svg, W, H, points, tip, reach = 28) => {
  const ring = el('circle', { r: 8, class: 'sc-ring', fill: 'none', visibility: 'hidden' }, svg);
  const hit = el('rect', { x: 0, y: 0, width: W, height: H, class: 'dc-hit', fill: 'transparent' }, svg);
  const hide = () => {
    ring.setAttribute('visibility', 'hidden');
    tip.hidden = true;
  };
  const show = (event) => {
    const [x, y] = pointerXY(event, svg, W, H);
    const near = points.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b));
    if (Math.hypot(near.x - x, near.y - y) > reach) return hide();
    ring.setAttribute('cx', near.x);
    ring.setAttribute('cy', near.y);
    ring.setAttribute('visibility', 'visible');
    placeTooltip(tip, svg, W, near.x, near.html);
    tip.style.top = `${(near.y / H) * 100}%`;
  };
  hit.addEventListener('pointermove', show);
  hit.addEventListener('pointerdown', show);
  hit.addEventListener('pointerleave', hide);
};
// Draw at the holder's own pixel width, so chart text keeps its size on phones; redraw when that width changes.
// Returns a function that forces a redraw (for example after switching the data shown).
const fit = (holder, draw) => {
  let last = 0;
  const render = () => {
    const width = Math.round(holder.clientWidth);
    if (!width || Math.abs(width - last) < 2) return;
    last = width;
    draw(width);
  };
  render();
  if ('ResizeObserver' in window) new ResizeObserver(render).observe(holder);
  return () => { last = 0; render(); };
};
const scale = (domain, from, to) => (v) => from + ((v - domain[0]) / (domain[1] - domain[0])) * (to - from);
// The coarsest step with at most `count` intervals; a finer one if that leaves fewer than `min` ticks.
const niceTicks = (lo, hi, count, steps, min = 3) => {
  const make = (step) => {
    const ticks = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(v);
    return ticks;
  };
  let i = steps.findIndex((s) => (hi - lo) / s <= count);
  if (i < 0) i = steps.length - 1;
  let ticks = make(steps[i]);
  while (ticks.length < min && i > 0) {
    const finer = make(steps[--i]);
    if (finer.length > count + 1) break;
    ticks = finer;
  }
  return ticks;
};
const ACC_STEPS = [1, 2, 5, 10, 20, 25, 50];
const LEN_STEPS = [250, 500, 1000, 2000, 2500, 5000];
const kTokens = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(2)}k` : String(v));
const pm = (mean, std, digits) => (std === undefined ? mean.toFixed(digits) : `${mean.toFixed(digits)} ± ${std.toFixed(digits)}`);

// Prefix controls: reflection rate and accuracy for each prefix variant, as two bar panels sharing rows.
const prefixCard = document.querySelector('[data-prefix-chart]');
if (prefixCard) {
  const { rows } = readData(prefixCard);
  const holder = prefixCard.querySelector('.prefix-chart');
  const NAMES = { Original: 'No prefix', 'Len.-matched': 'Length-matched' };
  const ON = ['Reflective', 'Rewritten'];
  fit(holder, (W) => {
    const ROW = 30;
    const TOP = 50;
    const H = TOP + rows.length * ROW + 6;
    const narrow = W < 400;
    const LABEL = narrow ? 104 : 112;
    // Leave room after each bar for its value label, and a gap between the two panels.
    const avail = W - LABEL - 8 - 34 - 40;
    const p1 = LABEL + 8 + avail * 0.52;
    const PANELS = [
      { key: 'reflection_rate', title: narrow ? 'Reflection (%)' : 'Reflection rate (%)', x0: LABEL + 8, x1: p1, domain: [0, 50], ticks: [0, 25, 50] },
      { key: 'accuracy', title: 'Accuracy (%)', x0: p1 + 40, x1: W - 34, domain: [0, 40], ticks: [0, 20, 40] },
    ];
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'duration-svg', role: 'img', 'aria-label': 'The reflective prefix raises the reflection rate from 0.4% to 38.9% and a rewritten one to 34.2%, while length-matched, style-matched and shuffled prefixes give almost no reflection; the shuffled prefix also cuts accuracy to 10.8%.' });
    PANELS.forEach((panel) => {
      const xOf = scale(panel.domain, panel.x0, panel.x1);
      text(panel.title, { x: panel.x0, y: 15, class: 'dc-title' }, svg);
      panel.ticks.forEach((t) => {
        el('line', { x1: xOf(t), x2: xOf(t), y1: TOP - 10, y2: H - 4, class: 'dc-grid' }, svg);
        text(String(t), { x: xOf(t), y: TOP - 16, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
      });
      rows.forEach((row, i) => {
        const y = TOP + i * ROW;
        const on = ON.includes(row.prefix);
        const value = row[panel.key];
        el('rect', { x: panel.x0, y: y + 4, width: Math.max(xOf(value) - panel.x0, 1.5), height: ROW - 12, rx: 2, class: on ? 'pc-bar pc-bar--on' : 'pc-bar' }, svg);
        text(value.toFixed(1), { x: xOf(value) + 5, y: y + ROW / 2 + 4, class: on ? 'dc-label' : 'dc-tick' }, svg);
      });
    });
    rows.forEach((row, i) => {
      const y = TOP + i * ROW + ROW / 2 + 4;
      text(NAMES[row.prefix] || row.prefix, { x: LABEL, y, class: row.prefix === 'Reflective' ? 'dc-label' : 'dc-tick', 'text-anchor': 'end' }, svg);
    });
    holder.replaceChildren(svg);
  });
}

// Main results: Pass@1 against length for every model, one benchmark at a time.
const MARKS = {
  Vanilla: { cls: 'rm-base', shape: 'square', r: 4, name: 'Vanilla' },
  BF: { cls: 'rm-bf', shape: 'diamond', r: 5.5, name: 'Budget forcing' },
  'SR Suppressed': { cls: 'rm-sup', shape: 'circle', r: 4.5, name: 'SR Suppressed' },
  'SR Enhanced': { cls: 'rm-enh', shape: 'circle', r: 5, name: 'SR Enhanced' },
};
const drawMark = (svg, mark, x, y) => {
  if (mark.shape === 'circle') return el('circle', { cx: x, cy: y, r: mark.r, class: `rm-mark ${mark.cls}` }, svg);
  if (mark.shape === 'diamond') return el('path', { d: `M${x} ${y - mark.r}L${x + mark.r} ${y}L${x} ${y + mark.r}L${x - mark.r} ${y}Z`, class: `rm-mark ${mark.cls}` }, svg);
  return el('rect', { x: x - mark.r, y: y - mark.r, width: mark.r * 2, height: mark.r * 2, class: `rm-mark ${mark.cls}` }, svg);
};
const resultsPanel = (wrap, W, model, points, benchmark) => {
  const H = Math.round(Math.min(222, Math.max(176, W * 0.92)));
  const box = { left: 40, right: W - 12, top: 30, bottom: H - 28 };
  const lo = (p, k) => p[k] - (p[`${k}_std`] || 0);
  const hi = (p, k) => p[k] + (p[`${k}_std`] || 0);
  const pad = (a, b, frac, min) => Math.max((b - a) * frac, min);
  const xa = Math.min(...points.map((p) => lo(p, 'length')));
  const xb = Math.max(...points.map((p) => hi(p, 'length')));
  const ya = Math.min(...points.map((p) => lo(p, 'pass1')));
  const yb = Math.max(...points.map((p) => hi(p, 'pass1')));
  const xd = [Math.max(0, xa - pad(xa, xb, 0.1, 150)), xb + pad(xa, xb, 0.1, 150)];
  const yd = [Math.max(0, ya - pad(ya, yb, 0.14, 1)), Math.min(100, yb + pad(ya, yb, 0.14, 1))];
  const xOf = scale(xd, box.left, box.right);
  const yOf = scale(yd, box.bottom, box.top);
  const find = (m) => points.find((p) => p.method === m);
  const van = find('Vanilla');
  const enh = find('SR Enhanced');
  const sup = find('SR Suppressed');
  const verdict = [`SR Enhanced ${enh.pass1 >= van.pass1 ? 'raises' : 'lowers'} Pass@1 from ${van.pass1} to ${enh.pass1}`];
  if (sup) verdict.push(`SR Suppressed cuts length from ${van.length} to ${sup.length} tokens at Pass@1 ${sup.pass1}`);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'duration-svg', role: 'img', 'aria-label': `${model}, ${benchmark}: ${verdict.join('; ')}.` });
  text(model, { x: 0, y: 15, class: 'dc-title' }, svg);
  niceTicks(yd[0], yd[1], 4, ACC_STEPS).forEach((v) => {
    el('line', { x1: box.left, x2: box.right, y1: yOf(v), y2: yOf(v), class: 'dc-grid' }, svg);
    text(String(v), { x: box.left - 5, y: yOf(v) + 5, class: 'dc-tick', 'text-anchor': 'end' }, svg);
  });
  niceTicks(xd[0], xd[1], 3, LEN_STEPS, 2).forEach((v) => text(kTokens(v), { x: xOf(v), y: box.bottom + 19, class: 'dc-tick', 'text-anchor': 'middle' }, svg));
  // Dashed paths from Vanilla to each SR setting show which way steering moves the model.
  [enh, sup].filter(Boolean).forEach((p) => el('line', { x1: xOf(van.length), y1: yOf(van.pass1), x2: xOf(p.length), y2: yOf(p.pass1), class: `rm-path ${MARKS[p.method].cls}` }, svg));
  const hits = [];
  ['Vanilla', 'BF', 'SR Suppressed', 'SR Enhanced'].map(find).filter(Boolean).forEach((p) => {
    const mark = MARKS[p.method];
    const x = xOf(p.length);
    const y = yOf(p.pass1);
    if (p.pass1_std !== undefined) {
      el('path', { d: `M${xOf(p.length - p.length_std)} ${y}H${xOf(p.length + p.length_std)}M${x} ${yOf(p.pass1 - p.pass1_std)}V${yOf(p.pass1 + p.pass1_std)}`, class: `rm-err ${mark.cls}` }, svg);
    }
    drawMark(svg, mark, x, y);
    hits.push({ x, y, html: `<strong>${mark.name}</strong><span>Pass@1 ${pm(p.pass1, p.pass1_std, 1)}</span><span>Length ${pm(p.length, p.length_std, 0)}</span>` });
  });
  const tip = makeTooltip();
  hoverPoints(svg, W, H, hits, tip, 26);
  wrap.replaceChildren(svg, tip);
};
const resultsCard = document.querySelector('[data-results-chart]');
if (resultsCard) {
  const { rows } = readData(resultsCard);
  const state = { benchmark: 'MATH-500' };
  // One panel per model, kept across benchmark switches; each panel draws at its own width.
  const redraws = [...resultsCard.querySelectorAll('[data-group]')].flatMap((grid) => {
    const group = rows.filter((r) => r.group === grid.dataset.group);
    const models = [...new Set(group.map((r) => r.model))];
    grid.querySelector('.duration-chart__fallback')?.remove();
    const wraps = models.map(() => {
      const wrap = document.createElement('div');
      wrap.className = 'models-panel';
      return wrap;
    });
    grid.prepend(...wraps);
    return models.map((model, i) => fit(wraps[i], (W) => resultsPanel(wraps[i], W, model, group.filter((r) => r.model === model && r.benchmark === state.benchmark), state.benchmark)));
  });
  resultsCard.querySelectorAll('[data-benchmark]').forEach((b) => b.addEventListener('click', () => {
    state.benchmark = b.dataset.benchmark;
    resultsCard.querySelectorAll('[data-benchmark]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    redraws.forEach((redraw) => redraw());
  }));
}

// Control directions: Pass@1 and length with ± std for each direction, one panel per model.
const controlsCard = document.querySelector('[data-controls-chart]');
if (controlsCard) {
  const { rows } = readData(controlsCard);
  const NAMES = { None: 'No steering', Random: 'Random', Verbosity: 'Verbosity', Correctness: 'Correctness', SR: 'Self-reflection' };
  const holders = controlsCard.querySelectorAll('.controls-chart');
  [...new Set(rows.map((r) => r.model))].forEach((model, k) => fit(holders[k], (W) => {
    const data = rows.filter((r) => r.model === model);
    const ROW = 32;
    const TOP = 54;
    const H = TOP + data.length * ROW + 4;
    const LABEL = W < 400 ? 100 : 110;
    // Narrow panels get fewer ticks so the tick labels do not collide.
    const count = W < 400 ? 3 : 4;
    const span = (key, zero) => {
      const a = Math.min(...data.map((r) => r[key] - r[`${key}_std`]));
      const b = Math.max(...data.map((r) => r[key] + r[`${key}_std`]));
      const ticks = niceTicks(zero ? 0 : a, b, count, key === 'pass1' ? ACC_STEPS : LEN_STEPS);
      const step = ticks[1] - ticks[0];
      return [zero ? 0 : Math.floor(a / step) * step, Math.ceil(b / step) * step];
    };
    // 40 px between the two panels, so the last tick of one and the first of the other stay apart.
    const half = (W - LABEL - 14 - 12 - 40) / 2;
    const PANELS = [
      { key: 'pass1', title: 'Pass@1 (%)', x0: LABEL + 14, x1: LABEL + 14 + half, domain: span('pass1', false), fmt: String },
      { key: 'length', title: 'Length (tokens)', x0: W - 12 - half, x1: W - 12, domain: span('length', true), fmt: kTokens },
    ];
    const none = data.find((r) => r.direction === 'None');
    const sr = data.find((r) => r.direction === 'SR');
    const svg = el('svg', { viewBox: `0 0 ${W} ${H + 22}`, class: 'duration-svg', role: 'img', 'aria-label': `${model}: self-reflection steering gives the highest Pass@1, ${sr.pass1} against ${none.pass1} without steering; random directions lower Pass@1 and the verbosity direction lengthens responses without raising it.` });
    text(model, { x: 0, y: 15, class: 'dc-title' }, svg);
    const hits = [];
    PANELS.forEach((panel) => {
      const xOf = scale(panel.domain, panel.x0, panel.x1);
      // Centered over its panel, so "Length (tokens)" stays inside a narrow phone chart.
      text(panel.title, { x: (panel.x0 + panel.x1) / 2, y: 36, class: 'dc-axis', 'text-anchor': 'middle' }, svg);
      niceTicks(panel.domain[0], panel.domain[1], count, panel.key === 'pass1' ? ACC_STEPS : LEN_STEPS).forEach((t) => {
        el('line', { x1: xOf(t), x2: xOf(t), y1: TOP - 6, y2: H - 4, class: 'dc-grid' }, svg);
        text(panel.fmt(t), { x: xOf(t), y: H + 15, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
      });
      el('line', { x1: xOf(none[panel.key]), x2: xOf(none[panel.key]), y1: TOP - 6, y2: H - 4, class: 'dc-ref dc-ref--base' }, svg);
      data.forEach((r, i) => {
        const y = TOP + i * ROW + ROW / 2;
        const cls = r.direction === 'SR' ? 'rm-enh' : 'rm-base';
        const std = r[`${panel.key}_std`];
        el('line', { x1: xOf(r[panel.key] - std), x2: xOf(r[panel.key] + std), y1: y, y2: y, class: `cc-err ${cls}` }, svg);
        el('circle', { cx: xOf(r[panel.key]), cy: y, r: r.direction === 'SR' ? 5 : 4, class: `rm-mark ${cls}${r.direction === 'None' ? ' cc-none' : ''}` }, svg);
        hits.push({ x: xOf(r[panel.key]), y, html: `<strong>${NAMES[r.direction]}</strong><span>Pass@1 ${pm(r.pass1, r.pass1_std, 1)}</span><span>Length ${pm(r.length, r.length_std, 0)}</span>` });
      });
    });
    data.forEach((r, i) => text(NAMES[r.direction], { x: LABEL, y: TOP + i * ROW + ROW / 2 + 5, class: r.direction === 'SR' ? 'dc-label' : 'dc-tick', 'text-anchor': 'end' }, svg));
    const tip = makeTooltip();
    hoverPoints(svg, W, H + 22, hits, tip, 24);
    holders[k].replaceChildren(svg, tip);
  }));
}

// Carousels: buttons, arrow keys, and horizontal swipes; slides share one grid cell so height stays put.
document.querySelectorAll('[data-carousel]').forEach((card) => {
  const slides = [...card.querySelectorAll('.carousel-slide')];
  const index = card.querySelector('[data-carousel-index]');
  card.querySelector('[data-carousel-total]').textContent = String(slides.length);
  let current = 0;
  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((slide, k) => {
      slide.hidden = false;
      slide.toggleAttribute('data-inactive', k !== current);
      slide.setAttribute('aria-hidden', String(k !== current));
    });
    index.textContent = String(current + 1);
  };
  card.querySelectorAll('[data-carousel-step]').forEach((b) => b.addEventListener('click', () => show(current + Number(b.dataset.carouselStep))));
  card.tabIndex = 0;
  card.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  let startX = null;
  const area = card.querySelector('.carousel-slides');
  area.style.touchAction = 'pan-y';
  area.addEventListener('pointerdown', (event) => { if (event.pointerType !== 'mouse') startX = event.clientX; });
  area.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
  });
  show(0);
});
