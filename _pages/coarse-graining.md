---
layout: project
permalink: /projects/coarse-graining/
project_name: Subgraph Coarse-Graining
title: "Alleviating subgraph-induced oversmoothing in link prediction via coarse graining"
hero_title: "Subgraph Coarse-Graining"
subtitle: |-
  Alleviating subgraph-induced oversmoothing
  in link prediction via coarse graining
description: "Merging the most strongly correlated nodes of each enclosing subgraph gives GNN link predictors more diverse receptive fields and smaller subgraphs, alleviating subgraph-induced oversmoothing."
tldr: "Enclosing subgraphs for different target links tend to share the same few high-degree nodes, so a GNN sees similar receptive fields, a form of oversmoothing. Merging **the most strongly correlated nodes** of each subgraph gives more diverse receptive fields and smaller subgraphs, improving link prediction on the benchmarks tested while shortening training."
status: "Neurocomputing 2025"
toc: true
katex: true
accent: "#6a4c93"
project_stylesheet: /assets/css/coarse-graining-project.css
project_scripts:
  - /assets/js/coarse-graining-charts.js
project_authors:
  - name: Xudong Zhu
    affiliations: [1]
    url: https://xudongzhu.com
  - name: Dong Hao
    affiliations: [1]
    url: https://scholar.google.com/citations?user=aUBGG_sAAAAJ&hl=en
    corresponding: true
  - name: Ziqin Gao
    affiliations: [1]
  - name: Liming Pan
    affiliations: [2]
affiliations:
  - University of Electronic Science and Technology of China
  - University of Science and Technology of China
nav:
  - id: problem
    label: Problem
    toc: Shared hubs, similar subgraphs
  - id: method
    label: Method
    toc: Coarse graining each subgraph
  - id: results
    label: Results
    toc: Benchmark results
  - id: analysis
    label: Analysis
    toc: Less oversmoothing, smaller subgraphs
resources:
  - label: Paper
    icon: paper
    url: https://www.sciencedirect.com/science/article/abs/pii/S0925231225013384
  - label: Code
    icon: code
    url: https://github.com/xzAscC/coarsen
footer_note: "Xudong Zhu · The Ohio State University"
footer_logo:
  light: /images/logo-light.svg
  dark: /images/logo-dark.svg
favicon: /images/favicon.svg
social_image: /assets/images/publications/coarse-graining-social.png
bibtex: |
  @article{zhu2025alleviating,
    title   = {Alleviating subgraph-induced oversmoothing in link prediction via coarse graining},
    author  = {Zhu, Xudong and Hao, Dong and Gao, Ziqin and Pan, Liming},
    journal = {Neurocomputing},
    volume  = {649},
    pages   = {130666},
    year    = {2025},
    doi     = {10.1016/j.neucom.2025.130666}
  }
---

