require 'cgi'
require 'json'
SITE = File.expand_path('../_site', __dir__)
DATA = File.expand_path('../_data', __dir__)
def assert(condition, message)
  abort message unless condition
end
page = CGI.unescapeHTML(File.read(File.join(SITE, 'projects/fcds/index.html')))
listing = CGI.unescapeHTML(File.read(File.join(SITE, 'publications/index.html')))
title = 'FCDS: Fusing Constituency and Dependency Syntax into Document-Level Relation Extraction'
assert page.include?(title) && listing.include?(title), 'Paper must be present in project and publications pages'
assert listing.include?('href="/projects/fcds/" rel="permalink"'), 'Paper title must open the project page'

# Hero: authors and affiliation as in the paper, links only where the site already uses them.
authors = page[%r{<ul class="project-authors".*?</ul>}m]
assert authors.include?('href="https://xudongzhu.com">Xudong Zhu</a>'), 'Xudong Zhu links to the homepage'
assert authors.include?('href="https://scholar.google.com/citations?user=T_yCaN4AAAAJ&hl=en">Zhao Kang</a><sup class="project-author-mark">†</sup>'),
       'Zhao Kang links to the profile used on the About page and is marked corresponding author'
assert authors.include?('<li>Bei Hui</li>'), 'Bei Hui has no link on the site, so the name stays plain text'
affiliations = page[%r{<ul class="project-affiliations".*?</ul>}m]
assert affiliations.include?('University of Electronic Science and Technology of China, Sichuan, China'), 'Affiliation as in the paper'
assert !authors.include?('<sup>') && !affiliations.include?('<sup>'), 'A shared affiliation needs no numeric markers'
assert page.include?('† Corresponding author'), 'Explain the corresponding-author mark'
assert page.include?('<p class="project-status">LREC-COLING 2024</p>'), 'Status names the venue'
assert page.include?('class="project-resource" href="#citation" data-copy-citation'), 'Hero offers a BibTeX copy link'
assert page.include?('href="https://aclanthology.org/2024.lrec-main.627/"') && page.include?('href="https://github.com/xzAscC/FCDS"'),
       'Link the ACL Anthology page and the code'
assert page.include?('id="citation"') && page.include?('@inproceedings{zhu-etal-2024-fcds') && page.include?('pages     = {7141--7152}'),
       'Cite the LREC-COLING paper'
assert !page.include?('noindex, nofollow'), 'Published paper page should be indexable'
assert page.include?('data-theme-toggle'), 'Keep the template theme switch'
assert page.include?('<meta property="og:image" content="https://xudongzhu.com/assets/images/publications/fcds-social.png">'),
       'Set the link-preview image'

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
order = ['id="approach"', 'id="results"', 'id="analysis"'].map { |id| body.index(id) }
assert order.all? && order == order.sort, 'Follow the paper: approach, then results, then analysis'
assert !body.include?('class="paper-figure"'), 'Every figure is redrawn as a native chart'
assert !body.include?('project-steps') && !body.include?('project-facts'), 'No long method walkthrough or statistics cards'
assert !page.include?('katex') && !body.include?('\\('), 'The page uses no math markup, so KaTeX stays off'
%w[data-docred-chart data-bio-chart data-ablation-chart data-distance-chart].each { |hook| assert body.include?(hook), "Missing native chart: #{hook}" }
assert body.include?('fcds-overview-figure.pdf') && body.include?('fcds-case-study-figure.pdf'), 'Keep links to the paper figures'
%w[1 2 3 4 5 6].each { |n| assert body.include?("Paper Table #{n}</a>"), "Cite paper Table #{n}" }
assert body.scan('class="chart-fallback"').length == 5, 'Every chart has a no-JS fallback sentence'
assert body.include?('<div class="metric-switch" hidden'), 'The metric switch is hidden until the script can use it'

