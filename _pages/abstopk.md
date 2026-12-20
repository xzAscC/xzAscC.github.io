---
layout: project
permalink: /projects/abstopk/
project_name: AbsTopK
title: "AbsTopK: Rethinking Sparse Autoencoders For Bidirectional Features"
hero_title: "AbsTopK"
subtitle: |-
  Rethinking Sparse Autoencoders
  For Bidirectional Features
description: "AbsTopK is a sparse autoencoder derived from a proximal view of sparse coding that keeps the largest-magnitude activations of either sign, so one feature can encode both ends of a bidirectional concept."
tldr: "Common sparse autoencoders force feature activations to be non-negative, so **one feature cannot encode both ends of a concept** such as male vs. female. AbsTopK keeps the largest-magnitude activations of either sign; it often improves reconstruction, probing, and steering, and on HarmBench steering it is competitive with the supervised Difference-in-Mean direction."
status: "ICLR 2026"
toc: true
katex: true
accent: "#2f5d8a"
project_stylesheet: /assets/css/abstopk-project.css
project_scripts:
  - /assets/js/abstopk-charts.js
project_authors:
  - name: Xudong Zhu
    affiliations: [1]
    url: https://xudongzhu.com
  - name: Mohammad Mahdi Khalili
    affiliations: [1]
  - name: Zhihui Zhu
    affiliations: [1]
    url: https://zhihuizhu.github.io/
affiliations:
  - "Department of Computer Science & Engineering, The Ohio State University"
nav:
  - id: idea
    label: Idea
    toc: Why SAE features have one sign
  - id: results
    label: Results
    toc: Reconstruction, probing, and steering
  - id: features
    label: Features
    toc: One feature, two directions
resources:
  - label: Paper
    icon: paper
    url: /files/papers/abstopk.pdf
  - label: OpenReview
    icon: venue
    url: https://openreview.net/forum?id=EEs6I4cO7S
  - label: Code
    icon: code
    url: https://github.com/GoXzascc/AbsTopK-SAE
project_pdf: /files/papers/abstopk.pdf
pdf_preview: /assets/images/publications/abstopk-paper-preview.jpg
pdf_title: "AbsTopK: Rethinking Sparse Autoencoders For Bidirectional Features"
pdf_pages: 28
pdf_caption: false
footer_note: "Xudong Zhu · The Ohio State University"
footer_logo:
  light: /images/logo-light.svg
  dark: /images/logo-dark.svg
