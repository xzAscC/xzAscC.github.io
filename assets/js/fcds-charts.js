// Inline SVG charts for the FCDS page; each reads the JSON printed beside it.
// Charts are drawn at the holder's pixel width and redrawn when it changes, so text keeps its size on phones.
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
const fmt = (v) => v.toFixed(2);

// Draw into the holder now and again whenever its width changes; the returned function forces a redraw.
const responsive = (holder, draw) => {
  let width = 0;
  const render = (force) => {
    const w = Math.round(holder.clientWidth);
    if (!w || (w === width && force !== true)) return;
    width = w;
    holder.replaceChildren(draw(w));
  };
  render();
  if ('ResizeObserver' in window) new ResizeObserver(() => render()).observe(holder);
  return () => render(true);
};

// Ticks at the finest round step whose labels keep about 28px apart (8px per character at 14px);
// if that leaves a single tick, the finest step whose labels still keep 8px apart.
const ticksFor = (lo, hi, plotWidth) => {
  const STEPS = [0.5, 1, 2, 5, 10, 20];
  const make = (step) => {
    const ticks = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
    return ticks;
  };
  const fits = (gap) => (step) => (hi - lo) / step * (Math.max(...make(step).map((t) => String(t).length)) * 8 + gap) <= plotWidth;
  const ticks = make(STEPS.find(fits(28)) || 20);
  return ticks.length >= 2 ? ticks : make(STEPS.find(fits(8)) || 20);
};

// Rows stacked top to bottom, each group under a small uppercase heading.
const ROW = 30;
const GROUP = 28;
const layoutRows = (groups, rowH) => {
  let y = 0;
  const items = [];
  groups.forEach((group) => {
    if (group.title) {
      items.push({ kind: 'group', title: group.title, y: y + GROUP - 9 });
      y += GROUP;
    }
    group.rows.forEach((row) => {
      items.push({ kind: 'row', row, y: y + rowH / 2 });
      y += rowH;
    });
  });
  return { items, height: y };
};

// Shared frame: row labels on the left (or above each row when the card is narrower than spec.stackBelow),
// optional value columns on the right, a value axis below, and one callback per row for its marks.
const rowChart = (width, spec) => {
  const narrow = width < 520;
  const stack = Boolean(spec.stackBelow) && width < spec.stackBelow;
  const nameOf = (row) => (narrow && row.short) || row.name;
  const rows = spec.groups.flatMap((g) => g.rows);
  const chars = Math.max(...rows.map((r) => nameOf(r).length));
  const labelW = stack ? 0 : Math.min(narrow ? 140 : 210, Math.ceil(chars * 8.1) + 4);
  const cols = spec.columns || [];
  const colsW = cols.reduce((sum, c) => sum + c.width, 0);
  const x0 = stack ? 6 : labelW + 14;
  const x1 = width - (cols.length ? colsW + 18 : spec.rightPad);
  const rowH = (spec.rowHeight || ROW) + (stack ? 18 : 0);
  const top = (spec.title ? 30 : 4) + (cols.length ? 20 : 0);
  const { items, height } = layoutRows(spec.groups, rowH);
  const bottom = top + height;
  const H = bottom + 46;
  const [lo, hi] = spec.domain;
  const xOf = (v) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const svg = el('svg', { viewBox: `0 0 ${width} ${H}`, class: 'dot-svg', role: 'img', 'aria-label': spec.label });
  if (spec.title) text(spec.title, { x: 0, y: 15, class: 'dp-title' }, svg);
  // Value columns are right-aligned; col.x is each column's right edge.
  let right = width;
  [...cols].reverse().forEach((col) => { col.x = right; right -= col.width; });
  cols.forEach((col) => text(col.label, { x: col.x, y: top - 6, class: 'dp-col', 'text-anchor': 'end' }, svg));
  ticksFor(lo, hi, x1 - x0).forEach((t) => {
    el('line', { x1: xOf(t), x2: xOf(t), y1: top, y2: bottom, class: 'dp-grid' }, svg);
    text(String(t), { x: xOf(t), y: bottom + 19, class: 'dp-tick', 'text-anchor': 'middle' }, svg);
  });
  text(spec.axis, { x: (x0 + x1) / 2, y: bottom + 39, class: 'dp-axis', 'text-anchor': 'middle' }, svg);
  (spec.refs || []).forEach((v) => el('line', { x1: xOf(v), x2: xOf(v), y1: top, y2: bottom, class: 'dp-ref' }, svg));
  items.forEach((item) => {
    if (item.kind === 'group') {
      text(item.title, { x: 0, y: top + item.y, class: 'dp-group' }, svg);
      return;
    }
    const { row } = item;
    const y = top + item.y;
    const markY = stack ? y + 8 : y;
    const g = el('g', {}, svg);
    if (row.tip) text(row.tip, {}, el('title', {}, g));
    if (row.ours) el('rect', { x: 0, y: y - rowH / 2 + 1, width, height: rowH - 2, rx: 6, class: 'dp-band' }, g);
    el('line', { x1: x0, x2: x1, y1: markY, y2: markY, class: 'dp-row' }, g);
    const labelClass = row.ours ? 'dp-label dp-label--ours' : 'dp-label';
    if (stack) text(nameOf(row), { x: 0, y: y - 7, class: labelClass }, g);
    else text(nameOf(row), { x: labelW, y: y + 5, class: labelClass, 'text-anchor': 'end' }, g);
    spec.drawRow(g, row, markY, xOf, x0, cols);
  });
  return svg;
};

