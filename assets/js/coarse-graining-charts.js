// Inline SVG charts for the Subgraph Coarse-Graining page; each reads the JSON printed beside it.
// Helpers follow assets/js/prefix-overview.js. Every chart is drawn at its container's width and
// redrawn when that width changes, so labels keep their size from desktop to phone.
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
const tip = (content, parent) => { el('title', {}, parent).textContent = content; };
const readData = (scope) => JSON.parse(scope.querySelector('script[type="application/json"]').textContent);
const fmt = (value, digits = 2) => value.toFixed(digits);
const isOurs = (method) => method.startsWith('SGCG');
const share = (row) => (100 * row.with) / row.without;
const svgFor = (W, H, label) => el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cg-svg', role: 'img', 'aria-label': label });

// Draw into a holder at its current width, and again whenever that width changes.
const mount = (holder, draw) => {
  let last = 0;
  const render = () => {
    const width = Math.round(holder.clientWidth);
    if (!width || Math.abs(width - last) < 2) return;
    last = width;
    holder.replaceChildren(...[].concat(draw(width)));
  };
  render();
  if ('ResizeObserver' in window) new ResizeObserver(render).observe(holder);
};

// Rows grouped by dataset: a header line per dataset, then one line per backbone.
const groupRows = (rows, top, { row = 19, head = 20, gap = 8 } = {}) => {
  const items = [];
  let y = top;
  let current = null;
  rows.forEach((r) => {
    if (r.dataset !== current) {
      if (current !== null) y += gap;
      current = r.dataset;
      items.push({ header: r.dataset, y: y + 13 });
      y += head;
    }
    items.push({ row: r, y: y + row / 2 });
    y += row;
  });
  return { items, bottom: y };
};

