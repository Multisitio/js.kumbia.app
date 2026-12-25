from html import escape
from xml.etree.ElementTree import Element, SubElement, tostring
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
from docs.highlight import highlight
from docs.methods import Methods, inline_label
from docs.attributes import Attributes

root = Path(__file__).resolve().parent
web = root / 'web'
modules = sorted((root / 'src').glob('*.js'))
bundle = ''.join(path.read_text(encoding='utf-8') for path in modules)
(web / 'javascript').mkdir(exist_ok=True)
version = re.search(r'/\* KumbiaJS ([0-9.]+) \|', bundle)[1]
filename = f'kumbia-{version}.js'
(web / 'javascript' / filename).write_text(bundle, encoding='utf-8', newline='\n')
demo_dir = root / 'docs/channel-demo'
def demo_source(path):
	return path.read_text(encoding='utf-8').replace('@KUMBIA_VERSION@', version)

with ZipFile(web / 'kumbia-channel-demo.zip', 'w') as archive:
	for path in sorted(demo_dir.iterdir(), key=lambda p: p.name):
		if path.is_file() and path.suffix in {'.php', '.txt'}:
			archive.writestr(ZipInfo('ficha-demo/' + path.name), demo_source(path), ZIP_DEFLATED)
	archive.writestr(ZipInfo('ficha-demo/' + filename), (web / 'javascript' / filename).read_bytes(), ZIP_DEFLATED)
sections = json.loads((root / 'docs/reference.json').read_text(encoding='utf-8'))
(web / 'contents').mkdir(exist_ok=True)

methods = Methods(root, sections)
attributes = Attributes(root, methods)
reading_order = [
	(title, slug, '/' if slug == 'introduction' else methods.url(slug))
	for title, slug, *_ in sections
	if slug == 'introduction' or methods.groups[slug]
]
reading_positions = {slug: i for i, (_, slug, _) in enumerate(reading_order)}

def reference_pager(slug):
	if slug not in reading_positions:
		return ''
	pos = reading_positions[slug]
	links = []
	if pos:
		title, _, url = reading_order[pos - 1]
		links.append(f'<a href="{url}" rel="prev"><span aria-hidden="true">←</span> {escape(title)}</a>')
	if pos + 1 < len(reading_order):
		title, _, url = reading_order[pos + 1]
		links.append(f'<a href="{url}" rel="next">{escape(title)} <span aria-hidden="true">→</span></a>')
	return '<nav aria-label="Reference navigation">' + ''.join(links) + '</nav>'


def layout(title, slug, body):
	menu = methods.navigation(slug)
	pager = reference_pager(slug)
	if pager:
		body += '\n\t\t\t\t' + pager
	style_version = "261208-reference-family-links"
	return f'''<!doctype html>
<html lang="en" data-color="yellow" data-theme="dark">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{escape(title)} | KumbiaJS</title>
	<link rel="stylesheet" href="https://css.kumbia.app/css/kumbia.min.css?v=261225-data-action">
	<link rel="stylesheet" href="/css/docs.css?v={style_version}-github-ribbon-1-data-action">
	<link rel="icon" href="/favicon.svg?v=261206-js" type="image/svg+xml" sizes="any">
	<script src="/javascript/{filename}" defer></script>
	<script src="/javascript/docs.js?v={style_version}" defer></script>
</head>
<body>
	<a data-doc-github href="https://github.com/Multisitio/js.kumbia.app" aria-label="KumbiaJS on GitHub"><svg viewBox="0 0 88 88" aria-hidden="true"><path fill="currentColor" d="M0 0H35L88 53V88Z"/><text x="52.5" y="35" text-anchor="middle" dominant-baseline="middle" transform="rotate(45 52.5 35)">GitHub</text></svg></a>
	<nav aria-label="Site">
		<a href="#aside-reference" data-doc-menu><img alt="" src="/img/icons/md/menu.svg" width="24" height="24">Menu</a>
		<a href="/" data-doc-brand><img src="/img/kumbiajs.svg?v=261206-family" alt="KumbiaJS"><i>Declarative JavaScript framework</i></a>
	</nav>
	<main>
		<section data-doc-layout aria-label="Documentation">
			<aside id="aside-reference" aria-label="Reference">
				<ul>{menu}</ul>
				{attributes.navigation(slug)}
			</aside>
			<a href="#overlay" id="overlay" aria-label="Close menu"></a>
			<section>
				<h1><span aria-hidden="true">👉</span> {inline_label(title)}</h1>
				{body}
			</section>
		</section>
		<footer><p>KumbiaJS {version} · <a href="https://css.kumbia.app/">KumbiaCSS</a></p></footer>
	</main>
</body>
</html>
'''