{% assign attributed = site.data['coarse-graining_attributed'] %}
<section class="cg-overview" aria-label="Overview">
  <article class="overview-card">
    <p class="overview-label">The idea</p>
    <h2>Merge what the subgraph repeats</h2>
    <svg class="overview-schematic" viewBox="0 -14 440 224" role="img" aria-labelledby="cg-schematic-title">
      <title id="cg-schematic-title">Schematic: the enclosing subgraph around a target pair u and v has three groups of strongly correlated nodes, one of them the high-degree nodes; coarse graining merges each group into one node, keeps u and v, and keeps the links between groups, giving a smaller subgraph.</title>
      <text class="sch-head" x="106" y="2" text-anchor="middle">ENCLOSING SUBGRAPH</text>
      <text class="sch-head" x="330" y="2" text-anchor="middle">COARSE-GRAINED</text>
      <line class="sch-divider" x1="220" y1="22" x2="220" y2="206"/>
      <!-- Left: the original subgraph. Right: each colored group merged into one node; links between groups are kept. -->
      <g class="sch-edges">
        <path d="M72 122L24 72M72 122L20 150M20 150L24 72M20 150L42 194M72 122L74 48M120 122L124 44M74 48L124 44M74 48L24 72M120 122L172 72M120 122L176 150M172 72L176 150M176 150L156 194M124 44L172 72"/>
        <path d="M290 122L244 150M290 122L330 56M370 122L330 56M370 122L416 150M244 150L330 56M330 56L416 150"/>
      </g>
      <path class="sch-target-link" d="M80 122H112M298 122H362"/>
      <text class="sch-q" x="96" y="116" text-anchor="middle">?</text>
      <text class="sch-q" x="330" y="116" text-anchor="middle">?</text>
      <g class="sch-g1"><circle cx="24" cy="72" r="7"/><circle cx="20" cy="150" r="7"/><circle cx="42" cy="194" r="7"/></g>
      <g class="sch-g2"><circle cx="74" cy="48" r="9.5"/><circle cx="124" cy="44" r="9.5"/></g>
      <g class="sch-g3"><circle cx="172" cy="72" r="7"/><circle cx="176" cy="150" r="7"/><circle cx="156" cy="194" r="7"/></g>
      <g class="sch-target"><circle cx="72" cy="122" r="9"/><circle cx="120" cy="122" r="9"/><circle cx="290" cy="122" r="9"/><circle cx="370" cy="122" r="9"/></g>
      <text class="sch-t" x="72" y="126" text-anchor="middle">u</text><text class="sch-t" x="120" y="126" text-anchor="middle">v</text>
      <text class="sch-t" x="290" y="126" text-anchor="middle">u</text><text class="sch-t" x="370" y="126" text-anchor="middle">v</text>
      <text class="sch-note" x="99" y="25" text-anchor="middle">high-degree nodes</text>
      <g class="sch-g1 sch-super"><circle cx="244" cy="150" r="15"/></g>
      <g class="sch-g2 sch-super"><circle cx="330" cy="56" r="16"/></g>
      <g class="sch-g3 sch-super"><circle cx="416" cy="150" r="15"/></g>
      <g class="sch-inner"><circle cx="238" cy="146" r="3"/><circle cx="250" cy="146" r="3"/><circle cx="244" cy="156" r="3"/><circle cx="324" cy="56" r="3.6"/><circle cx="336" cy="56" r="3.6"/><circle cx="410" cy="146" r="3"/><circle cx="422" cy="146" r="3"/><circle cx="416" cy="156" r="3"/></g>
      <path class="sch-arrow" d="M194 194H246M240 189L246 194L240 199"/>
      <text class="sch-note" x="220" y="184" text-anchor="middle">merge</text>
    </svg>
    <ol class="overview-steps">
      <li><strong>Hubs repeat across subgraphs.</strong> High-degree nodes sit in the enclosing subgraphs of many target links, so a GNN receives similar receptive fields for different links: a form of oversmoothing.</li>
      <li><strong>Merge the most correlated nodes.</strong> In each subgraph, coarse graining greedily merges the most strongly correlated pair of nodes, leaving the two target nodes as they are.</li>
      <li><strong>Different merges, smaller subgraphs.</strong> Each subgraph is merged differently, which gives more diverse receptive fields; on the three datasets measured, subgraphs shrink to about half their size.</li>
    </ol>
  </article>
  <article class="overview-card" data-attributed-chart>
    <p class="overview-label">What we find</p>
    <h2>Higher AUC for every backbone tested</h2>
    <ul class="chart-legend" aria-label="Legend">
      <li><span class="chart-key chart-key--without"></span>Without coarse graining</li>
      <li><span class="chart-key chart-key--with"></span>With coarse graining</li>
    </ul>
    <div class="cg-chart"><p class="cg-fallback">Enable JavaScript to see the chart; the values are in the table below. With coarse graining, average AUC is higher for all three backbones on all four attributed datasets.</p></div>
    <p class="overview-caption">Average AUC (%) over 10 runs on four attributed datasets, for three graph autoencoders without and with coarse graining. The mean rises in all 12 backbone–dataset pairs; on Texas the standard deviations are large (6 to 10 points). Paper table: average AUC for attributed datasets.</p>
    <details class="chart-data">
      <summary>View data</summary>
      <table>
        <thead><tr><th scope="col">Dataset</th><th scope="col">Backbone</th><th scope="col">Without</th><th scope="col">With</th></tr></thead>
        <tbody>{% for row in attributed.rows %}<tr><th scope="row">{{ row.dataset }}</th><td>{{ row.backbone }}</td><td>{{ row.without }} ± {{ row.without_std }}</td><td>{{ row.with }} ± {{ row.with_std }}</td></tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ attributed | jsonify }}</script>
  </article>