# Every chart prints its data, and each data file names its source first.
scripts = body.scan(%r{<script type="application/json">(.*?)</script>}m).flatten.map { |json| JSON.parse(json) }
assert scripts.length == 4, 'Four charts print their data'
%w[docred biomedical ablation distance].each do |name|
  data = JSON.parse(File.read(File.join(DATA, "fcds_#{name}.json")))
  assert data.keys.first == 'source' && data['source'].start_with?('FCDS paper, Table'), "fcds_#{name}.json must name its source first"
  assert scripts.include?(data), "The page must print fcds_#{name}.json"
end

# Data tables keep the paper's two decimals, including trailing zeros.
docred_table = body[%r{data-docred-chart.*?</details>}m]
assert docred_table.scan('<tr').length == 15, 'DocRED table lists 14 rows and a header'
[
  '<th scope="row">GAIN</th><td class="is-text">BERT-base</td><td>59.14</td><td>61.22</td><td>67.10</td><td>53.90</td><td>59.00</td><td>61.24</td>',
  '<th scope="row">BERT</th><td class="is-text">BERT-base</td><td>—</td><td>54.16</td><td>61.61</td><td>47.15</td><td>—</td><td>53.20</td>',
  '<tr class="is-ours"><th scope="row">FCDS</th><td class="is-text">BERT-base</td><td>62.61</td><td>64.42</td><td>68.79</td><td>57.24</td><td>62.08</td><td>64.21</td>',
  '<th scope="row">ATLOP</th><td class="is-text">DeBERTa-large</td><td>62.16</td><td>64.01</td><td>68.45</td><td>59.63</td><td>62.12</td><td>64.08</td>',
].each do |row|
  assert docred_table.include?(row), "DocRED table must show the paper's row: #{row[/row">(\w+)/, 1]}"
end
bio_table = body[%r{data-bio-chart.*?</details>}m]
assert bio_table.include?('<th scope="row">LSR-BERT</th><td>64.80</td><td>82.20</td>') && bio_table.include?('<th scope="row">SagDRE-SciBERT</th><td>71.80</td><td>—</td>'),
       'Biomedical table follows the paper, with a dash where SagDRE has no GDA result'

# Claims stay as scoped as the paper.
assert body.include?('often has to reason') && page.include?('highest test F1 among the compared methods'), 'Keep the scope of the main claims'
assert body.include?('except dev Inter F1 with DeBERTa-large'), 'Say where FCDS does not lead'
assert body.include?('possibly because'), 'Keep the hedge on why η decreases'
assert body.include?('It was <mark>produced</mark> by Chppa Boi') && body.include?('The music video was released on 2014/02/14'),
       'The case study uses the sentences of the paper figure verbatim'

footer = page[%r{<footer class="project-footer".*?</footer>}m]
assert footer.include?('Xudong Zhu') && !footer.include?('Zhao Kang'), 'Page footer must credit its creator only'
css = File.read(File.join(SITE, 'assets/css/fcds-project.css'))
assert css.include?('.metric-switch[hidden] { display: none; }'), 'A hidden switch must stay hidden'
assert css.match?(/@media \(max-width: 860px\) \{\s*\.card-pair \{ grid-template-columns: minmax\(0, 1fr\); \}/), 'Two-column grids collapse below 860px'
heading_levels = page.scan(/<h([1-6])[\s>]/).flatten.map(&:to_i)
assert heading_levels.first == 1 && heading_levels.each_cons(2).all? { |above, below| below <= above + 1 },
       'Headings must not skip a level, so the page outline reads in order'

# Chart text is drawn at real pixel size, so the stylesheet's sizes are what readers see: 12.5px at least.
chart_css = File.read(File.join(SITE, 'assets/css/fcds-project.css'))
chart_css.scan(/\.(dp-[\w-]+)[^{]*\{[^}]*font-size: ([\d.]+)px/).each do |name, size|
  assert size.to_f >= 12.5, "Chart text .#{name} is #{size}px; keep chart text at 12.5px or more"
end
assert File.read(File.expand_path('../assets/js/fcds-charts.js', __dir__)).include?('const responsive = '), 'Charts must be drawn at their holder\'s pixel width'
puts 'FCDS project checks passed.'