base = 'https://js.kumbia.app'
reference = [
	f'# KumbiaJS {version} reference',
	'',
	f'Applies to [KumbiaJS {version}]({base}/javascript/{filename}).',
	f'For older markup, see the [migration guide]({base}/contents/migration.html).',
	f'See [what changed]({base}/changelog.md) across the published releases.',
	''
]
sitemap = Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')

for title, slug, intro, examples in sections:
	intro = intro.replace('@KUMBIA_VERSION@', version)
	address = base + ('/' if slug == 'introduction' else f'/contents/{slug}.html')
	SubElement(SubElement(sitemap, 'url'), 'loc').text = address
	reference.extend([f'## {title}', '', f'[Web guide]({address})', '', intro, ''])
	body = [f'<p>{escape(intro)}</p>']
	if slug == 'introduction':
		min_link = '<p><a download href="/javascript/kumbia-3.3.0.min.js">Download minified 3.3.0</a></p>' if version == '3.3.0' else ''
		body.append(f'<p><a role="button" download href="/javascript/{filename}">Download KumbiaJS {version}</a></p>{min_link}<p><a href="#quick-start">Start in 2 minutes</a> · <a href="/reference.md">Reference (Markdown)</a> · <a href="/changelog.md">Changelog</a></p>')
	if slug == 'introduction':
		body.append('<hr>\n' + (root / 'docs/introduction-principles.html').read_text(encoding='utf-8').rstrip())
	if slug == 'channels':
		body.append('<p><a role="button" download href="/kumbia-channel-demo.zip">Download the PHP + KumbiaJS demo</a></p>')
	for heading, description, code, *flags in examples:
		description = description.replace('@KUMBIA_VERSION@', version)
		demo = not flags or flags[0]
		label = escape(heading)
		quick = slug == 'introduction' and heading == 'Start in 2 minutes'
		if quick:
			label += ' <span aria-hidden="true">👇</span>'
		anchor = ' id="quick-start"' if quick else ''
		body.append(f'<hr><h2{anchor}>{label}</h2><p>{escape(description)}</p>')
		reference.extend([f'### {heading}', '', description, ''])
		if not code:
			continue
		if demo:
			body.append(f'<fieldset data-live-example><legend>Live example</legend>\n{code}\n</fieldset>')
		if slug == 'channels' and len(flags) > 1:
			file = flags[1]
			source = demo_source(demo_dir / file)
			language = 'php'
			nav_label = 'View ' + escape(file)
		else:
			source = f'<script src="{filename}" defer></script>\n' + code if quick else code
			language = 'javascript' if slug == 'api' else 'html'
			nav_label = 'View JavaScript' if language == 'javascript' else 'View HTML'
		colored = highlight(source, language)
		fence = '`' * max([3, *(len(part) + 1 for part in re.findall(r'`+', source))])
		reference.extend([fence + language, source.rstrip('\n'), fence, ''])
		body.append(f'<details><summary>{nav_label}</summary><section><code data-language="{language}">{colored}</code></section></details>')
	if slug == 'introduction':
			body.append('<p>Previous 3.x: <a download href="/javascript/kumbia-3.2.1.js">3.2.1</a> · <a download href="/javascript/kumbia-3.2.0.js">3.2.0</a> · <a download href="/javascript/kumbia-3.1.0.js">3.1.0</a> · <a download href="/javascript/kumbia-3.0.0.js">3.0.0</a>. Using the previous syntax? <a download href="/javascript/kumbia.js">Download KumbiaJS 2.6.0</a> or read the <a href="/contents/migration.html">migration guide</a>.</p>')
	page = layout(title, slug, '\n'.join(body))
	(web / f'contents/{slug}.html').write_text(page, encoding='utf-8', newline='\n')
	if slug == 'introduction':
		(web / 'index.html').write_text(page, encoding='utf-8', newline='\n')

for entry in methods.entries:
	address = base + methods.url(entry['slug'])
	SubElement(SubElement(sitemap, 'url'), 'loc').text = address
	body, markdown = methods.page(entry)
	(web / address.removeprefix(base).lstrip('/')).write_text(
		layout(entry['label'], entry['slug'], body), encoding='utf-8', newline='\n'
	)
	reference.extend(markdown)

for entry in attributes.entries:
	address = base + methods.url(entry['name'])
	SubElement(SubElement(sitemap, 'url'), 'loc').text = address
	body, markdown = attributes.page(entry)
	(web / address.removeprefix(base).lstrip('/')).write_text(
		layout(entry['name'], entry['name'], body), encoding='utf-8', newline='\n')
	reference.extend(markdown)

(web / 'reference.md').write_text('\n'.join(reference), encoding='utf-8', newline='\n')
(web / 'sitemap.xml').write_bytes(tostring(sitemap, encoding='utf-8', xml_declaration=True) + b'\n')