</section>

{% assign overlap = site.data['coarse-graining_overlap'] %}
<section id="problem" class="project-section">
  <h2>Shared hubs, similar subgraphs</h2>
  <p class="section-lede">Subgraph representation learning (SGRL) methods such as SEAL predict a link by extracting an enclosing subgraph around the two target nodes and encoding it with a GNN. Statistically, high-degree nodes appear more frequently in the subgraphs of different target links, yet there are few of them. The enclosing subgraphs of different links therefore tend to be quite similar, and so are the GNN’s receptive fields. Traditional methods, such as residual blocks or multiple hops, cannot solve this issue.</p>
  <div class="card-pair">
    <article class="overview-card">
      <p class="overview-label">Measure</p>
      <h3>Overlapping severeness</h3>
      <p class="cg-text">For the enclosing subgraph \(G_{uv}\) of target nodes \(u\) and \(v\), with node set \(V_{uv}\), the overlapping severeness is the share of its nodes that belong to the set \(V_H\) of high-degree nodes:</p>
      <p class="cg-math">\[\mathrm{OS}(G_{uv}) = \frac{\lvert V_H \cap V_{uv} \rvert}{\lvert V_{uv} \rvert}\]</p>
      <p class="cg-text">On Cora, with \(V_H\) the top 10% of nodes by degree, these nodes are present in a large number of subgraphs, and many subgraphs contain a large share of them. In common datasets, high-degree nodes tend to form several internally linked communities, so high-overlap subgraphs often oversmooth.</p>
    </article>
    <article class="overview-card" data-overlap-chart>
      <p class="overview-label">How much they overlap</p>
      <h3>A third to two fifths of a subgraph</h3>
      <div class="cg-chart"><p class="cg-fallback">Enable JavaScript to see the chart. Average overlapping severeness: {% for row in overlap.rows %}{{ row.dataset }} {{ row.overlap }}{% unless forloop.last %}, {% endunless %}{% endfor %}.</p></div>
      <p class="overview-caption">Average overlapping severeness in each dataset, from 0.325 (CiteSeer) to 0.402 (PubMed): on average, high-degree nodes make up about a third to two fifths of an enclosing subgraph’s nodes. Paper table: average overlapping severeness in dataset.</p>
      <script type="application/json">{{ overlap | jsonify }}</script>
    </article>
  </div>
</section>

<section id="method" class="project-section">
  <h2>Coarse graining each subgraph</h2>
  <p class="section-lede">Subgraph Coarse-Graining (SGCG) adapts the direct-correlation coarse-graining of Meshulam et al. to enclosing subgraphs. It must stay cheap enough to run on every subgraph, and it must keep the two target nodes apart from the rest. It also drops the labeling trick: the model itself generates the node features of the coarse-grained subgraph, which naturally differ and so reduce the similarity between subgraphs.</p>
  <div class="claim-grid">
    <article class="claim-card">
      <p class="overview-label">Step 1 · once per graph</p>
      <h3>A correlation matrix</h3>
      <p>The correlation matrix of the whole graph is the pseudo-inverse of its Laplacian \(\mathbf{L}\), computed once:</p>
      <p class="claim-math">\(\mathbf{C} = \mathbf{L}^{+}\)</p>
      <p>For target pair \((u, v)\), the sub-matrix \(\mathbf{C}(u,v)\) keeps the rows and columns of the subgraph’s nodes, without \(u\) and \(v\).</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Step 2 · per subgraph</p>
      <h3>Greedy merging</h3>
      <p>Find the largest off-diagonal entry \(\mathbf{C}_{ij}(u,v)\), merge nodes \(i\) and \(j\) through an MLP layer, and update</p>
      <p class="claim-math">\(\mathbf{C}_i(u,v) \leftarrow \mathbf{C}_i(u,v) + \mathbf{C}_j(u,v)\)</p>
      <p>The merged node inherits the edges of both; on weighted graphs, edge weights add up.</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Step 3 · stop</p>
      <h3>A threshold, then any SGRL</h3>
      <p>Merging stops when the largest correlation falls below a threshold, set to the average of all elements of the correlation matrix. Any SGRL framework can then train on the coarse-grained subgraph; the experiments pair it with SEAL (without the labeling trick), SAGE, and three graph autoencoders.</p>
    </article>
  </div>
