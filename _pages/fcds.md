---
layout: project
permalink: /projects/fcds/
project_name: FCDS
title: "FCDS: Fusing Constituency and Dependency Syntax into Document-Level Relation Extraction"
hero_title: "FCDS"
subtitle: |-
  Fusing Constituency and Dependency Syntax
  into Document-Level Relation Extraction
description: "FCDS fuses constituency and dependency syntax for document-level relation extraction: constituency trees aggregate sentence information and enhance a dependency graph over the document."
tldr: "Graph methods for document-level relation extraction capture dependency syntax, which is not enough to fully exploit the syntax of a document. FCDS also uses **constituency syntax to aggregate whole sentences** and enhance the dependency graph, and scores the highest test F1 among the compared methods on DocRED, CDR, and GDA."
status: "LREC-COLING 2024"
toc: true
accent: "#8a5a1f"
project_stylesheet: /assets/css/fcds-project.css
project_scripts:
  - /assets/js/fcds-charts.js
project_authors:
  - name: Xudong Zhu
    affiliations: [1]
    url: https://xudongzhu.com
  - name: Zhao Kang
    affiliations: [1]
    url: https://scholar.google.com/citations?user=T_yCaN4AAAAJ&hl=en
    corresponding: true
  - name: Bei Hui
    affiliations: [1]
affiliations:
  - University of Electronic Science and Technology of China, Sichuan, China
nav:
  - id: approach
    label: Approach
    toc: Fusing two kinds of syntax
  - id: results
    label: Results
    toc: Results across domains
  - id: analysis
    label: Analysis
    toc: What each component contributes
resources:
  - label: Paper
    icon: paper
    url: /files/papers/fcds.pdf
  - label: ACL Anthology
    icon: venue
    url: https://aclanthology.org/2024.lrec-main.627/
  - label: Code
    icon: code
    url: https://github.com/xzAscC/FCDS
project_pdf: /files/papers/fcds.pdf
pdf_preview: /assets/images/publications/fcds-paper-preview.jpg
pdf_title: "FCDS: Fusing Constituency and Dependency Syntax"
pdf_pages: 12
pdf_caption: false
footer_note: "Xudong Zhu · The Ohio State University"
footer_logo:
  light: /images/logo-light.svg
  dark: /images/logo-dark.svg
