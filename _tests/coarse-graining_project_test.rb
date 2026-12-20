require 'cgi'
require 'json'
SITE = File.expand_path('../_site', __dir__)
ROOT = File.expand_path('..', __dir__)
def assert(condition, message)
  abort message unless condition
end
page = CGI.unescapeHTML(File.read(File.join(SITE, 'projects/coarse-graining/index.html')))
listing = CGI.unescapeHTML(File.read(File.join(SITE, 'publications/index.html')))
title = 'Alleviating subgraph-induced oversmoothing in link prediction via coarse graining'
assert page.include?(title) && listing.include?(title), 'Paper must be present in project and publications pages'
assert listing.include?('href="/projects/coarse-graining/" rel="permalink"'), 'Paper title must open the project page'

# Hero: authors and affiliations as in the paper source, links only where the site already uses them.
authors = page[%r{<ul class="project-authors".*?</ul>}m]
%w[Xudong\ Zhu Dong\ Hao Ziqin\ Gao Liming\ Pan].each { |name| assert authors.include?(name), "Missing author: #{name}" }
assert authors.include?('href="https://xudongzhu.com">Xudong Zhu</a>'), 'Xudong Zhu links to the homepage'
assert authors.include?('aUBGG_sAAAAJ') && authors.include?('>Dong Hao</a>'), 'Dong Hao links to the profile used in the site bio'
assert !authors.include?('>Ziqin Gao</a>') && !authors.include?('>Liming Pan</a>'), 'Authors without a known homepage stay unlinked'
assert authors.include?('<sup class="project-author-mark">†</sup>') && page.include?('† Corresponding author'), 'Dong Hao is the corresponding author'
affiliations = page[%r{<ul class="project-affiliations".*?</ul>}m]
assert affiliations.include?('University of Electronic Science and Technology of China') &&
       affiliations.include?('University of Science and Technology of China'), 'List both affiliations'
assert page.include?('Neurocomputing 2025'), 'Status names the venue'
assert page.include?('https://www.sciencedirect.com/science/article/abs/pii/S0925231225013384') &&
       page.include?('https://github.com/xzAscC/coarsen'), 'Link the paper and the code'
assert page.include?('class="project-resource" href="#citation" data-copy-citation'), 'Hero offers a BibTeX copy link'
assert page.include?('id="citation"') && page.include?('doi     = {10.1016/j.neucom.2025.130666}'), 'Cite the journal article'

# No PDF viewer: the paper is paywalled and the site has no copy.
assert !page.include?('id="paper"') && !page.include?('href="#paper"') && !page.include?('pdf-viewer'), 'No PDF viewer without a PDF'

body = page[%r{<div class="project-body".*?</div>\s*<section id="citation"}m]
assert body, 'Project body must precede the citation'
assert !body.include?('class="paper-figure"'), 'Every figure is redrawn as a native chart'
%w[data-attributed-chart data-overlap-chart data-panels-chart data-size-chart data-time-chart].each do |hook|
  assert body.include?(hook), "Missing native chart: #{hook}"
end
order = ['id="problem"', 'id="method"', 'id="results"', 'id="analysis"'].map { |id| body.index(id) }
assert order.all? && order == order.sort, 'Follow the paper: problem, method, results, then analysis'
assert body.scan('class="section-lede"').length == 4, 'Each section opens with a lede'
assert body.include?('On the datasets tested') && body.include?('about half'), 'Keep the scope of the efficiency claims'
assert body.include?('standard deviations are large'), 'Flag the large spread on Texas'
assert body.include?('Traditional methods, such as residual blocks or multiple hops, cannot solve this issue.'), 'Keep the published abstract wording'
assert body.include?('less susceptible to oversmoothing'), 'Keep the paper wording of the MAD result'
assert !body.include?('High Overlap') && !body.include?('Low Overlap'), 'Leave out the high/low-overlap table: its labels disagree with the text'
assert !body.include?('project-steps') && !body.include?('project-facts'), 'No method walkthrough or statistics cards'

# Every chart's JSON is printed beside it, and matches the data file.
%w[attributed overlap nonattributed ogb size time].each do |key|
  data = JSON.parse(File.read(File.join(ROOT, "_data/coarse-graining_#{key}.json")))
  assert data.keys.first == 'source' && data['source'].include?('main.tex'), "#{key}: first key names the source table"
  assert page.include?(JSON.generate(data)), "#{key}: chart data must be printed in the page"