</section>

{% assign nonattributed = site.data['coarse-graining_nonattributed'] %}
{% assign ogb = site.data['coarse-graining_ogb'] %}
<section id="results" class="project-section">
  <h2>Benchmark results</h2>
  <p class="section-lede">On four non-attributed graphs, SGCG with SEAL is compared with heuristics (common neighbors, Adamic–Adar, Katz), matrix factorization, GCN with distance encoding, and SEAL, with edges split 80/10/10. On three large Open Graph Benchmark datasets, ogbl-collab, ogbl-ppa, and ogbl-ddi, SGCG is added to SEAL and to SAGE and evaluated with Hits@K on the official splits.</p>
  <article class="overview-card cg-wide" data-panels-chart>
    <p class="overview-label">Non-attributed graphs</p>
    <h3>Highest average AUC on all four</h3>
    <ul class="chart-legend" aria-label="Legend">
      <li><span class="chart-key chart-key--with"></span>SGCG (ours)</li>
      <li><span class="chart-key chart-key--without"></span>Baselines</li>
      <li><span class="chart-key chart-key--std"></span>± one standard deviation</li>
    </ul>
    <div class="cg-panels cg-panels--4"><p class="cg-fallback">Enable JavaScript to see the charts; the values are under View data. SGCG+SEAL has the highest average AUC on NS, Power, PB, and Yeast.</p></div>
    <p class="overview-caption">Average AUC (%) over 10 runs; each dataset has its own axis. The margin over the best baseline ranges from 0.21 points (NS) to 2.38 points (Power); on NS and Yeast it is smaller than SGCG+SEAL’s standard deviation. Paper table: average AUC for non-attributed datasets.</p>
    <details class="chart-data">
      <summary>View data</summary>
      <table>
        <thead><tr><th scope="col">Dataset</th>{% for row in nonattributed.panels[0].rows %}<th scope="col">{{ row.method }}</th>{% endfor %}</tr></thead>
        <tbody>{% for panel in nonattributed.panels %}<tr><th scope="row">{{ panel.dataset }}</th>{% for row in panel.rows %}<td>{{ row.mean }} ± {{ row.std }}</td>{% endfor %}</tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ nonattributed | jsonify }}</script>
  </article>
  <article class="overview-card cg-wide" data-panels-chart>
    <p class="overview-label">Open Graph Benchmark</p>
    <h3>SGCG improves both SEAL and SAGE</h3>
    <ul class="chart-legend" aria-label="Legend">
      <li><span class="chart-key chart-key--with"></span>SGCG (ours)</li>
      <li><span class="chart-key chart-key--without"></span>Baselines</li>
      <li><span class="chart-key chart-key--std"></span>± one standard deviation</li>
    </ul>
    <div class="cg-panels cg-panels--3"><p class="cg-fallback">Enable JavaScript to see the charts; the values are under View data. SGCG+SEAL is best on ogbl-collab and ogbl-ppa, SGCG+SAGE on ogbl-ddi.</p></div>
    <p class="overview-caption">Hits@50 (collab), Hits@100 (ppa), and Hits@20 (ddi), %. Each dataset has its own axis. Paper table: results for SGCG-based methods and baselines on OGB datasets.</p>
    <details class="chart-data">
      <summary>View data</summary>
      <table>
        <thead><tr><th scope="col">Method</th>{% for panel in ogb.panels %}<th scope="col">{{ panel.dataset }} ({{ panel.metric }})</th>{% endfor %}</tr></thead>
        <tbody>{% for row in ogb.panels[0].rows %}{% assign i = forloop.index0 %}<tr><th scope="row">{{ row.method }}</th>{% for panel in ogb.panels %}<td>{{ panel.rows[i].mean }} ± {{ panel.rows[i].std }}</td>{% endfor %}</tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ ogb | jsonify }}</script>
  </article>
  <div class="takeaway"><span>Takeaway</span><p>SGCG+SEAL has the highest average AUC on all four non-attributed graphs and the best Hits on ogbl-collab and ogbl-ppa. On ogbl-ddi, SGCG+SAGE is best and beats SGCG+SEAL, suggesting that performance is closely tied to how the subgraphs are trained. On all three OGB datasets, adding SGCG raises the score of both SEAL and SAGE.</p></div>
