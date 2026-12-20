require 'cgi'
require 'json'
SITE = File.expand_path('../_site', __dir__)
ROOT = File.expand_path('..', __dir__)
def assert(condition, message)
  abort message unless condition
end
page = CGI.unescapeHTML(File.read(File.join(SITE, 'projects/abstopk/index.html')))
listing = CGI.unescapeHTML(File.read(File.join(SITE, 'publications/index.html')))
title = 'AbsTopK: Rethinking Sparse Autoencoders For Bidirectional Features'
assert page.include?(title) && listing.include?(title), 'Paper must be present in project and publications pages'
assert listing.include?('href="/projects/abstopk/"'), 'Publication must link the project page'
assert page.include?('class="project-resource" href="#citation" data-copy-citation'), 'Hero offers a BibTeX copy link'
assert page.include?('https://openreview.net/forum?id=EEs6I4cO7S') && page.include?('https://github.com/GoXzascc/AbsTopK-SAE'), 'Link OpenReview and the code'
assert page.include?('ICLR 2026'), 'Show the venue'

authors = page[%r{<ul class="project-authors".*?</ul>}m]
assert authors.include?('href="https://xudongzhu.com">Xudong Zhu</a>') && authors.include?('href="https://zhihuizhu.github.io/">Zhihui Zhu</a>'), 'Link the authors the site already links'
assert authors.include?('<li>Mohammad Mahdi Khalili</li>'), 'Credit Mohammad Mahdi Khalili, without a link the site does not use'
affiliations = page[%r{<ul class="project-affiliations".*?</ul>}m]
assert affiliations.include?('Department of Computer Science & Engineering, The Ohio State University'), 'Affiliation as in the paper'
assert !authors.include?('<sup>') && !affiliations.include?('<sup>'), 'A shared affiliation needs no numeric markers'
assert page.include?('id="citation"') && page.include?('@inproceedings{zhu2026abstopk'), 'Cite the ICLR paper'
assert page.include?('katex.min.js'), 'The page uses math, so KaTeX must load'

page.scan(/(?:href|src)="(\/[^"]+)"/).flatten.each do |url|
  path = url.split(/[?#]/).first
  path += 'index.html' if path.end_with?('/')
  assert File.file?(File.join(SITE, path)), "Missing local project resource: #{url}"
end
nav = page[%r{<nav class="project-nav".*?</nav>}m]
nav.scan(/href="#([\w-]+)"/).flatten.each do |id|
  assert page.include?(%(id="#{id}")), "Missing navigation target: #{id}"
end

body = page[%r{<div class="project-body".*?<section id="paper"}m]
assert !body.include?('class="paper-figure"'), 'Every figure is redrawn as a native chart'
order = ['id="idea"', 'id="results"', 'id="features"'].map { |id| body.index(id) }
assert order.all? && order == order.sort, 'Follow the paper: the proximal view, then results, then bidirectional features'
assert body.scan('class="section-lede"').length == 3, 'Each section opens with a lede'
assert !body.include?('project-steps') && !body.include?('project-facts'), 'No method walkthrough or statistic cards'

# Charts: each hook exists, prints its data, and keeps a caption link to the paper figure or table.
%w[data-saebench-chart data-steering-chart data-polarity-chart].each { |hook| assert body.include?(hook), "Missing native chart: #{hook}" }
%w[abstopk_saebench abstopk_steering abstopk_polarity abstopk_autointerp].each do |name|
  data = JSON.parse(File.read(File.join(ROOT, "_data/#{name}.json")))
  assert data.keys.first == 'source' && data['source'].include?('iclr2026_conference.tex'), "#{name}.json must name its LaTeX table first"
end
assert body.scan(%r{<script type="application/json">\{"source":"AbsTopK paper, ICLR 2026 version}).length == 3, 'Print the JSON beside each of the three charts'
%w[abstopk-saebench-figure.pdf abstopk-feature-example-figure.pdf abstopk-reconstruction-figure.pdf].each do |pdf|
  assert body.include?("/files/papers/#{pdf}") && File.file?(File.join(ROOT, 'files/papers', pdf)), "Keep the link to #{pdf}"
end
%w[Table\ 1 Table\ 2 Table\ 3 Table\ 4].each { |t| assert body.include?("Data: #{t} of the paper"), "Name the source of #{t}" }

# Data tables under the charts list every row of their source table.
steering_table = body[%r{data-steering-chart.*?</details>}m]
assert steering_table.scan('<tr><th scope="row">').length == 14, 'Steering table: seven model–layer settings, MMLU and HarmBench each'
saebench_table = body[%r{data-saebench-chart.*?</details>}m]
assert saebench_table.scan('<tr><th scope="row">').length == 24, 'SAEBench table: eight settings, three SAEs each'
assert saebench_table.include?('Gemma 2 2B · layer 16') && !body.include?('L14'), 'Gemma 2 2B uses layers 12 and 16 in the ICLR version'
assert body[%r{data-polarity-chart.*?</details>}m].scan('<tr><th scope="row">').length == 4, 'Polarity table: four categories'
assert body.scan('<td>AbsTopK</td>').length >= 8 + 4, 'Autointerp table lists AbsTopK for each activation type'

# Claims keep the paper's scope and its exact counts.
assert page.include?('often') && body.include?('suggests that the representation supports'), 'Keep the qualifiers of the paper claims'
assert body.include?('40 of the 48') && body.include?('at most 1.1 points lower'), 'Counts drawn from Tables 1 and 3'
assert body.include?('29.7%') && body.include?('5.3%') && body.include?('96%'), 'Polarity caption quotes Table 2 and Table 5'
assert body.include?('supplementary evidence'), 'Keep the caveat on LLM-based interpretability scores'

footer = page[%r{<footer class="project-footer".*?</footer>}m]
assert footer.include?('Xudong Zhu') && !footer.include?('Zhihui Zhu'), 'Page footer must credit its creator only'
assert page.include?('<meta property="og:image" content="https://xudongzhu.com/assets/images/publications/abstopk-social.png">'), 'Set the link-preview image'
css = File.read(File.join(SITE, 'assets/css/abstopk-project.css'))
assert css.match?(/\.carousel-slide \{[^}]*min-width: 0/), 'Carousel slides must shrink so a long line cannot widen the page on phones'
assert css.include?('.takeaway > span'), 'Style only the takeaway label, not the spans inside KaTeX'
heading_levels = page.scan(/<h([1-6])[\s>]/).flatten.map(&:to_i)
assert heading_levels.first == 1 && heading_levels.each_cons(2).all? { |above, below| below <= above + 1 },
       'Headings must not skip a level, so the page outline reads in order'

# Chart text is drawn at real pixel size, so the stylesheet's sizes are what readers see: 12.5px at least.
chart_css = File.read(File.join(SITE, 'assets/css/abstopk-project.css'))
chart_css.scan(/\.(dc-[\w-]+|seg-label)[^{]*\{[^}]*font-size: ([\d.]+)px/).each do |name, size|
  assert size.to_f >= 12.5, "Chart text .#{name} is #{size}px; keep chart text at 12.5px or more"
end
assert File.read(File.expand_path('../assets/js/abstopk-charts.js', __dir__)).include?('const drawAtWidth'), 'Charts must be drawn at their holder\'s pixel width'
puts 'AbsTopK project checks passed.'