favicon: /images/favicon.svg
social_image: /assets/images/publications/fcds-social.png
bibtex: |
  @inproceedings{zhu-etal-2024-fcds,
    title     = {{FCDS}: Fusing Constituency and Dependency Syntax into Document-Level Relation Extraction},
    author    = {Zhu, Xudong and Kang, Zhao and Hui, Bei},
    booktitle = {Proceedings of the 2024 Joint International Conference on Computational Linguistics, Language Resources and Evaluation (LREC-COLING 2024)},
    pages     = {7141--7152},
    year      = {2024},
    address   = {Torino, Italia},
    publisher = {ELRA and ICCL},
    url       = {https://aclanthology.org/2024.lrec-main.627/}
  }
---

<section id="approach" class="project-section">
  <h2>Fusing two kinds of syntax</h2>
  <p class="section-lede">Document-level relation extraction (DocRE) labels the relations between entities across a whole document, so it often has to reason over several sentences: in DocRED, more than 40.7% of the relation pairs are cross-sentence. State-of-the-art graph methods connect entities through dependency syntax, which is not enough to fully exploit the syntax information in the document. FCDS adds constituency syntax, which is better at aggregating sentence-level information, and uses it to enhance the dependency graph.</p>
  <div class="card-pair">
    <article class="overview-card">
      <p class="overview-label">The idea</p>
      <h3>Two parses, one prediction</h3>
      <svg class="overview-schematic" viewBox="0 0 360 300" role="img" aria-labelledby="fcds-schematic-title">
        <title id="fcds-schematic-title">FCDS: a Tree-LSTM over each sentence's constituency tree gives sentence vectors, which attention weights for the entity pair; these vectors are fused into the sentence roots of a dependency graph that also links every root to a document node; a constituency score and a dependency score over the shortest entity path are added with a learned weight.</title>
        <text class="sch-head" x="85" y="12" text-anchor="middle">CONSTITUENCY</text>
        <text class="sch-head" x="274" y="12" text-anchor="middle">DEPENDENCY</text>
        <path class="sch-divider" d="M180 2V84M180 140V206"/>
        <!-- Constituency: one small tree per sentence; the Tree-LSTM carries the words down to the sentence root. -->
        <text class="sch-sub" x="85" y="30" text-anchor="middle">Tree-LSTM, words to root</text>
        <g class="sch-tree">
          <path d="M10 44L16 60L22 76M22 44L16 60M34 44L28 60L22 76M51 44L57 60L63 76M63 44L57 60M75 44L69 60L63 76M92 44L98 60L104 76M104 44L98 60M116 44L110 60L104 76M133 44L139 60L145 76M145 44L139 60M157 44L151 60L145 76"/>
          <circle cx="10" cy="44" r="2.6"/><circle cx="22" cy="44" r="2.6"/><circle cx="34" cy="44" r="2.6"/><circle cx="51" cy="44" r="2.6"/><circle cx="63" cy="44" r="2.6"/><circle cx="75" cy="44" r="2.6"/><circle cx="92" cy="44" r="2.6"/><circle cx="104" cy="44" r="2.6"/><circle cx="116" cy="44" r="2.6"/><circle cx="133" cy="44" r="2.6"/><circle cx="145" cy="44" r="2.6"/><circle cx="157" cy="44" r="2.6"/>
          <circle class="sch-tree-inner" cx="16" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="28" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="57" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="69" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="98" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="110" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="139" cy="60" r="2.6"/><circle class="sch-tree-inner" cx="151" cy="60" r="2.6"/>
        </g>
        <g class="sch-root-const"><rect x="17" y="71" width="10" height="10" rx="2"/><rect x="58" y="71" width="10" height="10" rx="2"/><rect x="99" y="71" width="10" height="10" rx="2"/><rect x="140" y="71" width="10" height="10" rx="2"/></g>
        <path class="sch-flow" d="M22 81L50 108M63 81L74 108M104 81L96 108M145 81L120 108"/>
        <rect class="sch-box sch-box--const" x="8" y="108" width="154" height="28" rx="7"/>
        <text class="sch-sub sch-sub--ink" x="85" y="126" text-anchor="middle">Attention for the pair</text>
        <path class="sch-flow" d="M85 136V172"/>
        <rect class="sch-box sch-box--const" x="12" y="172" width="146" height="28" rx="14"/>
        <text class="sch-score-label" x="85" y="190.5" text-anchor="middle">Constituency score</text>
        <!-- The attended sentence vectors are fused into the dependency roots. -->
        <path class="sch-fuse" d="M162 122C186 122 184 104 199 104"/>
        <text class="sch-note" x="179" y="101" text-anchor="middle">fuse</text>
        <!-- Dependency: roots linked to their neighbours and to a document node; the shortest path between two entity mentions. -->
        <text class="sch-sub" x="274" y="30" text-anchor="middle">Document node</text>
        <g class="sch-edges">
          <path d="M274 58L206 98M274 58L252 98M274 58L296 98M274 58L342 98M206 104H342"/>
          <path d="M206 110L198 136M206 110L214 136M252 110L244 136M252 110L260 136M296 110L288 136M296 110L304 136M342 110L334 136M342 110L350 136"/>
        </g>
        <path class="sch-path" d="M260 136L252 104H296L288 136"/>
        <g class="sch-token"><circle cx="198" cy="136" r="3"/><circle cx="214" cy="136" r="3"/><circle cx="244" cy="136" r="3"/><circle cx="304" cy="136" r="3"/><circle cx="334" cy="136" r="3"/><circle cx="350" cy="136" r="3"/></g>
        <g class="sch-root-dep"><rect x="200" y="98" width="12" height="12" rx="2"/><rect x="246" y="98" width="12" height="12" rx="2"/><rect x="290" y="98" width="12" height="12" rx="2"/><rect x="336" y="98" width="12" height="12" rx="2"/></g>
        <circle class="sch-doc" cx="274" cy="48" r="10"/><text class="sch-doc-label" x="274" y="52" text-anchor="middle">D</text>
        <circle class="sch-entity" cx="260" cy="136" r="4.5"/><circle class="sch-entity" cx="288" cy="136" r="4.5"/>
        <text class="sch-note sch-note--path" x="274" y="158" text-anchor="middle">shortest entity path</text>
        <path class="sch-flow" d="M274 163V172"/>
        <rect class="sch-box sch-box--dep" x="200" y="172" width="148" height="28" rx="14"/>
        <text class="sch-score-label" x="274" y="190.5" text-anchor="middle">Dependency score</text>
        <!-- Weighted sum of the two scores. -->
        <path class="sch-flow" d="M85 200C85 226 150 226 164 240M274 200C274 226 210 226 196 240"/>
        <rect class="sch-box sch-box--final" x="100" y="240" width="160" height="30" rx="15"/>
        <text class="sch-final" x="180" y="260" text-anchor="middle">Relation score</text>
        <text class="sch-sub" x="180" y="292" text-anchor="middle">dependency + η · constituency, η learned</text>
      </svg>
      <p class="overview-caption">Simplified from the paper’s overview figure. Squares are sentence roots: filled on the left, where the Tree-LSTM forms them; outlined on the right, where each is fused with its sentence vector. <a href="{{ '/files/papers/fcds-overview-figure.pdf' | relative_url }}">Paper figure (PDF)</a></p>
    </article>
    <article class="overview-card">
      <p class="overview-label">How it works</p>
      <h3>Constituency syntax enhances the dependency graph</h3>
      <ol class="overview-steps">
        <li><strong>Constituency trees summarize sentences.</strong> A Tree-LSTM carries token representations from the leaves of each sentence’s constituency tree to its root, giving one vector per sentence. Attention with the entity pair as query weights these vectors toward the instructive sentences.</li>
        <li><strong>The vectors enhance the dependency graph.</strong> An MLP fuses each dependency root with its sentence vector, and a document node linked to every root shortens the distance between entities. A GCN then runs over the graph.</li>
        <li><strong>Two scores, one prediction.</strong> One score uses the entity pair and the shortest dependency path between them; the other uses the entities and the attended sentences. FCDS adds them, with a learned weight η on the constituency score.</li>
      </ol>
    </article>
  </div>
</section>

{% assign docred = site.data.fcds_docred %}
{% assign bio = site.data.fcds_biomedical %}
<section id="results" class="project-section">
  <h2>Results across domains</h2>
  <p class="section-lede">We evaluate on three public datasets from two domains: DocRED, built from Wikipedia and Wikidata with 96 relation types, and the biomedical datasets CDR (chemical–disease) and GDA (gene–disease), each with binary relations. On DocRED we compare with graph-based and BERT-based methods using BERT-base, and with ATLOP using DeBERTa-large.</p>
  <article class="overview-card docred-card" data-docred-chart>
    <div class="chart-head">
      <div>
        <p class="overview-label">DocRED · general domain</p>
        <h3>FCDS leads on both test metrics with both encoders</h3>
      </div>
      <div class="metric-switch" hidden role="group" aria-label="Metric">
        <button type="button" data-metric="test_ign_f1" aria-pressed="true">Test IgnF1</button><button type="button" data-metric="test_f1" aria-pressed="false">Test F1</button><button type="button" data-metric="dev_ign_f1" aria-pressed="false">Dev IgnF1</button><button type="button" data-metric="dev_f1" aria-pressed="false">Dev F1</button><button type="button" data-metric="dev_intra_f1" aria-pressed="false">Dev Intra F1</button><button type="button" data-metric="dev_inter_f1" aria-pressed="false">Dev Inter F1</button>
      </div>
    </div>
    <div class="dot-chart"><p class="chart-fallback">On the DocRED test set, FCDS scores 62.08 IgnF1 with BERT-base and 64.03 with DeBERTa-large; all scores are in the table below.</p></div>
    <p class="overview-caption">DocRED scores (%), with methods grouped by encoder and sorted by the chosen metric; results of other methods are taken from their original papers. IgnF1 excludes the relational facts shared by the training and dev/test sets; Intra and Inter F1 count only intra- and inter-sentence facts. Within each encoder, FCDS leads on every metric except dev Inter F1 with DeBERTa-large (58.73 against 59.63 for ATLOP). <a href="{{ '/files/papers/fcds.pdf#page=7' | relative_url }}">Paper Table 2</a></p>
    <details class="chart-data">
      <summary>View data</summary>
      {% assign keys = "dev_ign_f1,dev_f1,dev_intra_f1,dev_inter_f1,test_ign_f1,test_f1" | split: "," %}
      <table>
        <thead><tr><th scope="col">Method</th><th scope="col" class="is-text">Encoder</th><th scope="col">Dev IgnF1</th><th scope="col">Dev F1</th><th scope="col">Dev Intra F1</th><th scope="col">Dev Inter F1</th><th scope="col">Test IgnF1</th><th scope="col">Test F1</th></tr></thead>
        {% comment %}Two decimals as in the paper: JSON drops trailing zeros (59.0), so print the value ×100 with a decimal point.{% endcomment %}
        <tbody>{% for row in docred.rows %}<tr{% if row.ours %} class="is-ours"{% endif %}><th scope="row">{{ row.method }}</th><td class="is-text">{{ row.encoder }}</td>{% for key in keys %}{% assign v = row[key] %}<td>{% if v == nil %}—{% else %}{% assign c = v | times: 100 | round | append: '' %}{% assign n = c.size | minus: 2 %}{{ c | slice: 0, n }}.{{ c | slice: n, 2 }}{% endif %}</td>{% endfor %}</tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ docred | jsonify }}</script>
  </article>
  <article class="overview-card bio-card" data-bio-chart>
    <p class="overview-label">CDR and GDA · biomedical domain</p>
    <h3>FCDS leads on both biomedical datasets</h3>
    <div class="bio-grid">
      <div class="dot-chart"><p class="chart-fallback">On CDR, FCDS reaches 72.62 test F1; SagDRE is next at 71.80.</p></div>
      <div class="dot-chart"><p class="chart-fallback">On GDA, FCDS reaches 87.39 test F1; LARSON is next at 86.02.</p></div>
    </div>
    <p class="overview-caption">Test F1 (%) on CDR and GDA. LSR uses BERT; every other method uses SciBERT, and the SciBERT row is the SciBERT baseline. The paper’s table has no GDA result for SagDRE. <a href="{{ '/files/papers/fcds.pdf#page=7' | relative_url }}">Paper Table 3</a></p>
    <details class="chart-data">
      <summary>View data</summary>
      {% assign bio_keys = "cdr_f1,gda_f1" | split: "," %}
      <table>
        <thead><tr><th scope="col">Method</th><th scope="col">CDR</th><th scope="col">GDA</th></tr></thead>
        <tbody>{% for row in bio.rows %}<tr{% if row.ours %} class="is-ours"{% endif %}><th scope="row">{{ row.method }}{% if row.encoder != "" %}-{{ row.encoder }}{% endif %}</th>{% for key in bio_keys %}{% assign v = row[key] %}<td>{% if v == nil %}—{% else %}{% assign c = v | times: 100 | round | append: '' %}{% assign n = c.size | minus: 2 %}{{ c | slice: 0, n }}.{{ c | slice: n, 2 }}{% endif %}</td>{% endfor %}</tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ bio | jsonify }}</script>
  </article>
  <div class="card-pair">
    <article class="overview-card table-card">
      <p class="overview-label">Datasets</p>
      <h3>CDR and GDA have more sentences per document</h3>
      <div class="compact-table-wrap">
        <table class="compact-table">
          <thead><tr><th scope="col">Statistic</th><th scope="col">DocRED</th><th scope="col">CDR</th><th scope="col">GDA</th></tr></thead>
          <tbody>
            <tr><th scope="row"># Train</th><td>3053</td><td>500</td><td>23353</td></tr>
            <tr><th scope="row"># Dev</th><td>1000</td><td>500</td><td>5839</td></tr>
            <tr><th scope="row"># Test</th><td>1000</td><td>500</td><td>1000</td></tr>
            <tr><th scope="row"># Relations</th><td>96</td><td>2</td><td>2</td></tr>
            <tr><th scope="row">Avg. # sentences per doc</th><td>8.0</td><td>9.7</td><td>10.2</td></tr>
          </tbody>
        </table>
      </div>
      <p class="overview-caption">Statistics of the three benchmarks. <a href="{{ '/files/papers/fcds.pdf#page=6' | relative_url }}">Paper Table 1</a></p>
    </article>
    <article class="overview-card table-card">
      <p class="overview-label">Significance</p>
      <h3>All p-values are below 0.05</h3>
      <div class="compact-table-wrap">
        <table class="compact-table">
          <thead><tr><th scope="col">FCDS vs.</th><th scope="col">IgnF1</th><th scope="col">F1</th></tr></thead>
          <tbody>
            <tr><th scope="row">LSR</th><td>0.0146</td><td>0.0129</td></tr>
            <tr><th scope="row">ATLOP</th><td>0.0240</td><td>0.0213</td></tr>
            <tr><th scope="row">EIDER</th><td>0.0337</td><td>0.0313</td></tr>
            <tr><th scope="row">LARSON</th><td>0.0352</td><td>0.0341</td></tr>
            <tr><th scope="row">DREEAM</th><td>0.0470</td><td>0.0439</td></tr>
          </tbody>
        </table>
      </div>
      <p class="overview-caption">p-values of a two-sample t-test comparing FCDS with five methods on all datasets, with BERT embeddings on DocRED and SciBERT on CDR and GDA. <a href="{{ '/files/papers/fcds.pdf#page=7' | relative_url }}">Paper Table 4</a></p>
    </article>
  </div>
  <div class="takeaway"><span>Takeaway</span><p>On the DocRED test set with BERT-base, FCDS reaches 62.08 IgnF1, against 60.11 for SagDRE, which builds on a dependency graph, and 60.71 for LARSON, which uses constituency and dependency syntax separately.</p></div>