</section>

{% assign size = site.data['coarse-graining_size'] %}
{% assign time = site.data['coarse-graining_time'] %}
<section id="analysis" class="project-section">
  <h2>Less oversmoothing, smaller subgraphs</h2>
  <p class="section-lede">The paper measures oversmoothing with 3-layer GCNs on Cora, CiteSeer, and PubMed, as the mean average distance (MAD) between the final-layer representations of target node pairs: MAD falls as layers are added, but coarse-grained subgraphs are less susceptible to oversmoothing than the original subgraphs. Coarse graining also shrinks what the GNN has to process. The merging threshold is the average of the correlation matrix, because the correlation distributions differ between datasets; a much higher or lower threshold tends to merge no nodes or all of them.</p>
  <div class="card-pair">
    <article class="overview-card" data-size-chart>
      <p class="overview-label">Subgraph size</p>
      <h3>About half the original size</h3>
      <ul class="chart-legend" aria-label="Legend">
        <li><span class="chart-key chart-key--bar-base"></span>Original subgraph</li>
        <li><span class="chart-key chart-key--bar"></span>Coarse-grained subgraph</li>
      </ul>
      <div class="cg-chart"><p class="cg-fallback">Enable JavaScript to see the chart; the values are in the table below. On CiteSeer, Cora, and PubMed, coarse-grained subgraphs are about half the size of the original ones.</p></div>
      <p class="overview-caption">Average subgraph size; whiskers show ± one standard deviation. Coarse-grained subgraphs are smaller but vary more, probably because each subgraph’s correlation matrix leads to a different coarse graining. Paper table: average sizes of subgraphs and coarse-graining subgraphs.</p>
      <details class="chart-data">
        <summary>View data</summary>
        <table>
          <thead><tr><th scope="col">Dataset</th><th scope="col">Original</th><th scope="col">Coarse-grained</th></tr></thead>
          <tbody>{% for row in size.rows %}<tr><th scope="row">{{ row.dataset }}</th><td>{{ row.without }} ± {{ row.without_std }}</td><td>{{ row.with }} ± {{ row.with_std }}</td></tr>{% endfor %}</tbody>
        </table>
      </details>
      <script type="application/json">{{ size | jsonify }}</script>
    </article>
    <article class="overview-card" data-time-chart>
      <p class="overview-label">Training time</p>
      <h3>Shorter epochs for every backbone</h3>
      <div class="cg-chart"><p class="cg-fallback">Enable JavaScript to see the chart; the values are in the table below. With coarse graining, an epoch takes between 52% and 77% of the time it takes without.</p></div>
      <p class="overview-caption">Training time per epoch with coarse graining, as a share of the time without it (over 50 epochs; 100% = no change). The speedup comes from the smaller subgraphs, although reducing them takes some computation. Paper table: training time for each epoch.</p>
      <details class="chart-data">
        <summary>View data</summary>
        <table>
          <thead><tr><th scope="col">Dataset</th><th scope="col">Backbone</th><th scope="col">Without</th><th scope="col">With</th></tr></thead>
          <tbody>{% for row in time.rows %}<tr><th scope="row">{{ row.dataset }}</th><td>{{ row.backbone }}</td><td>{{ row.without }} ± {{ row.without_std }}</td><td>{{ row.with }} ± {{ row.with_std }}</td></tr>{% endfor %}</tbody>
        </table>
        <p class="chart-data__note">Time per epoch as given in the paper, which does not state the unit.</p>
      </details>
      <script type="application/json">{{ time | jsonify }}</script>
    </article>
  </div>
  <div class="takeaway"><span>Takeaway</span><p>On the datasets tested, coarse-grained subgraphs are less susceptible to oversmoothing, about half the original size, and faster to train per epoch, while average AUC rises: coarse graining helps both accuracy and scalability.</p></div>
</section>
