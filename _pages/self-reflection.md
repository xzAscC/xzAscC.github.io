---
layout: project
permalink: /projects/self-reflection/
project_name: Self-Reflection
title: "Probing and Controlling Self-Reflection in Language Models"
hero_title: "From Emergence to Control"
subtitle: "Probing and Controlling Self-Reflection in Language Models"
description: "Self-reflection already emerges, albeit rarely, in pretrained language models, and a self-reflection vector in activation space can enhance or suppress it to trade reasoning accuracy against computation without additional training."
tldr: "Self-reflection is not exclusive to RLVR fine-tuned models: it **already emerges, albeit rarely, in pretrained models**, whose hidden states separate reflective from non-reflective contexts. A self-reflection vector built from those states turns reflection up to improve accuracy or down to reduce computation, without additional training."
status: "TMLR 2026"
toc: true
katex: true
accent: "#3f6b4a"
project_stylesheet: /assets/css/self-reflection-project.css
project_scripts:
  - /assets/js/self-reflection-charts.js
project_authors:
  - name: Xudong Zhu
    affiliations: [1]
    url: https://xudongzhu.com
  - name: Jiachen Jiang
    affiliations: [1]
  - name: Mohammad Mahdi Khalili
    affiliations: [1]
  - name: Zhihui Zhu
    affiliations: [1]
    url: https://zhihuizhu.github.io/
affiliations:
  - Department of Computer Science & Engineering, The Ohio State University
nav:
  - id: emergence
    label: Emergence
    toc: Reflection before RLVR
  - id: control
    label: Control
    toc: A vector that controls reflection
  - id: analysis
    label: Analysis
    toc: What the vector captures
resources:
  - label: Paper
    icon: paper
    url: /files/papers/self-reflection.pdf
  - label: OpenReview
    icon: paper
    url: https://openreview.net/forum?id=AwVIfBZwy0
  - label: arXiv
    icon: arxiv
    url: https://arxiv.org/abs/2506.12217
  - label: Code
    icon: code
    url: https://github.com/xzAscC/ProbingReflection
project_pdf: /files/papers/self-reflection.pdf
pdf_preview: /assets/images/publications/self-reflection-paper-preview.jpg
pdf_title: Probing and Controlling Self-Reflection in Language Models
pdf_pages: 18
pdf_caption: false
footer_note: "Xudong Zhu · The Ohio State University"
footer_logo:
  light: /images/logo-light.svg
  dark: /images/logo-dark.svg
