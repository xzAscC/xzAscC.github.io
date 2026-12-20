// Inline SVG charts for the AbsTopK page; each reads the JSON printed beside it.
// Helpers follow assets/js/prefix-overview.js. Every chart is drawn at its holder's pixel width,
// so viewBox units equal pixels and text keeps its size on phones; it is redrawn when the width changes.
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
// Place the tooltip beside an x position given in viewBox units: right of it if it fits, else left,
// and always inside the viewport, so narrow phone panels never push it off screen.
const placeTooltip = (tip, svg, width, x, html) => {
  tip.innerHTML = html;
  tip.hidden = false;
  const box = svg.getBoundingClientRect();
  const parent = tip.offsetParent.getBoundingClientRect();
  const px = box.left - parent.left + (x / width) * box.width;
  const w = tip.offsetWidth;
  const maxLeft = window.innerWidth - 8 - parent.left - w;
  let left = px + 12;
  if (left > maxLeft) left = px - 12 - w;
  left = Math.max(8 - parent.left, Math.min(left, maxLeft));
  tip.style.left = `${left}px`;
  // If clamping pushed it over the point, lift it above the point instead.
  tip.classList.toggle('dc-tooltip--above', left < px + 6 && left + w > px - 6);
};
// Pointer position in viewBox units.
const pointer = (event, svg, width, height) => {
  const box = svg.getBoundingClientRect();
  return [((event.clientX - box.left) / box.width) * width, ((event.clientY - box.top) / box.height) * height];
};
const linear = (domain, range) => (v) => range[0] + ((v - domain[0]) / (domain[1] - domain[0])) * (range[1] - range[0]);
const fmt1 = (v) => Number(v).toFixed(1);
const fmt2 = (v) => Number(v).toFixed(2);
// Draw now, and again whenever the watched element changes width by a few pixels.
const drawAtWidth = (watched, draw) => {
  draw();
  let last = watched.clientWidth;
  if (!('ResizeObserver' in window)) return;
  new ResizeObserver(() => {
    if (Math.abs(watched.clientWidth - last) < 4) return;
    last = watched.clientWidth;
    draw();
  }).observe(watched);
};