// Overview: average AUC without and with coarse graining, for each backbone and attributed dataset.
const attributedCard = document.querySelector('[data-attributed-chart]');
if (attributedCard) {
  const data = readData(attributedCard);
  const gains = data.rows.map((r) => r.with - r.without);
  const label = `With coarse graining, average AUC is higher for VGAE, ARGVA, and GIC on Cora, CiteSeer, PubMed, and Texas: all 12 pairs improve, by ${fmt(Math.min(...gains))} to ${fmt(Math.max(...gains))} points.`;
  mount(attributedCard.querySelector('.cg-chart'), (W) => {
    const box = { left: 64, right: W - 54 };
    const domain = [66, 100];
    const xOf = (v) => box.left + ((v - domain[0]) / (domain[1] - domain[0])) * (box.right - box.left);
    const { items, bottom } = groupRows(data.rows, 18);
    const svg = svgFor(W, bottom + 36, label);
    [70, 80, 90, 100].forEach((t) => {
      el('line', { x1: xOf(t), x2: xOf(t), y1: 18, y2: bottom, class: 'dc-grid' }, svg);
      text(String(t), { x: xOf(t), y: bottom + 16, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
    });
    text('Average AUC (%)', { x: (box.left + box.right) / 2, y: bottom + 32, class: 'dc-axis', 'text-anchor': 'middle' }, svg);
    text('Gain', { x: W, y: 11, class: 'dc-note', 'text-anchor': 'end' }, svg);
    items.forEach((item) => {
      if (item.header) {
        text(item.header, { x: 0, y: item.y, class: 'dc-group' }, svg);
        return;
      }
      const { row, y } = item;
      const g = el('g', {}, svg);
      tip(`${row.dataset} · ${row.backbone}: ${fmt(row.without)} ± ${fmt(row.without_std)} without, ${fmt(row.with)} ± ${fmt(row.with_std)} with coarse graining`, g);
      text(row.backbone, { x: 12, y: y + 4, class: 'dc-label' }, g);
      el('line', { x1: xOf(row.without), x2: xOf(row.with), y1: y, y2: y, class: 'dc-link' }, g);
      el('circle', { cx: xOf(row.without), cy: y, r: 4.5, class: 'dc-without' }, g);
      el('circle', { cx: xOf(row.with), cy: y, r: 5, class: 'dc-with' }, g);
      text(`+${fmt(row.with - row.without)}`, { x: W, y: y + 4, class: 'dc-value dc-value--ours', 'text-anchor': 'end' }, g);
    });
    return svg;
  });
}

// Average overlapping severeness per dataset, as columns on a 0–0.5 scale.
const overlapCard = document.querySelector('[data-overlap-chart]');
if (overlapCard) {
  const data = readData(overlapCard);
  const label = `On average, high-degree nodes make up ${data.rows.map((r) => `${r.overlap} of a ${r.dataset} subgraph`).join(', ')}.`;
  mount(overlapCard.querySelector('.cg-chart'), (W) => {
    const H = 204;
    const box = { left: 34, right: W, top: 22, bottom: H - 26 };
    const yOf = (v) => box.bottom - (v / 0.5) * (box.bottom - box.top);
    const svg = svgFor(W, H, label);
    [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach((t) => {
      el('line', { x1: box.left, x2: box.right, y1: yOf(t), y2: yOf(t), class: 'dc-grid' }, svg);
      text(t === 0 ? '0' : t.toFixed(1), { x: box.left - 8, y: yOf(t) + 4, class: 'dc-tick', 'text-anchor': 'end' }, svg);
    });
    const slot = (box.right - box.left) / data.rows.length;
    const colW = Math.min(76, slot * 0.5);
    data.rows.forEach((row, i) => {
      const cx = box.left + slot * (i + 0.5);
      const g = el('g', {}, svg);
      tip(`${row.dataset}: average overlapping severeness ${fmt(row.overlap, 3)}`, g);
      el('rect', { x: cx - colW / 2, y: yOf(row.overlap), width: colW, height: box.bottom - yOf(row.overlap), rx: 3, class: 'dc-bar' }, g);
      text(fmt(row.overlap, 3), { x: cx, y: yOf(row.overlap) - 7, class: 'dc-value', 'text-anchor': 'middle' }, g);
      text(row.dataset, { x: cx, y: box.bottom + 19, class: 'dc-group', 'text-anchor': 'middle' }, g);
    });
    return svg;
  });
}

// Small multiples: one dot plot per dataset, methods as rows, ± one standard deviation as whiskers.
const niceTicks = (lo, hi) => {
  const span = hi - lo;
  const step = [1, 2, 5, 10, 20, 25].find((s) => span / s <= 4) || 50;
  const ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(t);
  return ticks;
};
document.querySelectorAll('[data-panels-chart]').forEach((card) => {
  const data = readData(card);
  const holder = card.querySelector('.cg-panels');
  mount(holder, (width) => {
    // One SVG per grid cell, as wide as the cell the media queries give it.
    const style = getComputedStyle(holder);
    const cols = style.gridTemplateColumns.split(' ').length;
    const gap = parseFloat(style.columnGap) || 0;
    const W = Math.floor((width - gap * (cols - 1)) / cols);
    const STEP = 22;
    const box = { left: 76, right: W - 50, top: 26 };
    const bottom = box.top + data.panels[0].rows.length * STEP;
    const H = bottom + 22;
    return data.panels.map((panel) => {
      const lo = Math.min(...panel.rows.map((r) => r.mean - r.std));
      const hi = Math.max(...panel.rows.map((r) => r.mean + r.std));
      const pad = (hi - lo) * 0.06;
      const domain = [Math.max(0, lo - pad), Math.min(100, hi + pad)];
      const xOf = (v) => box.left + ((v - domain[0]) / (domain[1] - domain[0])) * (box.right - box.left);
      const best = panel.rows.reduce((a, b) => (b.mean > a.mean ? b : a));
      const metric = panel.metric || data.metric;
      const svg = svgFor(W, H, `${panel.dataset}, ${metric}: ${best.method} is highest at ${fmt(best.mean)}.`);
      text(panel.dataset, { x: 0, y: 12, class: 'dc-title' }, svg);
      if (panel.metric) text(panel.metric, { x: W, y: 12, class: 'dc-note', 'text-anchor': 'end' }, svg);
      niceTicks(domain[0], domain[1]).forEach((t) => {
        el('line', { x1: xOf(t), x2: xOf(t), y1: box.top - 4, y2: bottom, class: 'dc-grid' }, svg);
        text(String(t), { x: xOf(t), y: bottom + 16, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
      });
      panel.rows.forEach((r, i) => {
        const y = box.top + i * STEP + STEP / 2;
        const ours = isOurs(r.method);
        const g = el('g', {}, svg);
        tip(`${panel.dataset} · ${r.method}: ${fmt(r.mean)} ± ${fmt(r.std)}`, g);
        if (ours) el('rect', { x: 0, y: y - STEP / 2 + 1, width: W, height: STEP - 2, rx: 4, class: 'dc-band' }, g);
        text(r.method, { x: 4, y: y + 4, class: ours ? 'dc-label dc-label--ours' : 'dc-label' }, g);
        if (r.std > 0) el('line', { x1: xOf(Math.max(domain[0], r.mean - r.std)), x2: xOf(Math.min(domain[1], r.mean + r.std)), y1: y, y2: y, class: ours ? 'dc-std dc-std--ours' : 'dc-std' }, g);
        el('circle', { cx: xOf(r.mean), cy: y, r: ours ? 5 : 4.5, class: ours ? 'dc-with' : 'dc-without' }, g);
        text(fmt(r.mean), { x: W - 4, y: y + 4, class: ours ? 'dc-value dc-value--ours' : 'dc-value', 'text-anchor': 'end' }, g);
      });
      return svg;
    });
  });
});

// Subgraph size: original and coarse-grained columns per dataset, whiskers at ± one standard deviation.
const sizeCard = document.querySelector('[data-size-chart]');
if (sizeCard) {
  const data = readData(sizeCard);
  const label = `Coarse graining shrinks the average subgraph to about half: ${data.rows.map((r) => `${r.dataset} from ${r.without} to ${r.with}`).join(', ')}.`;
  mount(sizeCard.querySelector('.cg-chart'), (W) => {
    const H = 354;
    const box = { left: 30, right: W, top: 14, bottom: H - 44 };
    const yOf = (v) => box.bottom - (v / 18) * (box.bottom - box.top);
    const svg = svgFor(W, H, label);
    [0, 3, 6, 9, 12, 15, 18].forEach((t) => {
      el('line', { x1: box.left, x2: box.right, y1: yOf(t), y2: yOf(t), class: 'dc-grid' }, svg);
      text(String(t), { x: box.left - 8, y: yOf(t) + 4, class: 'dc-tick', 'text-anchor': 'end' }, svg);
    });
    text('Average subgraph size', { x: (box.left + box.right) / 2, y: H - 4, class: 'dc-axis', 'text-anchor': 'middle' }, svg);
    const slot = (box.right - box.left) / data.rows.length;
    const colW = Math.min(44, slot * 0.3);
    data.rows.forEach((row, i) => {
      const cx = box.left + slot * (i + 0.5);
      const g = el('g', {}, svg);
      tip(`${row.dataset}: ${fmt(row.without)} ± ${fmt(row.without_std)} original, ${fmt(row.with)} ± ${fmt(row.with_std)} coarse-grained`, g);
      [[row.without, row.without_std, cx - colW / 2 - 3, 'dc-bar dc-bar--base', 'dc-value'],
       [row.with, row.with_std, cx + colW / 2 + 3, 'dc-bar', 'dc-value dc-value--ours']].forEach(([mean, std, x, bar, value]) => {
        el('rect', { x: x - colW / 2, y: yOf(mean), width: colW, height: box.bottom - yOf(mean), rx: 3, class: bar }, g);
        el('path', { d: `M${x} ${yOf(mean - std)}V${yOf(mean + std)}M${x - 5} ${yOf(mean + std)}H${x + 5}M${x - 5} ${yOf(mean - std)}H${x + 5}`, class: 'dc-whisker' }, g);
        text(fmt(mean), { x, y: yOf(mean + std) - 6, class: value, 'text-anchor': 'middle' }, g);
      });
      text(row.dataset, { x: cx, y: box.bottom + 19, class: 'dc-group', 'text-anchor': 'middle' }, g);
    });
    return svg;
  });
}

// Training time per epoch with coarse graining, as a share of the time without it.
const timeCard = document.querySelector('[data-time-chart]');
if (timeCard) {
  const data = readData(timeCard);
  const shares = data.rows.map(share);
  const label = `With coarse graining, an epoch takes ${Math.round(Math.min(...shares))}% to ${Math.round(Math.max(...shares))}% of the time without it, for every backbone and dataset.`;
  mount(timeCard.querySelector('.cg-chart'), (W) => {
    const box = { left: 64, right: W - 46 };
    const xOf = (v) => box.left + (v / 100) * (box.right - box.left);
    const { items, bottom } = groupRows(data.rows, 6);
    const svg = svgFor(W, bottom + 36, label);
    [0, 25, 50, 75, 100].forEach((t) => {
      el('line', { x1: xOf(t), x2: xOf(t), y1: 6, y2: bottom, class: t === 100 ? 'dc-ref' : 'dc-grid' }, svg);
      text(`${t}%`, { x: xOf(t), y: bottom + 16, class: 'dc-tick', 'text-anchor': 'middle' }, svg);
    });
    text('Time per epoch, relative to without coarse graining', { x: (box.left + box.right) / 2, y: bottom + 32, class: 'dc-axis', 'text-anchor': 'middle' }, svg);
    items.forEach((item) => {
      if (item.header) {
        text(item.header, { x: 0, y: item.y, class: 'dc-group' }, svg);
        return;
      }
      const { row, y } = item;
      const g = el('g', {}, svg);
      tip(`${row.dataset} · ${row.backbone}: ${row.with} with, ${row.without} without coarse graining (${Math.round(share(row))}%)`, g);
      text(row.backbone, { x: 12, y: y + 4, class: 'dc-label' }, g);
      el('rect', { x: xOf(0), y: y - 6, width: xOf(share(row)) - xOf(0), height: 12, rx: 2, class: 'dc-bar' }, g);
      text(`${Math.round(share(row))}%`, { x: W, y: y + 4, class: 'dc-value dc-value--ours', 'text-anchor': 'end' }, g);
    });
    return svg;
  });
}