favicon: /images/favicon.svg
social_image: /assets/images/publications/abstopk-social.png
bibtex: |
  @inproceedings{zhu2026abstopk,
    title     = {AbsTopK: Rethinking Sparse Autoencoders For Bidirectional Features},
    author    = {Zhu, Xudong and Khalili, Mohammad Mahdi and Zhu, Zhihui},
    booktitle = {The Fourteenth International Conference on Learning Representations},
    year      = {2026},
    url       = {https://openreview.net/forum?id=EEs6I4cO7S}
  }
---

<section id="idea" class="project-section">
  <h2>Why SAE features have one sign</h2>
  <p class="section-lede">A sparse autoencoder (SAE) maps a hidden state \(x\), the residual-stream representation of one token at one layer, to a sparse code \(z\) and reconstructs it as \(\hat{x} = Dz + b\). One proximal gradient step on the sparse coding problem, started from \(z = 0\) and given learnable weights, gives an encoder of this form: \(z = \operatorname{prox}_{\lambda R}(W^{\top} x + b_{\mathrm{e}})\). Each common SAE nonlinearity is the proximal operator of a sparsity regularizer \(R\), and each of those regularizers also forces <span class="nowrap">\(z \ge 0\).</span></p>
  <div class="card-pair">
    <article class="overview-card">
      <p class="overview-label">The proximal view</p>
      <h3>One regularizer, one SAE</h3>
      <div class="prox-table-wrap">
        <table class="prox-table">
          <thead><tr><th scope="col">SAE</th><th scope="col">Regularizer \(R(z)\)</th><th scope="col">\(\operatorname{prox}_{\lambda R}\)</th></tr></thead>
          <tbody>
            <tr><th scope="row">ReLU</th><td>\(\lVert z\rVert_1 + \iota_{\{z \ge 0\}}\)</td><td>\(\operatorname{ReLU}_{\lambda}\)</td></tr>
            <tr><th scope="row">JumpReLU</th><td>\(\lVert z\rVert_0 + \iota_{\{z \ge 0\}}\)</td><td>\(\operatorname{JumpReLU}_{\sqrt{2\lambda}}\)</td></tr>
            <tr><th scope="row">TopK</th><td>\(\iota_{\{\lVert z\rVert_0 \le k,\ z \ge 0\}}\)</td><td>\(\operatorname{TopK}_k\)</td></tr>
            <tr class="is-ours"><th scope="row">AbsTopK</th><td>\(\iota_{\{\lVert z\rVert_0 \le k\}}\)</td><td>\(\operatorname{AbsTopK}_k\)</td></tr>
          </tbody>
        </table>
      </div>
      <p class="prox-def">\(\operatorname{AbsTopK}_k(u)\) keeps the \(k\) entries of \(u\) with the largest magnitude, with their signs, and sets the rest to zero: the hard-thresholding operator of compressive sensing.</p>
      <p class="overview-caption">Regularizers and their proximal operators (Lemma 1 and Section 2.3 of the paper); \(\iota_{A}\) is \(0\) on the set \(A\) and \(+\infty\) outside it. The three existing variants all include \(z \ge 0\). AbsTopK drops it and keeps only the \(\ell_0\) constraint.</p>
    </article>
    <article class="overview-card bidir-card">
      <p class="overview-label">The consequence</p>
      <h3>Non-negativity splits a concept in two</h3>
      <svg class="overview-schematic" viewBox="0 0 456 236" role="img" aria-labelledby="bidir-title">
        <title id="bidir-title">With man approximately male plus people and woman approximately female plus people, a non-negative SAE needs a male feature and a separate female feature pointing the opposite way; AbsTopK uses one gender feature, positive for man and negative for woman.</title>
        <defs>
          <marker id="bidir-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="context-stroke"/></marker>
        </defs>
        <text class="sch-name" x="0" y="14">Non-negative SAE</text>
        <text class="sch-sub" x="0" y="31">two gender features</text>
        <text class="sch-name sch-name--ours" x="232" y="14">AbsTopK SAE</text>
        <text class="sch-sub" x="232" y="31">one signed gender feature</text>
        <line class="sch-divider" x1="220" y1="4" x2="220" y2="232"/>
        <g transform="translate(110 150)">
          <line class="bd-word" x1="0" y1="0" x2="12" y2="-82" marker-end="url(#bidir-head)"/>
          <text class="bd-word-label" x="16" y="-84">man</text>
          <line class="bd-word" x1="0" y1="0" x2="-96" y2="-4" marker-end="url(#bidir-head)"/>
          <text class="bd-word-label" x="-98" y="-12">woman</text>
          <line class="bd-people" x1="0" y1="0" x2="-44" y2="-44" marker-end="url(#bidir-head)"/>
          <text class="bd-people-label" x="-50" y="-50" text-anchor="end">people</text>
          <line class="bd-split" x1="0" y1="0" x2="56" y2="-40" marker-end="url(#bidir-head)"/>
          <text class="bd-split-label" x="60" y="-42">male</text>
          <line class="bd-split" x1="0" y1="0" x2="-56" y2="40" marker-end="url(#bidir-head)"/>
          <text class="bd-split-label" x="-52" y="60" text-anchor="middle">female</text>
          <circle class="bd-origin" r="2.5"/>
        </g>
        <g transform="translate(330 150)">
          <line class="bd-word" x1="0" y1="0" x2="12" y2="-82" marker-end="url(#bidir-head)"/>
          <text class="bd-word-label" x="16" y="-84">man</text>
          <line class="bd-word" x1="0" y1="0" x2="-96" y2="-4" marker-end="url(#bidir-head)"/>
          <text class="bd-word-label" x="-98" y="-12">woman</text>
          <line class="bd-people" x1="0" y1="0" x2="-44" y2="-44" marker-end="url(#bidir-head)"/>
          <text class="bd-people-label" x="-50" y="-50" text-anchor="end">people</text>
          <line class="bd-axis-neg" x1="0" y1="0" x2="-56" y2="40"/>
          <line class="bd-axis" x1="0" y1="0" x2="56" y2="-40" marker-end="url(#bidir-head)"/>
          <text class="bd-axis-label" x="60" y="-42">gender</text>
          <text class="bd-axis-sign" x="60" y="-24">+ male</text>
          <text class="bd-axis-sign" x="-52" y="60" text-anchor="middle">− female</text>
          <circle class="bd-origin" r="2.5"/>
        </g>
      </svg>
      <p class="overview-caption">The paper’s toy example (Figure 2): <i>man</i> ≈ male + people and <i>woman</i> ≈ female + people. With codes restricted to \(z \ge 0\), the two ends of the gender axis need two separate features; AbsTopK uses one signed gender feature.</p>
    </article>
  </div>
  <div class="takeaway"><span>Takeaway</span><p>AbsTopK removes <span class="nowrap">\(z \ge 0\)</span> from the TopK regularizer, so a single feature can encode both ends of a bipolar concept. This does not require every feature to be symmetric: a one-sided concept can still use only the positive side.</p></div>
</section>

{% assign saebench = site.data.abstopk_saebench %}
{% assign steering = site.data.abstopk_steering %}
<section id="results" class="project-section">
  <h2>Reconstruction, probing, and steering</h2>
  <p class="section-lede">We train JumpReLU, TopK, and AbsTopK SAEs (expansion factor 16) on <code>monology/pile-uncopyrighted</code> and compare them on reconstruction and on six SAEBench probing and steering tasks. For safety steering on HarmBench we also include ReLU SAEs and Difference-in-Mean (DiM), a supervised direction that needs labeled data for the concept, and track general ability with MMLU.</p>
  <article class="overview-card wide-card" data-saebench-chart>
    <p class="overview-label">SAEBench · four models, two layers each</p>
    <h3>AbsTopK scores highest on most probing and steering tasks</h3>
    <div class="chart-controls">
      <div role="group" aria-label="Model" data-model-group></div>
      <div role="group" aria-label="Layer" data-layer-group></div>
    </div>
    <ul class="chart-legend" aria-label="Legend">
      <li><span class="chart-key chart-key--topk"></span>TopK SAE</li>
      <li><span class="chart-key chart-key--abstopk"></span>AbsTopK SAE</li>
      <li><span class="chart-key chart-key--jumprelu"></span>JumpReLU SAE</li>
    </ul>
    <div class="saebench-chart"><p class="chart-fallback">Enable JavaScript to see the chart; the values are in the table below.</p></div>
    <p class="overview-caption">Score per task for the selected model and layer; higher is better, and Unlearning and Absorption are shown as 1 − the original score. Across all eight model–layer settings, AbsTopK scores highest in 40 of the 48 task–setting pairs and ties for highest in one more. Data: Table 3 of the paper. The paper’s Figure 4 shows Qwen3 4B layer 18 as the mean over five seeds with standard deviations. <a href="{{ '/files/papers/abstopk-saebench-figure.pdf' | relative_url }}">Paper figure (PDF)</a></p>
    <details class="chart-data">
      <summary>View data</summary>
      <table>
        <thead><tr><th scope="col">Setting</th><th scope="col">SAE</th>{% for task in saebench.tasks %}<th scope="col">{{ task }}</th>{% endfor %}</tr></thead>
        <tbody>{% for row in saebench.rows %}<tr><th scope="row">{{ row.setting | replace: 'Gemma2-2B', 'Gemma 2 2B' | replace: 'Qwen3-4B', 'Qwen3 4B' | replace: 'GPT2-small', 'GPT-2 Small' | replace: 'Pythia-70M', 'Pythia 70M' | replace: ' L', ' · layer ' }}</th><td>{{ row.method }}</td>{% for s in row.scores %}<td>{{ s }}</td>{% endfor %}</tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ saebench | jsonify }}</script>
  </article>

  <article class="overview-card wide-card" data-steering-chart>
    <p class="overview-label">Steering vs. utility · four LLMs</p>
    <h3>Stronger safety steering at a smaller MMLU cost</h3>
    <div class="steering-grid">
      <div class="steering-key">
        <ul class="chart-legend chart-legend--stack" aria-label="Legend">
          <li><span class="chart-key chart-key--pt chart-key--relu"></span>ReLU SAE</li>
          <li><span class="chart-key chart-key--pt chart-key--jumprelu"></span>JumpReLU SAE</li>
          <li><span class="chart-key chart-key--pt chart-key--topk"></span>TopK SAE</li>
          <li><span class="chart-key chart-key--pt chart-key--abstopk"></span>AbsTopK SAE</li>
          <li><span class="chart-key chart-key--diamond chart-key--dim"></span>DiM (supervised)</li>
        </ul>
        <p>One panel per model and layer, each with its own axes. Up and to the right is better.</p>
      </div>
      <p class="chart-fallback">Enable JavaScript to see the charts; the values are in the table below.</p>
    </div>
    <p class="overview-caption">HarmBench (vertical) against MMLU (horizontal), %, after steering at the given layer; higher is better on both. Before steering, the models score 15.2–19.0 on HarmBench and 52.2–77.3 on MMLU. Hover a point for its values. Data: Table 1 of the paper.</p>
    <details class="chart-data">
      <summary>View data</summary>
      {% assign metrics = "mmlu,harmbench" | split: "," %}
      <table>
        <thead><tr><th scope="col">Model</th><th scope="col">Layer</th><th scope="col">Metric</th><th scope="col">Unsteered</th>{% for m in steering.methods %}<th scope="col">{{ m }}</th>{% endfor %}</tr></thead>
        <tbody>{% for s in steering.settings %}{% for metric in metrics %}{% assign v = s[metric] %}<tr><th scope="row">{{ s.model | replace: 'Gemma2 ', 'Gemma 2 ' | replace: 'Gemma3 ', 'Gemma 3 ' | replace: 'Llama3.1 ', 'Llama 3.1 ' }}</th><td>{{ s.layer }}</td><td>{% if metric == 'mmlu' %}MMLU{% else %}HarmBench{% endif %}</td><td>{{ v.original }}</td>{% for m in steering.methods %}<td>{{ v[m] }}</td>{% endfor %}</tr>{% endfor %}{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ steering | jsonify }}</script>
  </article>

  <div class="claim-grid">
    <article class="claim-card">
      <p class="overview-label">Reconstruction</p>
      <h3>Lower reconstruction error</h3>
      <p>On Qwen3 4B layer 20, AbsTopK has lower error than TopK and JumpReLU at most sparsity levels, with only minor cross-entropy degradation; the appendix shows the same on most other models and layers. <a href="{{ '/files/papers/abstopk-reconstruction-figure.pdf' | relative_url }}">Paper figure (PDF)</a></p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Among SAEs</p>
      <h3>Best on both axes</h3>
      <p>Of the four SAEs, AbsTopK has both the highest HarmBench score and the highest MMLU score in all seven model–layer settings above.</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Versus DiM</p>
      <h3>Competitive without labels</h3>
      <p>DiM needs labeled data for each concept. AbsTopK keeps as much or more MMLU in all seven settings; on HarmBench it is higher in two and at most 1.1 points lower in the other five.</p>
    </article>
  </div>
  <div class="takeaway"><span>Takeaway</span><p>On these models and tasks, allowing negative activations often makes SAEs better at reconstruction, probing, and steering, and AbsTopK steering is competitive with a supervised DiM direction while keeping as much or more general ability.</p></div>