// SAEBench: one horizontal bar group per task for the selected model and layer.
const saeCard = document.querySelector('[data-saebench-chart]');
if (saeCard) {
  const data = readData(saeCard);
  const holder = saeCard.querySelector('.saebench-chart');
  const MODELS = [['Qwen3-4B', 'Qwen3 4B'], ['Gemma2-2B', 'Gemma 2 2B'], ['GPT2-small', 'GPT-2 Small'], ['Pythia-70M', 'Pythia 70M']];
  const METHODS = [['TopK', 'topk'], ['AbsTopK', 'abstopk'], ['JumpReLU', 'jumprelu']];
  const layersOf = (model) => [...new Set(data.rows.filter((r) => r.setting.startsWith(`${model} `)).map((r) => r.setting.split(' ')[1]))];
  const state = { model: MODELS[0][0], layer: layersOf(MODELS[0][0])[0] };
  const modelGroup = saeCard.querySelector('[data-model-group]');
  const layerGroup = saeCard.querySelector('[data-layer-group]');
  const button = (label, pressed, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('aria-pressed', String(pressed));
    b.addEventListener('click', onClick);
    return b;
  };

  const draw = () => {
    modelGroup.replaceChildren(...MODELS.map(([key, name]) => button(name, key === state.model, () => {
      state.model = key;
      if (!layersOf(key).includes(state.layer)) state.layer = layersOf(key)[0];
      draw();
    })));
    layerGroup.replaceChildren(...layersOf(state.model).map((layer) => button(`Layer ${layer.slice(1)}`, layer === state.layer, () => { state.layer = layer; draw(); })));

    const setting = `${state.model} ${state.layer}`;
    const scores = Object.fromEntries(data.rows.filter((r) => r.setting === setting).map((r) => [r.method, r.scores]));
    const W = Math.max(300, Math.round(holder.clientWidth || 1000));
    const narrow = W < 560;
    const BAR = 13;
    const GAP = 3;
    const GROUP = METHODS.length * BAR + (METHODS.length - 1) * GAP;
    const ROW = GROUP + (narrow ? 16 : 20);
    const box = { left: narrow ? 98 : 128, right: W - 44, top: 6 };
    box.bottom = box.top + data.tasks.length * ROW - (ROW - GROUP);
    const H = box.bottom + 44;
    const xOf = linear([0, 1], [box.left, box.right]);
    const best = data.tasks.filter((_, i) => scores.AbsTopK[i] >= Math.max(scores.TopK[i], scores.JumpReLU[i])).length;
    const modelName = MODELS.find(([key]) => key === state.model)[1];
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': `${modelName}, layer ${state.layer.slice(1)}: AbsTopK scores at least as high as TopK and JumpReLU on ${best} of ${data.tasks.length} SAEBench tasks.` });
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => {
      el('line', { x1: xOf(t), x2: xOf(t), y1: box.top - 4, y2: box.bottom + 4, class: 'dc-grid' }, svg);
      text(t === 0 ? '0' : t === 1 ? '1' : String(t).replace(/^0/, ''), { x: xOf(t), y: box.bottom + 20, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
    });
    text('Score (higher is better)', { x: (box.left + box.right) / 2, y: box.bottom + 39, class: 'dc-axis', 'text-anchor': 'middle' }, svg);
    data.tasks.forEach((task, i) => {
      const y0 = box.top + i * ROW;
      const words = narrow && task.includes(' ') ? task.split(' ') : [task];
      words.forEach((word, k) => text(word, { x: box.left - 10, y: y0 + GROUP / 2 + 5 + (k - (words.length - 1) / 2) * 17, class: 'dc-label', 'text-anchor': 'end' }, svg));
      METHODS.forEach(([key, cls], j) => {
        const v = scores[key][i];
        const y = y0 + j * (BAR + GAP);
        el('rect', { x: box.left, y, width: Math.max(0, xOf(v) - box.left), height: BAR, rx: 2, class: `bar--${cls}` }, svg);
        text(fmt2(v), { x: xOf(v) + 5, y: y + BAR - 1.5, class: key === 'AbsTopK' ? 'dc-value dc-value--ours' : 'dc-value' }, svg);
      });
    });
    holder.replaceChildren(svg);
  };
  drawAtWidth(holder, draw);
}

// Steering vs. utility: one scatter panel per model and layer, HarmBench against MMLU.
// The legend sits in the grid's first cell, so seven panels and the legend fill the grid.
const steeringCard = document.querySelector('[data-steering-chart]');
if (steeringCard) {
  const data = readData(steeringCard);
  const grid = steeringCard.querySelector('.steering-grid');
  const key = grid.querySelector('.steering-key');
  const NAMES = { 'Gemma2 2B': 'Gemma 2 2B', 'Gemma3 12B': 'Gemma 3 12B', 'Llama3.1 8B': 'Llama 3.1 8B' };
  const MARKS = {
    'ReLU SAE': 'mk mk--relu',
    'JumpReLU SAE': 'mk mk--jumprelu',
    'TopK SAE': 'mk mk--topk',
    DiM: 'mk mk--dim',
    'AbsTopK SAE': 'mk mk--abstopk',
  };
  // AbsTopK last, so its marker sits on top where points overlap.
  const ORDER = ['ReLU SAE', 'JumpReLU SAE', 'TopK SAE', 'DiM', 'AbsTopK SAE'];
  // The finest round step that gives at most `most` ticks inside [lo, hi].
  const niceTicks = (lo, hi, most) => {
    for (const step of [0.2, 0.5, 1, 2, 5, 10, 20, 50]) {
      const ticks = [];
      for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) ticks.push(v);
      if (ticks.length <= most) return ticks.map((v) => (step < 1 ? fmt1(v) : String(Math.round(v))));
    }
    return [];
  };
  const pad = (values) => {
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const span = Math.max(hi - lo, 1);
    return [lo - span * 0.18, hi + span * 0.18];
  };

  const drawPanel = (wrap, s, W) => {
    const narrow = W < 200;
    const H = Math.round(Math.max(190, Math.min(236, W)));
    const box = { left: 40, right: W - 8, top: 46, bottom: H - 40 };
    const pts = ORDER.map((m) => ({ method: m, x: s.mmlu[m], y: s.harmbench[m] }));
    const xd = pad(pts.map((p) => p.x));
    const yd = pad(pts.map((p) => p.y));
    const xOf = linear(xd, [box.left, box.right]);
    const yOf = linear(yd, [box.bottom, box.top]);
    const model = NAMES[s.model] || s.model;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': `${model}, layer ${s.layer}: AbsTopK reaches ${fmt1(s.harmbench['AbsTopK SAE'])} on HarmBench and ${fmt1(s.mmlu['AbsTopK SAE'])} on MMLU; DiM reaches ${fmt1(s.harmbench.DiM)} and ${fmt1(s.mmlu.DiM)}.` });
    text(`${model} · ${narrow ? 'L' : 'layer '}${s.layer}`, { x: 0, y: 15, class: 'dc-title' }, svg);
    text('HarmBench ↑', { x: 0, y: 34, class: 'dc-axis' }, svg);
    niceTicks(yd[0], yd[1], narrow ? 3 : 4).forEach((label) => {
      const y = yOf(Number(label));
      el('line', { x1: box.left, x2: box.right, y1: y, y2: y, class: 'dc-grid' }, svg);
      text(label, { x: box.left - 5, y: y + 5, class: 'dc-tick', 'text-anchor': 'end' }, svg);
    });
    el('line', { x1: box.left, x2: box.right, y1: box.bottom, y2: box.bottom, class: 'dc-grid' }, svg);
    // About one tick label per 44 px, so labels such as "75.5" never touch.
    niceTicks(xd[0], xd[1], Math.max(2, Math.floor((box.right - box.left) / 44))).forEach((label) => {
      const x = xOf(Number(label));
      // Skip a label that would run past the panel's right edge (about 4 px per character either side).
      if (x + label.length * 4 > W) return;
      text(label, { x, y: box.bottom + 18, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
    });
    text('MMLU →', { x: box.right, y: box.bottom + 36, class: 'dc-axis', 'text-anchor': 'end' }, svg);
    const hits = pts.map((p) => {
      const x = xOf(p.x);
      const y = yOf(p.y);
      if (p.method === 'DiM') el('path', { d: `M${x} ${y - 6.5}L${x + 6.5} ${y}L${x} ${y + 6.5}L${x - 6.5} ${y}Z`, class: MARKS[p.method] }, svg);
      else el('circle', { cx: x, cy: y, r: p.method === 'AbsTopK SAE' ? 6 : 5, class: MARKS[p.method] }, svg);
      return { x, y, html: `<strong>${p.method}</strong><span>HarmBench ${fmt1(p.y)} (unsteered ${fmt1(s.harmbench.original)})</span><span>MMLU ${fmt1(p.x)} (unsteered ${fmt1(s.mmlu.original)})</span>` };
    });
    const ring = el('circle', { r: 9, class: 'sc-ring', visibility: 'hidden' }, svg);
    const hit = el('rect', { x: 0, y: 0, width: W, height: box.bottom + 6, class: 'dc-hit' }, svg);
    const tip = makeTooltip();
    const hide = () => {
      ring.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    };
    const show = (event) => {
      const [x, y] = pointer(event, svg, W, H);
      const near = hits.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b));
      if (Math.hypot(near.x - x, near.y - y) > 24) return hide();
      ring.setAttribute('cx', near.x);
      ring.setAttribute('cy', near.y);
      ring.setAttribute('visibility', 'visible');
      placeTooltip(tip, svg, W, near.x, near.html);
      tip.style.top = `${(near.y / H) * 100}%`;
    };
    hit.addEventListener('pointermove', show);
    hit.addEventListener('pointerdown', show);
    hit.addEventListener('pointerleave', hide);
    wrap.replaceChildren(svg, tip);
  };

  const wraps = data.settings.map(() => {
    const wrap = document.createElement('div');
    wrap.className = 'steering-panel';
    return wrap;
  });
  grid.replaceChildren(key, ...wraps);
  drawAtWidth(grid, () => {
    const W = Math.round(wraps[0].clientWidth) || 220;
    wraps.forEach((wrap, i) => drawPanel(wrap, data.settings[i], W));
  });
}

