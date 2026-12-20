require 'uri'
require 'yaml'

# Issue #16: scripts and stylesheets from another origin run with the page's full rights, so each one
# must name an exact version and carry an integrity hash. The built site shows the tags pages really load;
# the layouts and includes add the tags that only pages with a diagram or chart would show.
ROOT = File.expand_path('..', __dir__)
SITE = File.join(ROOT, '_site')
SITE_HOST = URI(YAML.safe_load_file(File.join(ROOT, '_config.yml'))['url']).host

def assert(condition, message)
  abort message unless condition
end

# Quoted or unquoted attribute values: an unquoted src would otherwise slip past the check.
def attribute(tag, name)
  match = tag.match(/\s#{name}\s*=\s*(?:(["'])(.*?)\1|([^\s"'>]+))/i)
  match && (match[2] || match[3])
end

def foreign?(url)
  return false unless url&.match?(%r{\A(?:https?:)?//}i)

  URI(url.start_with?('//') ? "https:#{url}" : url).host != SITE_HOST
end

def check(path)
  name = path.delete_prefix("#{ROOT}/")
  html = File.read(path)
  scripts = html.scan(/<script\b[^>]*>/i).map { |tag| [tag, attribute(tag, 'src')] }
  styles = html.scan(/<link\b[^>]*>/i).select { |tag| attribute(tag, 'rel').to_s.split.include?('stylesheet') }
                .map { |tag| [tag, attribute(tag, 'href')] }
  foreign = (scripts + styles).select { |_, url| foreign?(url) }
  foreign.each do |tag, url|
    assert url.match?(%r{[@/]\d+\.\d+\.\d+/}), "#{name}: #{url} must name an exact version"
    assert attribute(tag, 'integrity').to_s.match?(%r{\Asha(?:256|384|512)-[A-Za-z0-9+/]+={0,2}\z}),
           "#{name}: #{url} needs an integrity hash"
    assert attribute(tag, 'crossorigin') == 'anonymous', %(#{name}: #{url} needs crossorigin="anonymous")
  end
  # An inline module that imports from another origin would pass the tag check without a hash.
  # JSON-LD is data, not code, so it is skipped. A dynamic import of a variable cannot be checked, so it is refused.
  html.scan(%r{<script\b([^>]*)>(.*?)</script>}im).each do |attrs, code|
    next if attrs.match?(%r{type=["']?application/ld\+json}i)
    assert !code.match?(%r{\bimport\b[^;]*?["'`](?:https?:)?//}), "#{name}: an inline script imports code from another origin"
    assert !code.match?(/\bimport\s*\(\s*[^\s"'`]/), "#{name}: an inline script imports code from a computed address"
  end
  foreign.length
end

built = Dir.glob(File.join(SITE, '**', '*.html')).sum { |path| check(path) }
assert built.positive?, 'Expected the built math and project pages to load CDN libraries'
sources = Dir.glob(File.join(ROOT, '{_layouts,_includes}', '**', '*.html')).sum { |path| check(path) }

puts "CDN integrity checks passed (#{built} tags in the built site, #{sources} in layouts and includes)."