favicon: /images/favicon.svg
social_image: /assets/images/publications/self-reflection-social.png
bibtex: |
  @article{zhu2026probing,
    title   = {Probing and Controlling Self-Reflection in Language Models},
    author  = {Xudong Zhu and Jiachen Jiang and Mohammad Mahdi Khalili and Zhihui Zhu},
    journal = {Transactions on Machine Learning Research},
    issn    = {2835-8856},
    year    = {2026},
    url     = {https://openreview.net/forum?id=AwVIfBZwy0},
    note    = {}
  }
---

{% assign prefix = site.data['self-reflection_prefix'] %}
{% assign main = site.data['self-reflection_main'] %}
{% assign controls = site.data['self-reflection_controls'] %}
{% assign analysis = site.data['self-reflection_analysis'] %}
<section id="emergence" class="project-section">
  <h2>Reflection before RLVR</h2>
  <p class="section-lede">Self-reflection is a model’s ability to revisit, evaluate, and revise its own reasoning. Models fine-tuned with reinforcement learning with verifiable rewards (RLVR) show it often, but is it a new behavior induced by RLVR, or does it already emerge during pretraining? An LLM judge labels a response as genuine self-reflection only when the model meaningfully checks, corrects, or re-derives earlier reasoning, not merely when it writes “wait”. On MATH500 the pretrained Qwen2.5 reflects spontaneously in only about 0.6% of cases.</p>
  <div class="card-pair">
    <article class="overview-card probe-card">
      <p class="overview-label">Reflection-Inducing Probing</p>
      <h3>Give the pretrained model the fine-tuned model’s reasoning</h3>
      <div class="probe-diagram" role="img" aria-label="The fine-tuned model answers a question with pre-reflection reasoning, a reflection token such as wait, and post-reflection reasoning. The pre-reflection reasoning is copied into the pretrained model's input, and we check whether the pretrained model then produces a reflection at the same point.">
        <span class="probe-head">Fine-tuned</span><span></span><span class="probe-head">Pretrained</span>
        <span class="probe-chip">question \(q\)</span><span></span><span class="probe-chip">question \(q\)</span>
        <span class="probe-chip probe-chip--pre">pre-reflection \(r_1\)</span><span class="probe-arrow" aria-hidden="true">→</span><span class="probe-chip probe-chip--pre">\(r_1\), copied</span>
        <span class="probe-chip probe-chip--wait">“wait”</span><span></span><span class="probe-chip probe-chip--ask">reflects?</span>
        <span class="probe-chip">post-reflection \(r_2\)</span><span></span><span></span>
      </div>
      <p class="probe-text">Both models now work from similar reasoning contexts, which isolates the capacity to reflect from general reasoning ability. With this probe, Qwen2.5’s self-reflection rate rises <strong>from 0.6% to 38.9%</strong>, though it stays below the fine-tuned model, which reflects almost always.</p>
    </article>
    <article class="overview-card" data-prefix-chart>
      <p class="overview-label">Prefix controls</p>
      <h3>Length or style alone does not trigger it</h3>
      <div class="prefix-chart"><p class="duration-chart__fallback">Enable JavaScript to see the chart; the values are in the table below. The reflective prefix raises the reflection rate to 38.9%, while length-matched, style-matched and shuffled prefixes give almost none.</p></div>
      <p class="overview-caption">Judge-labeled reflection rate and accuracy (%) on MATH500 for the prompt without a prefix and five prefix variants. Rewritten: another LLM rewrites the reflective prefix, keeping its final ten tokens. Length-matched: a non-reflective prefix of comparable length. Style-matched: explicit reflection-inducing content removed, including the final ten tokens. Shuffled: the reflective prefix in random order. Paper Table 9.</p>
      <details class="chart-data">
        <summary>View data</summary>
        <table>
          <thead><tr><th scope="col">Prefix</th><th scope="col">Reflection rate</th><th scope="col">Accuracy</th></tr></thead>
          <tbody>{% for row in prefix.rows %}<tr><th scope="row">{{ row.prefix | replace: 'Original', 'No prefix' | replace: 'Len.-matched', 'Length-matched' }}</th><td>{{ row.reflection_rate }}</td><td>{{ row.accuracy }}</td></tr>{% endfor %}</tbody>
        </table>
      </details>
      <script type="application/json">{{ prefix | jsonify }}</script>
    </article>
  </div>
  <article class="overview-card example-card" data-carousel>
    <div class="example-head">
      <p class="overview-label">Example <span data-carousel-index>1</span> / <span data-carousel-total>2</span></p>
      <div class="example-nav">
        <button type="button" data-carousel-step="-1" aria-label="Previous example">‹</button>
        <button type="button" data-carousel-step="1" aria-label="Next example">›</button>
      </div>
    </div>
    <div class="carousel-slides" aria-live="polite">
      <section class="carousel-slide" aria-label="Example: a pretrained model checks its answer">
        <p class="example-task">Qwen2.5-7B · pretrained</p>
        <h3>A pretrained model checks its own answer</h3>
        <div class="transcript">
          <div class="turn"><span class="transcript-role transcript-role--model">Response</span><p>We need to convert the rectangular coordinate point \((0,3)\) into polar coordinates.</p></div>
          <div class="turn"><span></span><p class="transcript-omitted">⋯ reasoning omitted ⋯</p></div>
          <div class="turn"><span></span><p>The point \((0,3)\) has \(x=0\) and \(y>0\), so it lies on the positive \(y\)-axis. The angle from the positive \(x\)-axis to the positive \(y\)-axis is \(\frac{\pi}{2}\). Therefore, the angle should be \(\theta=\frac{\pi}{2}\).</p></div>
          <div class="turn"><span></span><p><mark>Let me check that carefully.</mark> If the polar coordinates are \(\left(3,\frac{\pi}{2}\right)\), then converting back to rectangular coordinates should give the original point.</p></div>
          <div class="turn"><span></span><p class="transcript-omitted">⋯ reasoning omitted ⋯</p></div>
          <div class="turn"><span></span><p>So the rectangular coordinates become \((0,3)\), which exactly matches the original point.</p></div>
          <div class="turn"><span></span><p class="transcript-omitted">⋯ reasoning omitted ⋯</p></div>
          <div class="turn"><span></span><p>Therefore, the polar coordinates of the point \((0,3)\) are \(\boxed{\left(3,\frac{\pi}{2}\right)}\).</p></div>
        </div>
        <p class="overview-caption">The paper’s representative self-reflection example from Qwen2.5-7B (response abridged). The highlighted phrase marks where the model explicitly checks its own intermediate answer, the behavior labeled as self-reflection.</p>
      </section>
      <section class="carousel-slide" aria-label="Example: reflection onset tokens across models" hidden>
        <p class="example-task">Seven models · MATH500</p>
        <h3>Different models, overlapping cues</h3>
        <ul class="onset-list">
          <li><span class="onset-model">DeepSeek-R1-1.5B</span><code>wait</code><q>Wait, that cannot be right because I double-counted ...</q></li>
          <li><span class="onset-model">DeepSeek-R1-7B</span><code>wait</code><q>Wait, let me re-check the sign here ...</q></li>
          <li><span class="onset-model">OLMo2-13B</span><code>But</code><q>But this step assumes independence, which is not valid ...</q></li>
          <li><span class="onset-model">OLMo3-7B-Think</span><code>hold</code><q>Hold on, I should recompute from the definition ...</q></li>
          <li><span class="onset-model">Qwen2.5-1.5B</span><code>wait</code><q>Wait, I need to verify whether the carry term is correct ...</q></li>
          <li><span class="onset-model">Qwen2.5-7B</span><code>hmm</code><q>Hmm, that earlier conclusion does not follow from the equation ...</q></li>
          <li><span class="onset-model">Llama 3.1-8B</span><code>wait</code><q>Wait, I made an invalid simplification in the previous step ...</q></li>
        </ul>
        <p class="overview-caption">For each model, one reflection token identified by the judge and a short supporting quote from a response labeled genuine self-reflection (paper Table 5). Each model’s five most frequent onset tokens are not identical but overlap substantially; <code>wait</code> and <code>actually</code> recur across model families (paper Table 6).</p>
      </section>
    </div>
  </article>
  <div class="claim-grid">
    <article class="claim-card">
      <p class="overview-label">Hidden states</p>
      <h3>Reflective states separate cleanly</h3>
      <p>A linear SVM tells reflection-inducing tokens, the last token before a reflection, from non-reflection-inducing tokens of the same surface form with over 99% test accuracy at every layer, in both DeepSeek-R1-Distill-Qwen-1.5B and Qwen2.5-1.5B.</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Pretrained models</p>
      <h3>Encoded even where it is rare</h3>
      <p>The separation also holds in the pretrained Qwen2.5-1.5B, which produces very few explicit self-reflection tokens. This supports the claim that self-reflection is encoded internally even in models that rarely express it overtly.</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Controls</p>
      <h3>Not merely syntax or length</h3>
      <p>On DeepSeek-R1-7B, probes for question vs. statement and for long vs. short responses stay close to chance across layers, unlike the near-perfect self-reflection probe.</p>
    </article>
  </div>
  <div class="takeaway"><span>Takeaway</span><p>Self-reflection is not solely acquired through fine-tuning: it already emerges, albeit rarely, in pretrained models, and their hidden states distinguish reflective from non-reflective contexts.</p></div>
</section>

<section id="control" class="project-section">
  <h2>A vector that controls reflection</h2>
  <p class="section-lede">Because reflective and non-reflective states separate so clearly, their difference gives a direction. At layer \(\ell\), we average the hidden states of 100 reflection-inducing and 100 non-reflection-inducing tokens and take the difference of the two means. Steering along it during inference then turns self-reflection up or down, in both pretrained and fine-tuned models.</p>
  <div class="method-pair">
    <div>
      <span>Self-reflection vector</span>
      <p class="claim-math">\[v^{(\ell)} = \mu^{(\ell)}_{\text{reflect}} - \mu^{(\ell)}_{\text{non-reflect}}\]</p>
      <p>\(\mu^{(\ell)}_{\text{reflect}}\) and \(\mu^{(\ell)}_{\text{non-reflect}}\): mean layer-\(\ell\) hidden states of reflection-inducing and non-reflection-inducing tokens.</p>
    </div>
    <div>
      <span>Intervention</span>
      <p class="claim-math">\[\hat{h}^{(\ell)} = h^{(\ell)} + \alpha\, \langle h^{(\ell)}, v^{(\ell)} \rangle\, v^{(\ell)}\]</p>
      <p>\(h^{(\ell)}\): the residual-stream hidden state at layer \(\ell\). \(\alpha > 0\) enhances self-reflection; \(\alpha < 0\) suppresses it.</p>
    </div>
  </div>
  <article class="overview-card models-card" data-results-chart>
    <div class="models-controls">
      <div role="group" aria-label="Benchmark">
        {% for b in main.benchmarks %}<button type="button" data-benchmark="{{ b }}" aria-pressed="{% if forloop.first %}true{% else %}false{% endif %}">{{ b }}</button>{% endfor %}
      </div>
    </div>
    <ul class="chart-legend" aria-label="Legend">
      <li><span class="chart-key chart-key--enh"></span>SR Enhanced</li>
      <li><span class="chart-key chart-key--sup"></span>SR Suppressed</li>
      <li><span class="chart-key chart-key--bf"></span>Budget forcing</li>
      <li><span class="chart-key chart-key--base"></span>Vanilla</li>
    </ul>
    <p class="results-axes">Vertical: Pass@1 (%), higher is better. Horizontal: average generation length (tokens), lower is cheaper.</p>
    <p class="results-group-label">Fine-tuned models</p>
    <div class="models-grid" data-group="fine-tuned"><p class="duration-chart__fallback">Enable JavaScript to see the charts; the values are under View data.</p></div>
    <p class="results-group-label">Pretrained models</p>
    <div class="models-grid" data-group="pretrained"><p class="results-note">Pretrained models reflect only rarely, so the paper reports SR Enhanced only. Error bars show mean ± std over steering vectors built from the reasoning traces of four fine-tuned models.</p></div>
    <p class="overview-caption">Vanilla: no intervention. Budget forcing: appends “wait” to generations shorter than 8196 tokens. SR Enhanced and SR Suppressed: positive or negative \(\alpha\), chosen on a 10% validation split. Greedy decoding; dashed lines run from Vanilla to each SR setting. Paper Table 1.</p>
    <details class="chart-data">
      <summary>View data</summary>
      <table class="results-table">
        <thead>
          <tr><th scope="col" rowspan="2">Model</th><th scope="col" rowspan="2">Method</th>{% for b in main.benchmarks %}<th scope="colgroup" colspan="2">{{ b }}</th>{% endfor %}</tr>
          <tr>{% for b in main.benchmarks %}<th scope="col">Pass@1</th><th scope="col">Length</th>{% endfor %}</tr>
        </thead>
        <tbody>
          {% assign firsts = main.rows | where: 'benchmark', 'MATH-500' %}{% for row in firsts %}<tr><th scope="row">{{ row.model }}</th><td>{{ row.method | replace: 'BF', 'Budget forcing' }}</td>{% for b in main.benchmarks %}{% assign cell = main.rows | where: 'model', row.model | where: 'method', row.method | where: 'benchmark', b | first %}<td>{{ cell.pass1 }}{% if cell.pass1_std %} ± {{ cell.pass1_std }}{% endif %}</td><td>{{ cell.length }}{% if cell.length_std %} ± {{ cell.length_std }}{% endif %}</td>{% endfor %}</tr>{% endfor %}
        </tbody>
      </table>
    </details>
    <script type="application/json">{{ main | jsonify }}</script>
  </article>
  <div class="claim-grid">
    <article class="claim-card">
      <p class="overview-label">Enhance</p>
      <h3>Higher accuracy</h3>
      <p>Of the compared methods, SR Enhanced gives the highest Pass@1 in 20 of the 21 model–benchmark pairs. On MATH-500, Llama 3.1-8B rises from 44.0% to 57.7% and Qwen2.5-7B from 44.8% to 56.6%, with longer responses.</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Suppress</p>
      <h3>Shorter responses</h3>
      <p>SR Suppressed gives the shortest responses for all four fine-tuned models on all three benchmarks while preserving most of their accuracy: DeepSeek-R1-7B drops from 3585 to 2439 tokens on MATH-500 and keeps Pass@1 above 91%.</p>
    </article>
    <article class="claim-card">
      <p class="overview-label">Exception</p>
      <h3>Qwen2.5-7B on GPQA Diamond</h3>
      <p>Here SR Enhanced slightly hurts (16.2% to 14.8%). The paper hypothesizes that reflection helps most when errors are self-check-correctable, while this model may be limited more by missing domain knowledge.</p>
    </article>
  </div>
  <div class="takeaway"><span>Takeaway</span><p>The steering strength \(\alpha\) is a practical knob between verbosity and reasoning depth. On DeepSeek-R1-1.5B and MATH-500, moderate negative values shorten responses without a large drop in Pass@1, while accuracy peaks around \(\alpha = 0.03\) and declines at larger values due to over-reflection; middle layers respond best to the intervention.</p></div>
</section>

<section id="analysis" class="project-section">
  <h2>What the vector captures</h2>
  <p class="section-lede">Is the gain only longer outputs, any perturbation of the activations, or a correctness signal? On MATH500 we compare the self-reflection direction with norm-matched random directions, a verbosity direction built from long vs. short responses, and a correctness direction built from correct vs. incorrect responses.</p>
  <article class="overview-card controls-card" data-controls-chart>
    <ul class="chart-legend" aria-label="Legend">
      <li><span class="chart-key chart-key--enh"></span>Self-reflection direction</li>
      <li><span class="chart-key chart-key--base"></span>Control directions</li>
      <li><span class="chart-key chart-key--ref"></span>No steering</li>
    </ul>
    <div class="controls-grid">
      <div class="controls-chart"><p class="duration-chart__fallback">Enable JavaScript to see the charts; the values are under View data. The self-reflection direction gives the highest Pass@1 for both models.</p></div>
      <div class="controls-chart"></div>
    </div>
    <p class="overview-caption">MATH500 Pass@1 (%) and average length (tokens), mean ± std. Unlike the main results, these runs use stochastic decoding: three seeds for each non-random direction, and five independent draws for the random directions. Paper Table 8.</p>
    <details class="chart-data">
      <summary>View data</summary>
      <table>
        <thead><tr><th scope="col">Model</th><th scope="col">Direction</th><th scope="col">Pass@1</th><th scope="col">Length</th></tr></thead>
        <tbody>{% for row in controls.rows %}<tr><th scope="row">{{ row.model }}</th><td>{{ row.direction | replace: 'SR', 'Self-reflection' }}</td><td>{{ row.pass1 }} ± {{ row.pass1_std }}</td><td>{{ row.length }} ± {{ row.length_std }}</td></tr>{% endfor %}</tbody>
      </table>
    </details>
    <script type="application/json">{{ controls | jsonify }}</script>
  </article>
  <div class="card-pair">
    <article class="claim-card">
      <p class="overview-label">Transfer</p>
      <h3>Vectors carry across domains</h3>
      <p>Vectors extracted from GPQA Diamond, applied to MATH500, give gains similar to those of in-domain vectors. Vectors from the two datasets have high cosine similarity and differ substantially from the embedding of “wait”.</p>
      {% assign van15 = main.rows | where: 'model', 'DeepSeek-R1-1.5B' | where: 'method', 'Vanilla' | where: 'benchmark', 'MATH-500' | first %}{% assign van7 = main.rows | where: 'model', 'DeepSeek-R1-7B' | where: 'method', 'Vanilla' | where: 'benchmark', 'MATH-500' | first %}
      <table class="mini-table">
        <caption>MATH500 Pass@1 (%), DeepSeek-R1; unsteered {{ van15.pass1 }} (1.5B) and {{ van7.pass1 }} (7B). Paper Tables 1 and 3.</caption>
        <thead><tr><th scope="col">Setting</th><th scope="col">GPQA vector</th><th scope="col">MATH vector</th></tr></thead>
        <tbody>{% for row in analysis.transfer %}{% assign own = main.rows | where: 'model', row.model | where: 'method', row.setting | where: 'benchmark', 'MATH-500' | first %}<tr><th scope="row">{{ row.model | remove: 'DeepSeek-R1-' }} {{ row.setting | remove: 'SR ' | replace: 'Enhanced', 'enh.' | replace: 'Suppressed', 'supp.' }}</th><td>{{ row.pass1 }}</td><td>{{ own.pass1 }}</td></tr>{% endfor %}</tbody>
      </table>
    </article>
    <article class="claim-card">
      <p class="overview-label">Extraction</p>
      <h3>Difference-in-means works best</h3>
      <p>Among ways to build the vector on DeepSeek-R1 1.5B, difference-in-means (DiM) with the projected update gives the highest Pass@1 when enhancing and when suppressing.</p>
      {% assign best_enh = analysis.methods | sort: 'enhanced_pass1' | last %}{% assign best_sup = analysis.methods | sort: 'suppressed_pass1' | last %}
      <table class="mini-table">
        <caption>Pass@1 (%), DeepSeek-R1 1.5B; bold marks the highest. Paper Table 4.</caption>
        <thead><tr><th scope="col">Method</th><th scope="col">Enhanced</th><th scope="col">Suppressed</th></tr></thead>
        <tbody>{% for row in analysis.methods %}<tr><th scope="row">{{ row.method | replace: 'Difference-in-means, additive steering', 'DiM, additive' | replace: 'Difference-in-means', 'DiM, projected' }}</th><td{% if row.method == best_enh.method %} class="is-best"{% endif %}>{{ row.enhanced_pass1 }}</td><td{% if row.method == best_sup.method %} class="is-best"{% endif %}>{{ row.suppressed_pass1 }}</td></tr>{% endfor %}</tbody>
      </table>
    </article>
  </div>
  <article class="claim-card roscoe-card">
    <div>
      <p class="overview-label">Trace quality</p>
      <h3>No clear loss in coherence</h3>
      <p>ROSCOE-SS, which measures semantic agreement across reasoning steps, stays broadly comparable to the unsteered setting across model families. It is only a proxy for trace quality, so the paper treats it as a complementary diagnostic.</p>
    </div>
    {% assign roscoe_models = analysis.roscoe | where: 'setting', 'Vanilla' | map: 'model' %}{% assign settings = 'Vanilla,SR Enhanced,SR Suppressed' | split: ',' %}
    <table class="mini-table mini-table--roscoe">
      <caption>ROSCOE-SS on MATH500, higher is better; suppression is not reported for pretrained models. Paper Table 2.</caption>
      <thead><tr><th scope="col">Model</th>{% for setting in settings %}<th scope="col">{{ setting | remove: 'SR ' }}</th>{% endfor %}</tr></thead>
      <tbody>{% for m in roscoe_models %}<tr><th scope="row">{{ m }}</th>{% for setting in settings %}{% assign cell = analysis.roscoe | where: 'model', m | where: 'setting', setting | first %}<td>{% if cell %}{{ cell.score }}{% else %}—{% endif %}</td>{% endfor %}</tr>{% endfor %}</tbody>
    </table>
  </article>
  <div class="takeaway"><span>Takeaway</span><p>Random directions degrade accuracy, the verbosity direction lengthens responses without consistent accuracy gains, and the correctness direction gives mixed results that stay weaker than self-reflection steering. Together with the paper’s \(\alpha\) sweep of the reflection rate, this suggests that the vector is not merely a length, correctness, or random-perturbation effect, but captures a more specific reflection-related state.</p></div>
</section>