end
attributed = JSON.parse(File.read(File.join(ROOT, '_data/coarse-graining_attributed.json')))
assert attributed['rows'].length == 12 && attributed['rows'].all? { |r| r['with'] > r['without'] }, 'Attributed table: 12 pairs, all improved'
cora_vgae = attributed['rows'].find { |r| r['dataset'] == 'Cora' && r['backbone'] == 'VGAE' }
assert cora_vgae['without'] == 91.98 && cora_vgae['with'] == 93.14, 'Attributed table values come straight from the paper'
texas_gic = attributed['rows'].find { |r| r['dataset'] == 'Texas' && r['backbone'] == 'GIC' }
assert texas_gic['without_std'] == 10.39 && texas_gic['with'] == 77.85, 'Texas GIC matches the paper'
size = JSON.parse(File.read(File.join(ROOT, '_data/coarse-graining_size.json')))
pubmed = size['rows'].find { |r| r['dataset'] == 'PubMed' }
assert [pubmed['without'], pubmed['with_std']] == [14.56, 2.67], 'Subgraph sizes match the paper'
time = JSON.parse(File.read(File.join(ROOT, '_data/coarse-graining_time.json')))
assert time['rows'].length == 12 && time['rows'].all? { |r| r['with'] < r['without'] }, 'Every epoch is shorter with coarse graining'
assert time['rows'].find { |r| r['dataset'] == 'PubMed' && r['backbone'] == 'ARGVA' }['without'] == 350.73, 'Training times match the paper'
nonattr = JSON.parse(File.read(File.join(ROOT, '_data/coarse-graining_nonattributed.json')))
assert nonattr['panels'].all? { |p| p['rows'].max_by { |r| r['mean'] }['method'] == 'SGCG+SEAL' }, 'SGCG+SEAL is best on every non-attributed graph'
ogb = JSON.parse(File.read(File.join(ROOT, '_data/coarse-graining_ogb.json')))
ddi = ogb['panels'].find { |p| p['dataset'] == 'ogbl-ddi' }
assert ddi['rows'].max_by { |r| r['mean'] }['method'] == 'SGCG+SAGE', 'On ddi the best method is SGCG+SAGE'
assert body.include?('SGCG+SAGE is best'), 'Do not claim SGCG+SEAL wins everywhere on OGB'

# KaTeX is on for the formulas.
assert page.include?('katex.min.js') && body.include?('\mathbf{L}^{+}'), 'Formulas render with KaTeX'

page.scan(/(?:href|src)="(\/[^"]+)"/).flatten.each do |url|
  path = url.split(/[?#]/).first
  path += 'index.html' if path.end_with?('/')
  assert File.file?(File.join(SITE, path)), "Missing local project resource: #{url}"
end
nav = page[%r{<nav class="project-nav".*?</nav>}m]
nav.scan(/href="#([\w-]+)"/).flatten.each do |id|
  assert page.include?(%(id="#{id}")), "Missing navigation target: #{id}"
end
footer = page[%r{<footer class="project-footer".*?</footer>}m]
assert footer.include?('Xudong Zhu') && !footer.include?('Dong Hao'), 'Page footer must credit its creator only'
assert page.include?('<meta property="og:image" content="https://xudongzhu.com/assets/images/publications/coarse-graining-social.png">'),
       'Set the link-preview image'
assert !page.include?('noindex, nofollow'), 'Published paper page should be indexable'
heading_levels = page.scan(/<h([1-6])[\s>]/).flatten.map(&:to_i)
assert heading_levels.first == 1 && heading_levels.each_cons(2).all? { |above, below| below <= above + 1 },
       'Headings must not skip a level, so the page outline reads in order'

# Chart text is drawn at real pixel size, so the stylesheet's sizes are what readers see: 12.5px at least.
chart_css = File.read(File.join(ROOT, 'assets/css/coarse-graining-project.css'))
chart_css.scan(/\.(dc-[\w-]+)[^{]*\{[^}]*font-size: ([\d.]+)px/).each do |name, size|
  assert size.to_f >= 12.5, "Chart text .#{name} is #{size}px; keep chart text at 12.5px or more"
end
assert File.read(File.join(ROOT, 'assets/js/coarse-graining-charts.js')).include?('const mount = '), 'Charts must be drawn at their holder\'s pixel width'
puts 'Coarse-graining project checks passed.'
