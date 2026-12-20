require 'cgi'
require 'json'
SITE = File.expand_path('../_site', __dir__)
ROOT = File.expand_path('..', __dir__)
def assert(condition, message)
  abort message unless condition
end
page = CGI.unescapeHTML(File.read(File.join(SITE, 'projects/self-reflection/index.html')))
listing = CGI.unescapeHTML(File.read(File.join(SITE, 'publications/index.html')))
title = 'Probing and Controlling Self-Reflection in Language Models'
assert page.include?(title) && listing.include?(title), 'Paper must be present in project and publications pages'
assert listing.include?('href="/projects/self-reflection/" rel="permalink"'), 'Paper title must open the project page'
assert page.include?('class="project-resource" href="#citation" data-copy-citation'), 'Hero offers a BibTeX copy link'
assert page.include?('href="https://xudongzhu.com">Xudong Zhu</a>') && page.include?('href="https://zhihuizhu.github.io/">Zhihui Zhu</a>'),
       'Link the authors the site already links'
assert page.include?('<li>Jiachen Jiang</li>') && page.include?('<li>Mohammad Mahdi Khalili</li>'), 'Co-authors without a known homepage are listed unlinked'
assert page.include?('Department of Computer Science &amp; Engineering, The Ohio State University') ||
       page.include?('Department of Computer Science & Engineering, The Ohio State University'), 'Affiliation as in the paper'
assert page.include?('<p class="project-status">TMLR 2026</p>'), 'Status names the venue'
%w[https://openreview.net/forum?id=AwVIfBZwy0 https://arxiv.org/abs/2506.12217 https://github.com/xzAscC/ProbingReflection].each do |url|
  assert page.include?(%(href="#{url}")), "Hero must link #{url}"
end
assert !page.include?('noindex, nofollow'), 'Published paper page should be indexable'
assert page.include?('data-theme-toggle'), 'Keep the template theme switch'
assert page.include?('id="citation"') && page.include?('@article{zhu2026probing') && page.include?('issn    = {2835-8856}'), 'Cite the TMLR article'
assert page.include?('katex.min.js'), 'The page uses math, so KaTeX must load'
assert page.include?('<meta property="og:image" content="https://xudongzhu.com/assets/images/publications/self-reflection-social.png">'),
       'A shared link to the project page must name its preview image'
page.scan(/(?:href|src)="(\/[^"]+)"/).flatten.each do |url|
  path = url.split(/[?#]/).first
  path += 'index.html' if path.end_with?('/')
  assert File.file?(File.join(SITE, path)), "Missing local project resource: #{url}"
end
assert !page.include?('/files/papers/self-reflection.pdf'), 'The page must not offer the arXiv v1 PDF as the TMLR paper'
nav = page[%r{<nav class="project-nav".*?</nav>}m]
nav.scan(/href="#([\w-]+)"/).flatten.each do |id|
  assert page.include?(%(id="#{id}")), "Missing navigation target: #{id}"
end

assert !page.include?('class="project-eyebrow"'), 'No eyebrow above the title'
authors = page[%r{<ul class="project-authors".*?</ul>}m]
affiliations = page[%r{<ul class="project-affiliations".*?</ul>}m]
assert !authors.include?('<sup>') && !affiliations.include?('<sup>'), 'A shared affiliation needs no numeric markers'

body = page[%r{<div class="project-body".*?<div class="project-citation"}m]
assert !body.include?('class="paper-figure"') && !body.include?('<img'), 'Every result is a native chart or table, not a paper image'
order = ['id="emergence"', 'id="control"', 'id="analysis"'].map { |id| body.index(id) }
assert order.all? && order == order.sort, 'Follow the paper: emergence, then control, then analysis'
assert body.scan('class="section-lede"').length == 3, 'Each section opens with a lede'

# Charts: hook, the data printed beside it, a no-JS fallback, and a caption pointing to the paper table.
{ 'data-prefix-chart' => 'Paper Table 9', 'data-results-chart' => 'Paper Table 1', 'data-controls-chart' => 'Paper Table 8' }.each do |hook, ref|
  card = body[%r{<article class="[^"]*" #{hook}(?:="")?>.*?</article>}m]
  assert card, "Missing native chart: #{hook}"
  assert card.include?('<script type="application/json">{"source":'), "#{hook} must print its data with the source first"
  assert card.include?('duration-chart__fallback'), "#{hook} needs a no-JS fallback"
  assert card.include?('<details class="chart-data">'), "#{hook} needs a data table"
  assert card.include?(ref), "#{hook} caption must cite #{ref}"
end
results = body[%r{<table class="results-table">.*?</table>}m]
assert results.scan('<tr>').length == 27, 'Results table lists 25 model–method rows under two header rows'
['Paper Table 2', 'Paper Tables 1 and 3', 'Paper Table 4', 'paper Table 5', 'paper Table 6'].each { |ref| assert body.include?(ref), "Cite #{ref}" }
Dir[File.join(ROOT, '_data/self-reflection_*.json')].each do |file|
  assert JSON.parse(File.read(file)).keys.first == 'source', "#{File.basename(file)} must start with its source"
end

# Claims keep the paper's numbers and scope.
assert body.include?('from 0.6% to 38.9%'), 'Report the probing result of the TMLR version'
assert page.include?('albeit rarely') && body.include?('suggests') && body.include?('only a proxy'), 'Keep the scope of the paper claims'
assert body.include?('<mark>Let me check that carefully.</mark>'), 'Show the paper’s Qwen2.5-7B example with its highlighted check'
assert body.include?('Wait, that cannot be right because I double-counted ...'), 'Quote the judge evidence verbatim from the paper'
assert !body.include?('18.6%') && !body.include?('up to 12%'), 'Do not mix in numbers from the arXiv preprint'

footer = page[%r{<footer class="project-footer".*?</footer>}m]
assert footer.include?('Xudong Zhu') && !footer.include?('Zhihui Zhu'), 'Page footer must credit its creator only'
css = File.read(File.join(SITE, 'assets/css/self-reflection-project.css'))
assert css.match?(/\.carousel-slide \{[^}]*min-width: 0/), 'Carousel slides must shrink so a wide formula cannot widen the page on phones'
assert css.include?('.takeaway > span'), 'Style only the takeaway label, not the KaTeX spans inside the takeaway'
heading_levels = page.scan(/<h([1-6])[\s>]/).flatten.map(&:to_i)
assert heading_levels.first == 1 && heading_levels.each_cons(2).all? { |above, below| below <= above + 1 },
       'Headings must not skip a level, so the page outline reads in order'

# Chart text is drawn at real pixel size, so the stylesheet's sizes are what readers see: 12.5px at least.
chart_css = File.read(File.join(SITE, 'assets/css/self-reflection-project.css'))
chart_css.scan(/\.(dc-[\w-]+)[^{]*\{[^}]*font-size: ([\d.]+)px/).each do |name, size|
  assert size.to_f >= 12.5, "Chart text .#{name} is #{size}px; keep chart text at 12.5px or more"
end
assert File.read(File.expand_path('../assets/js/self-reflection-charts.js', __dir__)).include?('const fit = '), 'Charts must be drawn at their holder\'s pixel width'
puts 'Self-reflection project checks passed.'