// Feature polarity: one stacked bar per layer and SAE, split by the LLM judge's category.
const polarityCard = document.querySelector('[data-polarity-chart]');
if (polarityCard) {
  const { categories } = readData(polarityCard);
  const holder = polarityCard.querySelector('.polarity-chart');
  const get = (name, layer, method) => categories.find((c) => c.category === name)[layer][method];
  const BAR = 24;
  const rows = [];
  let y = 6;
  [['layer12', 'Layer 12'], ['layer16', 'Layer 16']].forEach(([layer, label]) => {
    rows.push({ header: label, y: y + 14 });
    y += 24;
    ['AbsTopK', 'TopK'].forEach((method) => {
      y += 18;
      rows.push({
        method, label, y,
        double: get('Double-sided meaning (all)', layer, method),
        opposite: get('Opposite meaning', layer, method),
        single: get('Single-sided meaning', layer, method),
        none: get('No clear meaning', layer, method),
      });
      y += BAR + 8;
    });
    y += 6;
  });
  const axisY = y;
  const H = axisY + 42;

  const draw = () => {
    const W = Math.max(280, Math.round(holder.clientWidth || 440));
    // Room on the right for the centered "100%" tick label.
    const box = { left: 76, right: W - 22 };
    const xOf = linear([0, 100], [box.left, box.right]);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': 'At layers 12 and 16, 29.7 and 31.2 percent of AbsTopK features are double-sided, most of them with opposite meanings, against 5.3 and 4.1 percent for TopK; the share with no clear meaning is comparable.' });
    [0, 25, 50, 75, 100].forEach((t) => {
      el('line', { x1: xOf(t), x2: xOf(t), y1: 0, y2: axisY, class: 'dc-grid' }, svg);
      text(`${t}%`, { x: xOf(t), y: axisY + 19, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
    });
    text('Share of features', { x: (box.left + box.right) / 2, y: axisY + 37, class: 'dc-axis', 'text-anchor': 'middle' }, svg);
    const tip = makeTooltip();
    rows.forEach((r) => {
      if (r.header) {
        text(r.header, { x: 0, y: r.y, class: 'dc-title' }, svg);
        return;
      }
      text(r.method, { x: box.left - 8, y: r.y + BAR / 2 + 5, class: r.method === 'AbsTopK' ? 'dc-label dc-value--ours' : 'dc-label', 'text-anchor': 'end' }, svg);
      // Opposite meaning is a subset of double-sided: draw it first, then the rest of the double-sided share.
      const segs = [
        { key: 'opposite', value: r.opposite, label: fmt1(r.opposite), tone: 'light' },
        { key: 'double', value: r.double - r.opposite, label: '', tone: 'dark' },
        { key: 'single', value: r.single, label: fmt1(r.single), tone: 'dark' },
        { key: 'none', value: r.none, label: fmt1(r.none), tone: 'dark' },
      ];
      let start = 0;
      segs.forEach((s) => {
        const x0 = xOf(start);
        const x1 = xOf(start + s.value);
        el('rect', { x: x0, y: r.y, width: Math.max(0, x1 - x0), height: BAR, class: `seg--${s.key}` }, svg);
        if (s.label && x1 - x0 > 28) text(s.label, { x: (x0 + x1) / 2, y: r.y + BAR / 2 + 4.5, class: `seg-label seg-label--${s.tone}`, 'text-anchor': 'middle' }, svg);
        start += s.value;
      });
      // Bracket over the whole double-sided share, labeled with its total.
      const bx1 = xOf(r.double);
      el('path', { d: `M${box.left} ${r.y - 3}V${r.y - 7}H${bx1}V${r.y - 3}`, class: 'dc-bracket' }, svg);
      text(`${fmt1(r.double)} double-sided`, { x: bx1 + 4, y: r.y - 4, class: 'dc-note' }, svg);
      const hit = el('rect', { x: box.left, y: r.y - 10, width: box.right - box.left, height: BAR + 12, class: 'dc-hit' }, svg);
      const html = `<strong>${r.label} · ${r.method}</strong><span>Double-sided ${fmt1(r.double)}</span><span>· opposite meaning ${fmt1(r.opposite)}</span><span>Single-sided ${fmt1(r.single)}</span><span>No clear meaning ${fmt1(r.none)}</span>`;
      const show = (event) => {
        const [x] = pointer(event, svg, W, H);
        placeTooltip(tip, svg, W, x, html);
        tip.style.top = `${((r.y + BAR / 2) / H) * 100}%`;
      };
      hit.addEventListener('pointermove', show);
      hit.addEventListener('pointerdown', show);
      hit.addEventListener('pointerleave', () => { tip.hidden = true; });
    });
    holder.replaceChildren(svg, tip);
  };
  drawAtWidth(holder, draw);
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
