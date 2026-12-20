require 'cgi'
require 'fileutils'
require 'json'
require 'tmpdir'

ROOT = File.expand_path('..', __dir__)
SITE = File.join(ROOT, '_site')

def assert(condition, message)
  abort message unless condition
end

def site_file(path)
  File.join(SITE, path)
end

required_files = %w[
  index.html
  publications/index.html
  cv-json/index.html
  blog/index.html
  sitemap/index.html
  404.html
  about/index.html
  about.html
  resume-json.html
  sitemap.xml
  feed.xml
]

required_files.each do |path|
  assert File.file?(site_file(path)), "Missing generated route: #{path}"
end

assert !File.exist?(site_file('local')), 'Local service configuration and databases must never be published'

homepage = CGI.unescapeHTML(File.read(site_file('index.html')))
publications_page = CGI.unescapeHTML(File.read(site_file('publications/index.html')))
cv_page = CGI.unescapeHTML(File.read(site_file('cv-json/index.html')))
blog_page = CGI.unescapeHTML(File.read(site_file('blog/index.html')))
main_css = File.read(site_file('assets/css/main.css'))

[
  'PhD student in Computer Science at',
  'The Ohio State University',
  'Zhihui Zhu',
  'zhu.3944@osu.edu',
  'U55yracAAAAJ',
  'github.com/xzAscC'
].each do |content|
  assert homepage.include?(content), "Homepage lost required content: #{content}"
end

['Ohio State', 'University of Electronic Science'].each do |content|
  assert cv_page.include?(content.tr('\\', '')), "CV lost required content: #{content}"
end

assert cv_page.include?('/files/Xudong_Zhu_CV.pdf'), 'CV page must offer the PDF download'
assert File.file?(site_file('files/Xudong_Zhu_CV.pdf')), 'CV PDF must be published with the site'

cv_section_ids = %w[cv-experience-title cv-research-title cv-publications-title cv-teaching-title cv-service-title cv-honors-title cv-open-source-title]
cv_section_positions = cv_section_ids.map { |id| cv_page.index(%(id="#{id}")) }
assert cv_section_positions.all?, 'CV must render education, research, publications, teaching, service, honors, and open source'
assert cv_section_positions == cv_section_positions.sort,
       'CV sections must follow the academic CV order'
['MMLS 2026 Travel Award', 'NAIRR Pilot Project NAIRR260106',
 'Geometry and Training Dynamics of Representations in Large Language Models'].each do |content|
  assert cv_page.include?(content), "CV lost honor content: #{content}"
end
%w[LLMUsage dotfiles].each do |project|
  assert cv_page.include?(project), "CV lost open-source project: #{project}"
end
assert cv_page.scan(/class="cv-award-card"/).length == 2, 'CV must render exactly two honor cards'
assert cv_page.scan(/class="cv-publication-card"/).length == 5, 'CV must render exactly five publication cards'
assert cv_page.include?('Sparse autoencoders (SAEs) are widely used'),
       'CV publication cards must retain their research summaries'
cv_publication_years = cv_page[/id="cv-publications-title".*?id="cv-teaching-title"/m]
                       .scan(%r{<time class="cv-card__date"[^>]*>\s*(\d{4})\s*</time>}).flatten
assert cv_publication_years.length == 5 && cv_publication_years == cv_publication_years.sort.reverse,
       "CV publications must run from the newest year to the oldest, got #{cv_publication_years.join(', ')}"
assert !File.read(File.join(ROOT, '_data', 'cv.json')).include?('"publications"'),
       'CV publications come from _publications/; cv.json must not keep a second list'
cv_style_source = File.read(File.join(ROOT, '_sass', 'editorial', '_cv.scss'))
assert cv_style_source.include?(".cv-timeline__content {\n    grid-row: 2;"),
       'Mobile CV timeline content must render below its date row'

assert blog_page.include?('<h1 id="archive-title" class="page__title">Blog</h1>'),
       'Blog route must render its page title'
blog_source = File.read(File.join(ROOT, '_pages', 'blog.md'))
assert blog_source.include?('site.posts'), 'Blog must list posts from _posts/'
assert blog_source.include?('empty-state'), 'Blog must render an empty state before the first post'
assert File.file?(File.join(ROOT, '_layouts', 'post.html')), 'Posts must have a dedicated layout'
config_yaml = File.read(File.join(ROOT, '_config.yml'))
assert config_yaml.include?('permalink: /blog/:year/:title/'), 'Posts must live under /blog/'
home_publication_source = File.read(File.join(ROOT, '_includes', 'home-publication-card.html'))
assert home_publication_source.include?('{% if post.cover %}'),
       'Homepage publication cards must guard optional cover images'