// One dot per row, labeled on its right.
const drawDot = (g, row, y, xOf, x0) => {
  const { v } = row;
  if (v === null) {
    text('not reported', { x: x0 + 4, y: y + 4.5, class: 'dp-missing' }, g);
    return;
  }
  const ours = row.ours ? ' dp-dot--ours' : '';
  el('circle', { cx: xOf(v), cy: y, r: row.ours ? 6.5 : 5.5, class: `dp-dot${ours}` }, g);
  text(fmt(v), { x: xOf(v) + 10, y: y + 4.5, class: row.ours ? 'dp-value dp-value--ours' : 'dp-value' }, g);
};

// Domain padded by about one point around the values shown, on whole numbers.
const padDomain = (values) => [Math.floor(Math.min(...values)) - 1, Math.ceil(Math.max(...values)) + 1];
const byValue = (a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity);

// DocRED: one metric at a time, methods grouped by encoder and sorted by the metric.
const docredCard = document.querySelector('[data-docred-chart]');
if (docredCard) {
  const { rows } = readData(docredCard);
  const metricSwitch = docredCard.querySelector('.metric-switch');
  const buttons = [...metricSwitch.querySelectorAll('[data-metric]')];
  metricSwitch.hidden = false;
  let metric = 'test_ign_f1';
  const ENCODERS = ['BERT-base', 'DeBERTa-large'];
  const draw = (width) => {
    const name = buttons.find((b) => b.dataset.metric === metric).textContent;
    const groups = ENCODERS.map((encoder) => ({
      title: encoder,
      rows: rows.filter((r) => r.encoder === encoder)
        .map((r) => ({ name: r.method, ours: r.ours, v: r[metric], tip: `${r.method}-${encoder}: ${r[metric] === null ? 'not reported' : fmt(r[metric])}` }))
        .sort(byValue),
    }));
    const summary = ENCODERS.map((encoder) => {
      const shown = rows.filter((r) => r.encoder === encoder && r[metric] !== null);
      const ours = shown.find((r) => r.ours);
      const best = shown.filter((r) => !r.ours).sort((a, b) => b[metric] - a[metric])[0];
      return `with ${encoder}, FCDS ${fmt(ours[metric])} and the best other method, ${best.method}, ${fmt(best[metric])}`;
    }).join('; ');
    return rowChart(width, {
      groups,
      domain: padDomain(rows.map((r) => r[metric]).filter((v) => v !== null)),
      axis: `DocRED ${name} (%)`,
      rightPad: 58,
      label: `DocRED ${name}: ${summary}.`,
      drawRow: drawDot,
    });
  };
  const redraw = responsive(docredCard.querySelector('.dot-chart'), draw);
  buttons.forEach((button) => button.addEventListener('click', () => {
    metric = button.dataset.metric;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    redraw();
  }));
}

// CDR and GDA: one panel per dataset.
const bioCard = document.querySelector('[data-bio-chart]');
if (bioCard) {
  const { rows } = readData(bioCard);
  const holders = bioCard.querySelectorAll('.dot-chart');
  // Name as in the paper's table: LSR-BERT, SciBERT, and the SciBERT methods by name.
  const label = (r) => (r.encoder && r.encoder !== 'SciBERT' ? `${r.method}-${r.encoder}` : r.method);
  [['cdr_f1', 'CDR'], ['gda_f1', 'GDA']].forEach(([key, dataset], i) => {
    const shown = rows.filter((r) => r[key] !== null);
    const ours = shown.find((r) => r.ours);
    const best = shown.filter((r) => !r.ours).sort((a, b) => b[key] - a[key])[0];
    responsive(holders[i], (width) => rowChart(width, {
      title: dataset,
      groups: [{ rows: rows.map((r) => ({ name: label(r), ours: r.ours, v: r[key], tip: `${label(r)}: ${r[key] === null ? 'not reported' : fmt(r[key])}` })).sort(byValue) }],
      domain: padDomain(shown.map((r) => r[key])),
      axis: `${dataset} test F1 (%)`,
      rightPad: 58,
      label: `${dataset} test F1: FCDS ${fmt(ours[key])}, the best other method, ${label(best)}, ${fmt(best[key])}.`,
      drawRow: drawDot,
    }));
  });
}