</section>

{% assign ablation = site.data.fcds_ablation %}
{% assign distance = site.data.fcds_distance %}
<section id="analysis" class="project-section">
  <h2>What each component contributes</h2>
  <p class="section-lede">We remove one component at a time and evaluate on the DocRED dev set. Using the two kinds of syntax separately, without the constituency tree enhancing the dependency graph, lowers F1 from 64.42 to 62.59; removing the dependency graph lowers it most, to 61.63.</p>
  <div class="card-pair">
    <article class="overview-card" data-ablation-chart>
      <p class="overview-label">Ablation · DocRED dev</p>
      <h3>Every variant scores below the full model</h3>
      <ul class="chart-legend" aria-label="Legend">
        <li><span class="chart-key chart-key--f1"></span>F1</li>
        <li><span class="chart-key chart-key--ign"></span>IgnF1</li>
      </ul>
      <div class="dot-chart"><p class="chart-fallback">The full model scores 64.42 F1 and 62.61 IgnF1; every ablated variant scores lower on both, down to 61.63 F1 without the dependency graph.</p></div>
      <p class="overview-caption">DocRED dev scores (%); dashed lines mark the full model. <em>Separate syntax</em> does not use the constituency tree to enhance the dependency graph; <em>w/o dependency graph</em> predicts from the constituency tree alone. <a href="{{ '/files/papers/fcds.pdf#page=8' | relative_url }}">Paper Table 5</a></p>
      <details class="chart-data">
        <summary>View data</summary>
        <table>
          <thead><tr><th scope="col">Variant</th><th scope="col">F1</th><th scope="col">IgnF1</th></tr></thead>
          <tbody>{% for row in ablation.rows %}<tr{% if forloop.first %} class="is-ours"{% endif %}><th scope="row">{{ row.variant }}</th><td>{{ row.f1 }}</td><td>{{ row.ign_f1 }}</td></tr>{% endfor %}</tbody>
        </table>
      </details>
      <script type="application/json">{{ ablation | jsonify }}</script>
    </article>
    <article class="overview-card" data-distance-chart>
      <p class="overview-label">Document node</p>
      <h3>Shorter average distance between entities</h3>
      <ul class="chart-legend" aria-label="Legend">
        <li><span class="chart-key chart-key--with"></span>With document node</li>
        <li><span class="chart-key chart-key--without"></span>Without</li>
      </ul>
      <div class="dot-chart"><p class="chart-fallback">With the document node, the average entity distance falls from 7.23 to 6.19 on DocRED, 6.44 to 5.96 on CDR, and 7.38 to 6.82 on GDA.</p></div>
      <p class="overview-caption">Entity distances in 600 randomly selected cases, with and without the document node. Dots mark the average and lines span the minimum to the maximum; numbers give the average ± standard deviation. <a href="{{ '/files/papers/fcds.pdf#page=9' | relative_url }}">Paper Table 6</a></p>
      <details class="chart-data">
        <summary>View data</summary>
        <table>
          <thead><tr><th scope="col">Dataset</th><th scope="col">Document node</th><th scope="col">Avg ± std</th><th scope="col">Max</th><th scope="col">Min</th></tr></thead>
          <tbody>{% for row in distance.rows %}<tr><th scope="row">{{ row.dataset }}</th><td>{% if row.document_node %}With{% else %}Without{% endif %}</td><td>{{ row.avg }} ± {{ row.std }}</td><td>{{ row.max }}</td><td>{{ row.min }}</td></tr>{% endfor %}</tbody>
        </table>
      </details>
      <script type="application/json">{{ distance | jsonify }}</script>
    </article>
  </div>
  <p class="analysis-note">In the learning curves on DocRED, CDR, and GDA, the weight η on the constituency score decreases from its initial value of 1.0. The paper reads this as the dependency graph playing the more vital role, possibly because it combines the features of the constituency tree and captures fine-grained information (<a href="{{ '/files/papers/fcds.pdf#page=7' | relative_url }}">paper Figure 4</a>).</p>
  <div class="case-block">
    <h3>Case study: when the shortest path misses the keyword</h3>
    <div class="card-pair">
      <article class="overview-card case-card">
        <p class="overview-label">Case 1 · DocRED</p>
        <h4>The path carries the relation</h4>
        <div class="case-text">
          <p>Yellow is a song by American singer</p>
          <p>The music video was released on 2014/02/14</p>
        </div>
        <ol class="case-path" aria-label="Shortest path between Yellow and 2014/02/14">
          <li><span class="node node--entity">Yellow</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node node--root">is</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node node--root">released</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node">on</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node node--entity">2014/02/14</span></li>
        </ol>
        <p class="case-caption">The dependency parser handles both sentences, and the shortest path keeps the keywords <q>released on</q>. With a path this short, simple sentence-level models can make the prediction.</p>
      </article>
      <article class="overview-card case-card">
        <p class="overview-label">Case 2 · DocRED</p>
        <h4>The path misses the keyword</h4>
        <div class="case-text">
          <p>Yellow is a song by American singer</p>
          <p>It was <mark>produced</mark> by Chppa Boi</p>
        </div>
        <ol class="case-path" aria-label="Shortest path between Yellow and Chppa Boi">
          <li><span class="node node--entity">Yellow</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node node--root">is</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node node--root">was</span></li><li><span class="case-arrow" aria-hidden="true">→</span><span class="node node--entity">Chppa Boi</span></li>
        </ol>
        <p class="case-caption">An inaccurate dependency parse leaves the keyword <mark>produced</mark> off the path, so the relation between the song and its author is hard to predict from it. This case motivates FCDS: the constituency tree aggregates the whole sentence toward its root, so the root on the path also carries the sentence’s information.</p>
      </article>
    </div>
    <ul class="chart-legend case-legend" aria-label="Node types">
      <li><span class="node-key node-key--entity"></span>Entity (mention node)</li>
      <li><span class="node-key node-key--root"></span>Sentence root</li>
      <li><span class="node-key"></span>Non-root token</li>
    </ul>
    <p class="overview-caption">Sentences and shortest paths from the paper’s case study (Figure 5). <a href="{{ '/files/papers/fcds-case-study-figure.pdf' | relative_url }}">Paper figure (PDF)</a></p>
  </div>
</section>