desktop_nav = homepage[%r{<div class="site-nav__links">.*?</div>}m]
assert desktop_nav, 'Primary desktop navigation is missing'
nav_positions = ['/publications/', '/blog/', '/cv-json/'].map { |path| desktop_nav.index(path) }
assert nav_positions.all?, 'Primary navigation must include Publications, Blog, and CV'
assert nav_positions == nav_positions.sort, 'Primary navigation must order Publications, Blog, then CV'

# Issue #2: pages must not load client libraries they do not use.
[homepage, publications_page, cv_page, blog_page].each do |html|
  %w[mathjax plotly mermaid polyfill academicons].each do |library|
    assert !html.downcase.include?(library), "Page without #{library} content still loads it"
  end
end
footer_custom_source = File.read(File.join(ROOT, '_includes', 'footer', 'custom.html'))
%w[language-plotly language-mermaid page.math].each do |trigger|
  assert footer_custom_source.include?(trigger), "Library loading lost its on-demand trigger: #{trigger}"
end

publication_pages = Dir.glob(site_file('publications/*/index.html')).reject do |path|
  File.read(path).include?('http-equiv="refresh"')
end
# Every paper has a project page; its old detail URL only redirects there.
assert publication_pages.empty?, "Publication detail pages must redirect to project pages, found #{publication_pages.length}"

paper_titles = [
  'AbsTopK: Rethinking Sparse Autoencoders For Bidirectional Features',
  'Alleviating subgraph-induced oversmoothing in link prediction via coarse graining',
  'Probing and Controlling Self-Reflection in Language Models',
  'FCDS: Fusing Constituency and Dependency Syntax into Document-Level Relation Extraction'
]
project_names = %w[LLMUsage dotfiles]

(paper_titles + project_names).each do |title|
  assert homepage.include?(title), "Homepage showcase lost card: #{title}"
end