// Ablation: F1 (filled) and IgnF1 (hollow) per variant, with both values in columns on the right.
const ablationCard = document.querySelector('[data-ablation-chart]');
if (ablationCard) {
  const { rows } = readData(ablationCard);
  const SHORT = { 'w/o document node': 'w/o doc. node', 'w/o constituency tree': 'w/o const. tree', 'w/o dependency graph': 'w/o dep. graph' };
  const full = rows[0];
  const values = rows.flatMap((r) => [r.f1, r.ign_f1]);
  const drawPair = (g, row, y, xOf, x0, cols) => {
    const ours = row.ours ? ' dp-dot--ours' : '';
    el('circle', { cx: xOf(row.f1), cy: y, r: row.ours ? 6.5 : 5.5, class: `dp-dot${ours}` }, g);
    el('circle', { cx: xOf(row.ign_f1), cy: y, r: row.ours ? 5.5 : 4.5, class: `dp-dot dp-dot--hollow${ours}` }, g);
    const cls = row.ours ? 'dp-value dp-value--ours' : 'dp-value';
    text(fmt(row.f1), { x: cols[0].x, y: y + 4.5, class: cls, 'text-anchor': 'end' }, g);
    text(fmt(row.ign_f1), { x: cols[1].x, y: y + 4.5, class: cls, 'text-anchor': 'end' }, g);
  };
  responsive(ablationCard.querySelector('.dot-chart'), (width) => rowChart(width, {
    groups: [{ rows: rows.map((r, i) => ({
      name: i === 0 ? 'FCDS (full model)' : r.variant.charAt(0).toUpperCase() + r.variant.slice(1),
      short: i === 0 ? 'FCDS' : SHORT[r.variant],
      ours: i === 0,
      f1: r.f1,
      ign_f1: r.ign_f1,
      tip: `${r.variant}: F1 ${fmt(r.f1)}, IgnF1 ${fmt(r.ign_f1)}`,
    })) }],
    domain: [Math.floor(Math.min(...values)) - 1, Math.ceil(Math.max(...values)) + 1],
    refs: [full.f1, full.ign_f1],
    columns: [{ label: 'F1', width: 54 }, { label: 'IgnF1', width: 62 }],
    rowHeight: 44,
    stackBelow: 400,
    axis: 'DocRED dev (%)',
    label: `On the DocRED dev set, the full model scores F1 ${fmt(full.f1)} and IgnF1 ${fmt(full.ign_f1)}; every variant scores lower on both, down to F1 ${fmt(Math.min(...rows.map((r) => r.f1)))} without the dependency graph.`,
    drawRow: drawPair,
  }));
}

// Entity distance: the range from minimum to maximum, and the average as a dot, with and without the document node.
const distanceCard = document.querySelector('[data-distance-chart]');
if (distanceCard) {
  const { rows } = readData(distanceCard);
  const datasets = [...new Set(rows.map((r) => r.dataset))];
  const drawRange = (g, row, y, xOf, x0, cols) => {
    const d = row.data;
    const cls = d.document_node ? 'dp-with' : 'dp-without';
    el('line', { x1: xOf(d.min), x2: xOf(d.max), y1: y, y2: y, class: `dp-range ${cls}` }, g);
    [d.min, d.max].forEach((v) => el('line', { x1: xOf(v), x2: xOf(v), y1: y - 5, y2: y + 5, class: `dp-range ${cls}` }, g));
    el('circle', { cx: xOf(d.avg), cy: y, r: 5.5, class: `dp-avg ${cls}` }, g);
    text(`${fmt(d.avg)} ± ${fmt(d.std)}`, { x: cols[0].x, y: y + 4.5, class: d.document_node ? 'dp-value dp-value--ours' : 'dp-value', 'text-anchor': 'end' }, g);
  };
  const avgOf = (dataset, withNode) => rows.find((r) => r.dataset === dataset && r.document_node === withNode).avg;
  responsive(distanceCard.querySelector('.dot-chart'), (width) => rowChart(width, {
    groups: datasets.map((dataset) => ({
      title: dataset,
      rows: rows.filter((r) => r.dataset === dataset).map((r) => ({
        name: r.document_node ? 'With node' : 'Without',
        data: r,
        tip: `${dataset}, ${r.document_node ? 'with' : 'without'} document node: average ${fmt(r.avg)} ± ${fmt(r.std)}, min ${r.min}, max ${r.max}`,
      })),
    })),
    domain: [Math.min(...rows.map((r) => r.min)) - 1, Math.max(...rows.map((r) => r.max)) + 1],
    columns: [{ label: 'Avg ± std', width: 96 }],
    axis: 'Entity distance',
    label: `Average entity distance with and without the document node: ${datasets.map((d) => `${d} ${fmt(avgOf(d, true))} vs. ${fmt(avgOf(d, false))}`).join(', ')}.`,
    drawRow: drawRange,
  }));
}