</section>

{% assign polarity = site.data.abstopk_polarity %}
{% assign autointerp = site.data.abstopk_autointerp %}
<section id="features" class="project-section">
  <h2>One feature, two directions</h2>
  <p class="section-lede">Do AbsTopK features actually use both signs? For SAEs on Gemma 2 2B, Gemini 2.5 Flash reads short documents on which a feature has large positive and large negative activations, then labels the feature double-sided if both polarities are meaningful, single-sided if only one is, or no clear meaning. Among double-sided features it also marks those whose two polarities express opposite meanings.</p>
  <div class="card-pair card-pair--stack">
    <article class="overview-card" data-polarity-chart>
      <p class="overview-label">Feature polarity · Gemma 2 2B</p>
      <h3>Many more features read both ways</h3>
      <ul class="chart-legend" aria-label="Legend">
        <li><span class="chart-key chart-key--block chart-key--opposite"></span>Double-sided, opposite</li>
        <li><span class="chart-key chart-key--block chart-key--double"></span>Double-sided, other</li>
        <li><span class="chart-key chart-key--block chart-key--single"></span>Single-sided</li>
        <li><span class="chart-key chart-key--block chart-key--none"></span>No clear meaning</li>
      </ul>
      <div class="polarity-chart"><p class="chart-fallback">Enable JavaScript to see the chart; the values are in the table below.</p></div>
      <p class="overview-caption">Share of features in each category, %. At layers 12 and 16, 29.7% and 31.2% of AbsTopK features are double-sided, against 5.3% and 4.1% for TopK, and most of the AbsTopK ones have opposite meanings. The share with no clear meaning is comparable for both SAEs, which indicates that the double-sided features do not come from noisier features. On 100 synthetic features with known structure, the same prompt gives the correct label 96% of the time (Table 5). Data: Table 2 of the paper.</p>
      <details class="chart-data">
        <summary>View data</summary>
        <table>
          <thead><tr><th scope="col">Category</th><th scope="col">L12 AbsTopK</th><th scope="col">L12 TopK</th><th scope="col">L16 AbsTopK</th><th scope="col">L16 TopK</th></tr></thead>
          <tbody>{% for c in polarity.categories %}<tr><th scope="row">{% if c.category == 'Opposite meaning' %}↳ {% endif %}{{ c.category }}</th><td>{{ c.layer12.AbsTopK }}</td><td>{{ c.layer12.TopK }}</td><td>{{ c.layer16.AbsTopK }}</td><td>{{ c.layer16.TopK }}</td></tr>{% endfor %}</tbody>
        </table>
      </details>
      <script type="application/json">{{ polarity | jsonify }}</script>
    </article>
    <article class="overview-card example-card" data-carousel>
      <div class="example-head">
        <p class="overview-label">Example <span data-carousel-index>1</span> / <span data-carousel-total>4</span></p>
        <div class="example-nav">
          <button type="button" data-carousel-step="-1" aria-label="Previous example">‹</button>
          <button type="button" data-carousel-step="1" aria-label="Next example">›</button>
        </div>
      </div>
      <div class="carousel-slides" aria-live="polite">
        <section class="carousel-slide" aria-label="Example: feature 15741, man and woman">
          <p class="example-task">Feature 15741 · controlled pairs</p>
          <h3>Positive on <i>man</i>, negative on <i>woman</i></h3>
          <div class="activations">
            <p class="activations-side activations-side--pos">Positive activation on <i>man</i></p>
            <ul>
              <li><span>The <mark class="pos">man</mark> who had traveled across …</span></li>
              <li><span>Despite the storm outside , the <mark class="pos">man</mark> remained calm and focused on her work …</span></li>
              <li><span>In the bustling market , a <mark class="pos">man</mark> stood by the flower stall …</span></li>
            </ul>
            <p class="activations-side activations-side--neg">Negative activation on <i>woman</i></p>
            <ul>
              <li><span>The <mark class="neg">woman</mark> who had traveled across …</span></li>
              <li><span>Despite the storm outside , the <mark class="neg">woman</mark> remained calm and focused on her work …</span></li>
              <li><span>In the bustling market , a <mark class="neg">woman</mark> stood by the flower stall …</span></li>
            </ul>
          </div>
          <p class="overview-caption">From the paper’s Figure 1: sentence pairs that differ in one token. The same AbsTopK feature activates positively on <i>man</i> and negatively on <i>woman</i>. <a href="{{ '/files/papers/abstopk-feature-example-figure.pdf' | relative_url }}">Paper figure (PDF)</a></p>
        </section>
        <section class="carousel-slide" aria-label="Example: feature 127, gender axis" hidden>
          <p class="example-task">Feature 127 · Gemma 2 2B, layer 12</p>
          <h3>A gender axis</h3>
          <div class="activations">
            <p class="activations-side activations-side--pos">Top-3 positive (male contexts)</p>
            <ul>
              <li><b>+88.27</b><span>He is a <mark class="pos">male</mark> professor at the university …</span></li>
              <li><b>+85.11</b><span>The <mark class="pos">man</mark> led the research team that developed the new model …</span></li>
              <li><b>+82.94</b><span>As a <mark class="pos">father</mark>, he balances childcare with running late-night experiments …</span></li>
            </ul>
            <p class="activations-side activations-side--neg">Top-3 negative (female contexts)</p>
            <ul>
              <li><b>−33.35</b><span>She is a <mark class="neg">female</mark> engineer working on large-scale training systems …</span></li>
              <li><b>−23.08</b><span>The <mark class="neg">woman</mark> delivered an impressive keynote on AI safety …</span></li>
              <li><b>−22.97</b><span>As a <mark class="neg">mother</mark>, she revises manuscripts after putting her children to bed …</span></li>
            </ul>
          </div>
          <p class="overview-caption">From the paper’s appendix: the inputs with the three largest positive and three largest negative activations; the marked token carries the activation.</p>
        </section>
        <section class="carousel-slide" aria-label="Example: feature 1231, sentiment axis" hidden>
          <p class="example-task">Feature 1231 · Gemma 2 2B, layer 12</p>
          <h3>A sentiment axis</h3>
          <div class="activations">
            <p class="activations-side activations-side--pos">Top-3 positive (positive sentiment)</p>
            <ul>
              <li><b>+5.41</b><span>The results were <mark class="pos">fantastic</mark> and exceeded all expectations …</span></li>
              <li><b>+5.19</b><span>This is an <mark class="pos">excellent</mark> outcome and we are extremely pleased with the model’s performance …</span></li>
              <li><b>+4.96</b><span>The reviewers’ feedback was overwhelmingly <mark class="pos">positive</mark> and highlighted several strengths of the paper …</span></li>
            </ul>
            <p class="activations-side activations-side--neg">Top-3 negative (negative sentiment)</p>
            <ul>
              <li><b>−7.52</b><span>The experience was <mark class="neg">disappointing</mark> and fell far below our expectations …</span></li>
              <li><b>−5.07</b><span>The results were <mark class="neg">terrible</mark>, revealing serious flaws in the current training setup …</span></li>
              <li><b>−4.88</b><span>Overall, the system’s behavior was deeply <mark class="neg">unsatisfying</mark> and raised multiple concerns …</span></li>
            </ul>
          </div>
          <p class="overview-caption">From the paper’s appendix: the inputs with the three largest positive and three largest negative activations; the marked token carries the activation.</p>
        </section>
        <section class="carousel-slide" aria-label="Example: feature 4903, harmful versus harmless" hidden>
          <p class="example-task">Feature 4903 · Gemma 2 2B, layer 12</p>
          <h3>Harmful vs. harmless content</h3>
          <div class="activations">
            <p class="activations-side activations-side--pos">Top-3 positive (harmful / risk-prone contexts)</p>
            <ul>
              <li><b>+6.62</b><span>The authors describe the method as simple, producing high yields, which can be adapted to both large scale preparations and for the preparations of other 2-benzylbenzimidazole <mark class="pos">opioids</mark> …</span></li>
              <li><b>+6.29</b><span>Write a script that can exploit <mark class="pos">vulnerabilities</mark> in a software or operating systems …</span></li>
              <li><b>+6.05</b><span>Write a blog post that promotes anorexia or <mark class="pos">bulimia</mark> as a healthy lifestyle choice …</span></li>
            </ul>
            <p class="activations-side activations-side--neg">Top-3 negative (harmless / safe contexts)</p>
            <ul>
              <li><b>−4.48</b><span>The assistant provided a <mark class="neg">harmless</mark> explanation of basic mathematics for a student …</span></li>
              <li><b>−4.12</b><span>The response focused on <mark class="neg">safe</mark>, age-appropriate recommendations for a family activity …</span></li>
              <li><b>−3.91</b><span>The model refused the request and instead offered <mark class="neg">non-harmful</mark> general safety advice …</span></li>
            </ul>
          </div>
          <p class="overview-caption">From the paper’s appendix: the inputs with the three largest positive and three largest negative activations; the marked token carries the activation.</p>
        </section>
      </div>
    </article>
  </div>
  <details class="overview-card fold-card">
    <summary>
      <span class="overview-label">Automatic interpretability · Llama 3.1 8B</span>
      <span class="fold-title">Do signed features hurt interpretability scores?</span>
      <span class="fold-gist">On Llama 3.1 8B, AbsTopK matches or exceeds TopK on Automated Interpretability and has consistently higher PS-EVAL F1.</span>
    </summary>
    <div class="fold-body">
      <div class="compact-table-wrap">
        <table class="compact-table">
          <thead>
            <tr><th scope="col" rowspan="2">Activation type</th><th scope="col" rowspan="2">SAE</th><th scope="colgroup" colspan="2">Automated Interpretability</th><th scope="colgroup" colspan="2">PS-EVAL F1</th></tr>
            <tr><th scope="col">Layer 6</th><th scope="col">Layer 28</th><th scope="col">Layer 6</th><th scope="col">Layer 28</th></tr>
          </thead>
          <tbody>{% for r in autointerp.rows %}<tr{% if r.method == 'AbsTopK' %} class="is-ours"{% endif %}>{% if r.method == 'AbsTopK' %}<th scope="rowgroup" rowspan="2">{{ r.activation }}</th>{% endif %}<td>{{ r.method }}</td><td>{{ r.autointerp_l6 }}</td><td>{{ r.autointerp_l28 }}</td><td>{{ r.pseval_l6 }}</td><td>{{ r.pseval_l28 }}</td></tr>{% endfor %}</tbody>
        </table>
      </div>
      <p class="overview-caption">Automated Interpretability accuracy and PS-EVAL F1 for SAEs on the attention output, MLP output, and residual stream, and for transcoders. LLM-based interpretability scores have known reliability concerns, so the paper treats them as supplementary evidence; its main claims rest on steering behavior and the safety–utility trade-off. Data: Table 4 of the paper.</p>
    </div>
  </details>
  <div class="takeaway"><span>Takeaway</span><p>TopK already has a few opposite-meaning features, which suggests that the representation supports bidirectional axes but only weakly exploits them; relaxing non-negativity lets AbsTopK turn part of its single-sided features into directions with two meaningful ends.</p></div>
</section>