legacy_homepage_headings = ['Research Interests', 'Recent Work', 'Awards & Service', 'Background']
legacy_homepage_headings.each do |heading|
  assert !homepage.match?(%r{<h2[^>]*>\s*#{Regexp.escape(heading)}\s*</h2>}),
         "Homepage still renders removed section: #{heading}"
end

assert homepage.scan(/<article class="home-publication-card"/).length == 5,
       'Homepage must render exactly five research cards'
assert homepage.scan(/<article class="project-card"/).length == 2,
       'Homepage must render exactly two project cards'

cover_paths = %w[
  /assets/images/publications/abstopk.webp
  /assets/images/publications/coarse-graining.svg
  /assets/images/publications/self-reflection.webp
  /assets/images/publications/fcds.webp
]
cover_paths.each do |cover_path|
  assert homepage.match?(/<img\b[^>]*src="[^"]*#{Regexp.escape(cover_path)}"[^>]*alt="Cover of [^"]+"/),
         "Homepage must render a useful cover image for: #{cover_path}"
  assert File.file?(site_file(cover_path.delete_prefix('/'))), "Missing generated cover asset: #{cover_path}"
end

publications_section = homepage[%r{<section class="showcase-section showcase-section--publications".*?</section>}m]
projects_section = homepage[%r{<section class="showcase-section showcase-section--projects".*?</section>}m]
assert publications_section, 'Homepage must include a Publications section'
assert projects_section, 'Homepage must include a Building in Public section'
has_preprints = Dir.glob(File.join(ROOT, '_publications', '*.md')).any? { |f| File.read(f).match?(/^category:\s*preprints\s*$/) }
assert homepage.include?('showcase-section--preprints') == has_preprints,
       'Homepage must show working papers separately from peer-reviewed publications, and no empty preprints section'
showcase_positions = %w[publications projects].map do |section|
  homepage.index(%(showcase-section--#{section}))
end
assert showcase_positions == showcase_positions.sort,
       'Homepage showcase order must be Publications, then Building in Public'
paper_titles.each do |title|
  assert publications_section.include?(title), "Publications section lost paper: #{title}"
end
prefix_title = 'One Token Can Be Enough: Bridging Prompting and Activation Steering with Prefix Steering'
featured_order = [prefix_title, paper_titles[0], paper_titles[2], paper_titles[3], paper_titles[1]]
publication_positions = featured_order.map { |title| publications_section.index(title) }
assert publication_positions == publication_positions.sort,
       'Homepage publications must follow the curated order: Prefix Steering, AbsTopK, Self-Reflection, FCDS, coarse graining'
assert publications_section.include?('TMLR'), 'Self-Reflection must be listed under its TMLR venue'
education_section = homepage[%r{<section class="showcase-section showcase-section--education".*?</section>}m]
assert education_section, 'Homepage must include an Education section'
['The Ohio State University', 'University of Electronic Science and Technology of China', 'GPA 3.98'].each do |content|
  assert education_section.include?(content), "Homepage education lost: #{content}"
end
assert homepage.index('showcase-section--projects') < homepage.index('showcase-section--education'),
       'Education must follow Building in Public on the homepage'
assert homepage.scan('>Project Page</a>').length == 5, 'Every homepage paper card must link its project page'

assert publications_page.scan(/<article class="publication-card"/).length == 5,
       'Dedicated publications page must retain exactly five shared publication cards'
assert publications_page.include?('<h1 id="archive-title" class="page__title">Publications</h1>') &&
       !File.read(File.join(ROOT, '_sass', 'editorial', '_typography.scss')).include?('publications-archive'),
       'Publications must use the same title style as Blog, CV, and Sitemap'
conference_position = publications_page.index('publications-conferences')
journal_position = publications_page.index('publications-manuscripts')
assert conference_position && journal_position && conference_position < journal_position,
       'Conference Papers must appear before Journal Articles'
assert publications_page.scan(/class="publication-card__excerpt"/).length == 5,
       'Every publication card must use the readable excerpt style'
paper_titles.each do |title|
  assert publications_page.include?(title), "Dedicated publications page lost paper: #{title}"
end
# The year has its own column in these two lists, so the venue line leaves it out.
[publications_page, cv_page].each do |html|
  assert html.include?('>ICLR</p>') && html.include?('>Neurocomputing</p>') && html.include?('>TMLR</p>'),
         'Publication lists must name each venue'
  assert !html.match?(/__meta"[^>]*>[^<]*\b(19|20)\d\d\s*</), 'A venue beside a year column must not repeat the year'
end
assert !publications_page.include?('home-publication-card'),
       'Dedicated publications page must not use homepage-only research cards'
icons = File.read(File.join(ROOT, '_includes/project-icon.html'))
named_icons = icons.scan(/\{% when '(\w+)' %\}(<svg.*?<\/svg>)/m)
project_urls = Dir.glob(File.join(ROOT, '_publications', '*.md')).map do |source|
  front = File.read(source)
  project = front[/^projecturl:\s*(\S+)/, 1]
  permalink = front[/^permalink:\s*(\S+)/, 1]
  assert project && front.include?("redirect_to: #{project}\n") && front.include?("sitemap: false\n"),
         "#{File.basename(source)} must redirect to its project page and stay out of the sitemap"
  # The entry is data for the lists; a body would show on no page (the abstract lives on the project page).
  assert front.match?(/\A---\n.*?\n---\n\z/m), "#{File.basename(source)} must hold front matter only"
  assert File.file?(site_file("#{project.delete_prefix('/')}index.html")), "Missing project page: #{project}"
  assert File.read(site_file("#{permalink.delete_prefix('/')}index.html")).include?(%(url=https://xudongzhu.com#{project}")),
         "Old address #{permalink} must redirect to #{project}"
  # Resource buttons in one order on every project page: paper, venue page, arXiv, code, any other link, BibTeX.
  # Each button's icon is read from the icon include; links to arXiv, GitHub, OpenReview, ACL Anthology and the
  # citation must show their own icon, and so must a paper PDF; other links (a publisher page, a thread) any icon.
  page = File.read(site_file("#{project.delete_prefix('/')}index.html"))
  buttons = page[%r{<div class="project-resources">.*?</div>}m].scan(%r{<a class="project-resource[^"]*" href="([^"]*)"[^>]*>(.*?)</a>}m)
  kinds = buttons.map do |url, inner|
    icon = named_icons.find { |_, svg| inner.include?(svg) }&.first
    expected = if url == '#citation' then 'cite'
               elsif url.include?('arxiv.org') then 'arxiv'
               elsif url.include?('github.com') then 'code'
               elsif url.match?(/openreview\.net|aclanthology\.org/) then 'venue'
               elsif url.end_with?('.pdf') then 'paper'
               end
    assert icon, "#{project}: the button for #{url} must show an icon"
    assert expected.nil? || icon == expected, "#{project}: the button for #{url} must show the #{expected} icon, not #{icon}"
    icon
  end
  order = %w[paper venue arxiv code]
  rank = ->(icon) { icon == 'cite' ? order.size + 1 : (order.index(icon) || order.size) }
  assert kinds == kinds.each_with_index.sort_by { |kind, i| [rank.call(kind), i] }.map(&:first),
         "#{project}: buttons must run paper, venue, arXiv, code, other links, BibTeX (got #{kinds.join(', ')})"
  [project, permalink]
end

# A paper's page title is the one in its BibTeX, which comes from the venue.
Dir.glob(File.join(ROOT, '_publications', '*.md')).each do |source|
  front = File.read(source)
  title = front[/^title:\s*["']?(.*?)["']?\s*$/, 1]
  bibtex_title = front[/^\s+title\s*=\s*\{(.*)\},?\s*$/, 1]
  assert bibtex_title && bibtex_title.delete('{}').casecmp?(title),
         "Page title and BibTeX title differ: #{File.basename(source)}"
end

nav_source = File.read(File.join(ROOT, '_includes', 'editorial-nav.html'))
scripts_source = File.read(File.join(ROOT, '_includes', 'scripts.html'))
archive_item_source = File.read(File.join(ROOT, '_includes', 'archive-single.html'))
citation_source = File.read(File.join(ROOT, '_includes', 'citation.html'))
dark_toggle_source = File.read(File.join(ROOT, 'assets', 'js', 'dark-toggle.js'))
plotly_source = File.read(File.join(ROOT, 'assets', 'js', 'plotly-render.js'))
config_source = File.read(File.join(ROOT, '_config.yml'))
assert !nav_source.include?('<script>'), 'Theme behavior must live in the shared dark-toggle module'
assert nav_source.include?('site-nav__menu'), 'Primary navigation must provide a mobile disclosure menu'
assert nav_source.scan('{% for link in site.data.navigation.main %}').length == 1,
       'Desktop and mobile navigation must share one generated link list'
assert scripts_source.scan('dark-toggle.js').length == 1, 'Dark toggle module must load exactly once'
site_nav_source = File.read(File.join(ROOT, 'assets', 'js', 'site-nav.js'))
assert scripts_source.scan('site-nav.js').length == 1 && site_nav_source.include?('"Escape"') &&
       site_nav_source.include?('"pointerdown"') && site_nav_source.include?('"click"') &&
       site_nav_source.include?('menu.contains(event.target)'),
       'The phone menu must close on Escape and on a press or activation outside it (touch on iOS, and keyboard)'
assert !scripts_source.include?('plotly-render.js'), 'Plotly renderer must load only on pages with Plotly blocks'
assert !scripts_source.include?('main.min.js'), 'Editorial pages must not load the legacy theme bundle'
assert !archive_item_source.include?('class="fa'),
       'Active archive markup must not depend on removed Font Awesome assets'
assert !citation_source.include?('{% elsif'), 'Citation links must be composed without subset branches'
%w[page.paperurl page.slidesurl page.bibtexurl].each do |citation_link|
  assert citation_source.include?(citation_link), "Citation include lost optional link: #{citation_link}"
end
assert plotly_source.include?('catch (error)'), 'Invalid Plotly JSON must not stop later blocks from rendering'
assert dark_toggle_source.include?('addEventListener("change"'),
       'Unsaved themes must follow operating-system preference changes'
assert !dark_toggle_source.include?('const preferredTheme'),
       'Theme module must use the pre-paint theme instead of recomputing it'
assert !config_source.match?(/^\s+share:\s+true\s*$/), 'Removed share integration must not remain enabled'
assert !config_source.match?(/^\s+comments:\s+true\s*$/), 'Removed comments integration must not remain enabled'

active_layouts = %w[default.html single.html archive.html].map do |name|
  File.read(File.join(ROOT, '_layouts', name))
end.join("\n")
%w[sidebar.html page__hero.html breadcrumbs.html browser-upgrade.html].each do |legacy_include|
  assert !active_layouts.include?(legacy_include), "Active layouts still depend on legacy include: #{legacy_include}"
end

%w[
  _sass/vendor
  _sass/layout
  _sass/theme
  assets/js/main.min.js
  assets/js/_main.js
  assets/js/plugins
  assets/webfonts
  package.json
  _data/authors.yml
  _data/ui-text.yml
  _includes/analytics.html
  _includes/analytics-providers
  images/profile.jpg
  .github/ISSUE_TEMPLATE
].each do |legacy_path|
  assert !File.exist?(File.join(ROOT, legacy_path)), "Dormant legacy path must be removed: #{legacy_path}"
end

single_layout = File.read(File.join(ROOT, '_layouts', 'single.html'))
about_source = File.read(File.join(ROOT, '_pages', 'about.md'))
about_front_matter, about_body = about_source.split(/^---\s*$\n?/, 3).last(2)
assert single_layout.include?('page.intro'), 'Homepage hero must read its introduction from page front matter'
assert about_front_matter.include?('intro:'), 'Homepage front matter must define its hero introduction'
assert about_front_matter.include?('interests:'), 'Homepage front matter must define research interest pills'
assert about_front_matter.include?('representations change during'),
       'Homepage introduction must describe how representations change'
assert about_front_matter.include?('explain and steer model behavior'),
       'Homepage introduction must connect representations to explaining and steering behavior'
assert about_front_matter.include?('AI agents, guided by humans'),
       'Homepage introduction must name the agentic interpretability direction, as the PDF CV does'
assert about_body.strip == '{% include homepage-showcase.html %}',
       'Homepage body must only invoke the homepage showcase include'
assert !single_layout.include?('Researcher &amp; PhD student'), 'Homepage must not render the removed eyebrow'
assert single_layout.include?('images/profile.webp'), 'Homepage must use the compressed portrait'
assert !about_body.match?(/^## Contact\s*$/), 'Homepage body must not render a Contact section'
footer_source = File.read(File.join(ROOT, '_includes', 'editorial-footer.html'))
assert !footer_source.include?('Sitemap'), 'Footer must not render a Sitemap link'
typography_source = File.read(File.join(ROOT, '_sass', 'editorial', '_typography.scss'))
hero_lead_style = typography_source.scan(/\.site-hero__lead\s*\{.*?\}/m).join("\n")
assert hero_lead_style.include?('font-family: var(--font-body)'), 'Homepage introduction must use the body font'
assert hero_lead_style.include?('font-size: var(--text-lg)'), 'Homepage introduction must use a readable body size'
layout_source = File.read(File.join(ROOT, '_sass', 'editorial', '_layout.scss'))
portrait_style = layout_source.scan(/\.site-hero__portrait(?:\s+img)?\s*\{.*?\}/m).join("\n")
assert portrait_style.include?('width: 10rem'), 'Homepage portrait must not over-enlarge the low-resolution source'
assert portrait_style.include?('aspect-ratio: 1'), 'Homepage portrait must preserve the square source framing'
assert portrait_style.include?('object-fit: contain'), 'Homepage portrait must not crop the source image'
assert homepage.include?('href="https://www.osu.edu/">The Ohio State University</a>'),
       'Homepage institution must be linked'
assert homepage.include?('class="link--person">Zhihui Zhu</a>'), 'Homepage advisor must use the person link style'
social_links = homepage[%r{<nav class="social-links".*?</nav>}m]
assert social_links, 'Homepage must include the social link navigation'
expected_social_links = ['GitHub', 'Google Scholar', 'Email', 'X']
social_positions = expected_social_links.map { |label| social_links.index(%(aria-label="#{label}")) }
assert social_positions.all?, 'Homepage must include GitHub, Google Scholar, Email, and X links'
assert social_positions == social_positions.sort, 'Homepage social links must preserve the requested order'
assert social_links.scan(/<a\b/).length == 4, 'Homepage social navigation must contain exactly four links'
assert social_links.include?('/assets/images/google-scholar.svg'), 'Homepage must use the requested Google Scholar logo'
assert social_links.include?('href="https://x.com/XudongZhu3944"'), 'Homepage must use the configured X profile'
assert !social_links.match?(/ORCID|arXiv/), 'Homepage social navigation must not include ORCID or arXiv'
expected_interests = ['Representation Learning', 'Interpretability', 'Representation & Behavior Steering',
                      'Training Dynamics', 'Agent Behavior Control']
interest_positions = expected_interests.map { |interest| homepage.index(%(<li class="interest-pill">#{interest}</li>)) }
assert interest_positions.all?, 'Homepage must include every requested research interest pill'
assert interest_positions == interest_positions.sort,
       'Homepage research interest pills must preserve the requested order'
assert !about_body.match?(/^#\s+Xudong Zhu\s*$/), 'Homepage body must not repeat the hero heading'

assert homepage.include?('site-hero'), 'Missing editorial hero markup'
assert homepage.include?('interest-pill'), 'Missing research interest pills'
assert homepage.include?('theme-toggle'), 'Missing theme toggle'
assert main_css.include?('.homepage-showcase{') && main_css.include?('padding-bottom:var(--space-9)'),
       'Homepage showcase must leave breathing room above the footer'
assert main_css.include?('padding-bottom:var(--space-8)'),
       'Homepage showcase must preserve footer breathing room on mobile'
post_layout = File.read(File.join(ROOT, '_layouts/post.html'))
assert post_layout.include?('data-post-toc') && post_layout.include?('post-toc.js'), 'Posts must have an outline sidebar'
assert post_layout.include?('page.toc != false'), 'Posts must be able to turn the outline off'
toc_js = File.read(site_file('assets/js/post-toc.js'))
assert toc_js.include?('h2') && toc_js.include?("addEventListener('scroll'") && toc_js.include?('aria-current'),
       'Outline must list headings and track the current one while scrolling'
assert main_css.include?('.post-toc') && main_css.include?('position:sticky'), 'Outline must stay visible while scrolling'
assert main_css.include?('overflow-x:clip'), 'Body must clip overflow without becoming a scroll container, or sticky breaks'
assert toc_js.include?('tocLabel'), 'Headings must be able to set a shorter outline label'
assert !File.read(File.join(ROOT, '_posts/2026-10-01-research-templates.md')).include?('read_time: false'),
       'Templates post must show its reading time, as the blog list does'
assert main_css.include?('Crimson Pro'), 'Missing Crimson Pro typography'
assert main_css.include?('Inter'), 'Missing Inter typography'
assert main_css.include?('--color-bg'), 'Missing background design token'
assert main_css.include?('--color-accent'), 'Missing indigo accent token'
assert main_css.include?('--color-warm'), 'Missing terracotta accent token'
# Small warm labels must stay readable on every light background they sit on (WCAG AA, 4.5:1).
light_tokens = File.read(File.join(ROOT, '_sass', 'editorial', '_tokens.scss'))[/:root \{.*?\n\}/m]
token = lambda do |name|
  light_tokens[/--color-#{name}: (#\h{6});/, 1] or abort "--color-#{name} must be a six-digit hex colour for the contrast check"
end
luminance = lambda do |hex|
  red, green, blue = hex.delete('#').scan(/../).map do |channel|
    value = channel.to_i(16) / 255.0
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055)**2.4
  end
  0.2126 * red + 0.7152 * green + 0.0722 * blue
end
%w[bg surface surface-raised warm-soft].each do |background|
  contrast = (luminance.call(token.call(background)) + 0.05) / (luminance.call(token.call('warm')) + 0.05)
  assert contrast >= 4.5, "Warm text on --color-#{background} has contrast #{contrast.round(2)}, below 4.5"
end
assert main_css.include?('64rem'), 'Missing 1024px container'
assert main_css.include?('overflow-x:hidden'), 'Missing horizontal overflow guard'

puts 'Structural and content regression checks passed'

assert File.exist?(site_file('blog/2026/research-templates/index.html')),
       'Research templates must be published'
%w[index.html blog/index.html feed.xml sitemap.xml sitemap/index.html].each do |path|
  content = File.read(site_file(path))
  assert content.include?('/blog/2026/research-templates/'),
         "Published research templates post is missing from #{path}"
end

news_section = homepage[%r{<section class="showcase-section showcase-section--news".*?</section>}m]
assert news_section, 'Homepage must include a News section'
assert homepage.index('showcase-section--news') < homepage.index('showcase-section--publications'),
       'News must appear before Publications'
assert !homepage.include?('From Emergence to Control'), 'News must name the Self-Reflection paper by its published title'
assert !blog_page.include?('archive__lead'), 'Blog page must not render a subtitle line'

assert publications_page.scan('>Code</a>').length == 5, 'Publications page must link code for every paper'
assert cv_page.scan('>Project Page</a>').length == 5, 'CV publications must link each project page'
assert cv_page.include?('id="cv-experience-title">Education</h2>'), 'CV must label its education section'


['UESTC', 'Zhao Kang', 'Dong Hao'].each do |content|
  assert homepage.include?(content), "Homepage intro must mention: #{content}"
  assert cv_page.include?(content), "CV summary must mention: #{content}"
end
assert !cv_page.include?('Linear Representation Hypothesis'), 'CV must not show the outdated summary'
assert cv_page.include?('Model-Editing Agents (ongoing)') && !cv_page.match?(/<a href=""[^>]*>Model-Editing Agents/),
       'A related project without a public URL is plain text, not an empty link'
assert !cv_page.match?(/<a href="">/), 'CV must not render empty links'

%w[abstopk self-reflection fcds].each do |slug|
  assert File.file?(site_file("files/papers/#{slug}.pdf")), "Missing hosted paper PDF: #{slug}"
end

project_template = File.read(site_file('blog/2026/research-templates/project/index.html'))
assert project_template.include?('noindex'), 'Project template demo must stay out of search results'
assert !File.read(site_file('sitemap.xml')).include?('/blog/2026/research-templates/project/'), 'Project template demo must stay out of the sitemap'
assert !File.exist?(site_file('templates/project/index.html')), 'Project template must live under its blog post'

# Search results and link previews: every page describes itself and offers an image.
sitemap_page = CGI.unescapeHTML(File.read(site_file('sitemap/index.html')))
[homepage, publications_page, cv_page, blog_page, sitemap_page].each do |html|
  assert html.match?(/<meta property="og:description" name="description" content="[^"]+">/),
         'Every page needs a meta description'
  assert html.include?('<meta property="og:image"') && html.include?('<meta name="twitter:card"'),
         'Every page needs a link-preview image and card type'
end
descriptions = [homepage, publications_page, cv_page, blog_page].map do |html|
  html[/<meta property="og:description" name="description" content="([^"]+)">/, 1]
end
assert descriptions.uniq.length == 4, 'Home, Publications, CV, and Blog must each describe themselves in their own words'
same_as = homepage[/"sameAs"\s*:\s*\[(.*?)\]/m, 1]
assert same_as && same_as.include?('"https://') && !same_as.include?('"http://'),
       'Structured data must list the profile links, all over https'
assert !homepage.match?(/"@type"\s*:\s*"Organization"/), 'A personal site is a Person, not an Organization'

# The sitemap page lists only pages a reader can open, each with a title.
assert !sitemap_page.match?(%r{<a href="[^"]*"[^>]*>\s*</a>}), 'Sitemap must not list untitled entries'
assert sitemap_page.include?('rel="permalink">Home</a>'), 'Sitemap must list the home page'
assert !sitemap_page.include?('/publications/prefix-steering/'), 'Sitemap must not list redirect-only entries'
sitemap_xml = File.read(site_file('sitemap.xml'))
project_urls.each do |project, permalink|
  assert sitemap_page.include?(%(href="https://xudongzhu.com#{project}")), "Sitemap must list the project page #{project}"
  assert !sitemap_page.include?(%(href="https://xudongzhu.com#{permalink}")) && !sitemap_xml.include?("<loc>https://xudongzhu.com#{permalink}</loc>"),
         "Sitemaps must not list the redirect-only address #{permalink}"
end

assert main_css.include?('body>main{flex:1 0 auto}'), 'Footer must stay at the bottom of short pages'

# Keyboard users can skip the navigation on every page built from the default layout.
post_page = File.read(site_file('blog/2026/research-templates/index.html'))
not_found_page = File.read(site_file('404.html'))
[homepage, publications_page, cv_page, blog_page, sitemap_page, post_page, not_found_page].each do |html|
  target = html[/<a class="skip-link" href="#([\w-]+)">/, 1]
  assert target && html.include?(%(<main id="#{target}")), 'Every page needs a skip link that points at its main content'
end
assert homepage.include?('<main id="content"'), 'The home page must not take the inner pages\' #main column styles'
assert main_css.include?('.skip-link:focus{top:'), 'The skip link must appear when it receives focus'

# Comments: giscus shows each post's GitHub Discussion, on posts only, after the reader presses a button.
assert post_page.match?(%r{<div class="giscus" id="comments_thread" data-comments data-repo="xzAscC/xzAscC\.github\.io" data-repo-id="R_[\w-]+" data-category="Announcements" data-category-id="DIC_[\w-]+" data-term="blog/2026/research-templates/" data-backlink="https://xudongzhu\.com/blog/2026/research-templates/" data-lang="en">}),
       'Posts must carry the giscus settings, their own thread name, and the live address to link back to'
assert post_page.match?(%r{data-lang="en">\s*<button class="button button--secondary post-comments__show" type="button" data-comments-show>Show comments</button>\s*</div>}),
       'Posts must show a "Show comments" button in place of the comment box'
assert main_css.include?('.no-js .post-comments__show{display:none}'), 'Without JavaScript the button does nothing, so it must not show'
assert !post_page.include?('Comments are not available yet'), 'Posts must not show a placeholder in place of comments'
comments_js = File.read(File.join(ROOT, 'assets', 'js', 'comments.js'))
assert comments_js.include?('"https://giscus.app"') && comments_js.include?('[data-comments-show]') &&
       comments_js.include?('setConfig') && comments_js.include?('event.origin !== giscusOrigin'),
       'Comments must load on a press, follow the site theme, and accept messages from giscus only'
assert comments_js.include?('createElement("iframe")') && !comments_js.include?('createElement("script")'),
       'The page must build the comment frame itself and run no script from giscus.app'
assert comments_js.include?('term: holder.dataset.term') && comments_js.include?('strict: "1"') &&
       comments_js.include?('backLink: holder.dataset.backlink'),
       'A thread must be named by the post address, matched exactly, and link back to the live post'
assert comments_js.include?('"giscus-session"') && comments_js.include?('resizeHeight') && comments_js.include?('signOut'),
       'The frame must keep the sign-in session, follow its height, and handle sign-out'
assert main_css.include?('.giscus-frame{width:100%;min-height:150px;border:none;color-scheme:light dark}'),
       'The frame needs the styles that giscus.app/default.css used to give it'
Dir.glob(File.join(SITE, '**', '*.html')).each do |path|
  assert !File.read(path).match?(%r{<script\b[^>]*\bsrc=["']?https://giscus\.app}), "No page may load a script from giscus.app, but #{path} does"
end
assert !comments_js.include?('client.js"') && !comments_js.include?('/client.js`'), 'comments.js must not load giscus.app/client.js'
# The frame loads only on a press or on the return from GitHub's sign-in: exactly two calls of load().
assert comments_js.scan(/\bload\(\)/).length == 2, 'Comments must load only on a press or on the return from the sign-in'
assert comments_js.include?('history.replaceState(') && comments_js.include?('store.removeItem(sessionKey)'),
       'The session must leave the address, and sign-out must forget it'
# The files as written, not unescaped: the blog index carries every post's text, which may mention the script.
%w[index.html publications/index.html cv-json/index.html blog/index.html].each do |path|
  assert !File.read(site_file(path)).include?('<script type="module" src="/assets/js/comments.js"'),
         "Only posts load the comment script, but #{path} does"
end
assert !File.exist?(site_file('giscus.json')), 'giscus.json is repository configuration, not a page'
assert comments_js.include?('searchParams.delete("giscus")'),
       'The sign-in session must leave the address, so that a shared link does not pass it on'

# Drafts and unpublished posts get no comment section, however they are marked: pressing the button in a preview
# would send their text to giscus and could open a public thread. Build the site once more with one post of each
# kind, next to a normal post that must keep its comments.
Dir.mktmpdir do |tmp|
  source = File.join(tmp, 'source')
  Dir.mkdir(source)
  Dir.children(ROOT).each do |entry|
    next if entry.start_with?('.') || %w[_drafts _posts _site].include?(entry)
    File.symlink(File.join(ROOT, entry), File.join(source, entry))
  end
  posts = {
    '_drafts/check-draft-folder.md' => '',
    '_posts/2026-01-01-check-draft-flag.md' => 'draft: true',
    '_posts/2026-01-02-check-unpublished.md' => 'published: false',
    '_posts/2026-01-03-check-published.md' => ''
  }
  posts.each do |path, line|
    FileUtils.mkdir_p(File.join(source, File.dirname(path)))
    File.write(File.join(source, path), "---\ntitle: Check\n#{line}\n---\nText.\n")
  end
  # Run in that folder: Jekyll 3 takes _layouts from the working directory when it has one.
  built = system({ 'BUNDLE_GEMFILE' => File.join(ROOT, 'Gemfile') },
                 'bundle', 'exec', 'jekyll', 'build', '--quiet', '--drafts', '--unpublished',
                 '--source', source, '--destination', File.join(tmp, 'site'), chdir: source, out: File::NULL)
  assert built, 'The site with test drafts must build'
  built_post = ->(slug) { File.read(Dir.glob(File.join(tmp, 'site', 'blog', '*', slug, 'index.html')).fetch(0)) }
  assert built_post.call('check-published').include?('data-comments'), 'A published post must have comments'
  %w[check-draft-folder check-draft-flag check-unpublished].each do |slug|
    assert !built_post.call(slug).include?('data-comments'), "Drafts and unpublished posts must not have comments: #{slug}"
  end
end
giscus_rules = JSON.parse(File.read(File.join(ROOT, 'giscus.json')))
allowed = lambda do |origin|
  giscus_rules['origins'].include?(origin) || giscus_rules['originsRegex'].any? { |pattern| Regexp.new(pattern).match?(origin) }
end
assert allowed.call(config_yaml[/^url\s*:\s*(\S+)/, 1]) && allowed.call('http://127.0.0.1:4000') &&
       allowed.call('http://localhost:4001') && allowed.call('http://0.0.0.0:4000'),
       'giscus.json must allow the live site and local previews'
assert !allowed.call('https://example.com') && !allowed.call('http://localhost:4000.example.com'),
       'giscus.json must not let other sites show these threads'
[config_yaml, File.read(File.join(ROOT, 'README.md')), main_css].each do |text|
  assert !text.match?(/waline/i), 'The unused Waline setup must be gone'
end
project_js = File.read(File.join(ROOT, 'assets', 'js', 'project.js'))
storage_listener = /addEventListener\((["'])storage\1/ # either quote style
assert dark_toggle_source.match?(storage_listener) && project_js.match?(storage_listener),
       'A theme change must reach other tabs and embedded project pages'
assert project_js.include?("matchMedia('(prefers-color-scheme: dark)').addEventListener('change'"),
       'A project page without a saved theme must follow operating-system changes, as the site does'
