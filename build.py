from html import escape
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
from docs.highlight import highlight

root = Path(__file__).resolve().parent
web = root / 'web'
modules = sorted((root / 'src').glob('*.js'))
bundle = ''.join(path.read_text(encoding='utf-8') for path in modules)
(web / 'javascript').mkdir(exist_ok=True)
version = re.search(r'/\* KumbiaJS ([0-9.]+) \|', bundle)[1]
filename = f'kumbia-{version}.js'
(web / 'javascript' / filename).write_text(bundle, encoding='utf-8', newline='\n')
demo_dir = root / 'docs/channel-demo'
with ZipFile(web / 'kumbia-channel-demo.zip', 'w') as archive:
	for path in sorted([*demo_dir.iterdir(), web / 'javascript/kumbia-3.1.0.js'], key=lambda p: p.name):
		archive.writestr(ZipInfo('ficha-demo/' + path.name), path.read_bytes().replace(b'\r\n', b'\n'), ZIP_DEFLATED)
sections = json.loads((root / 'docs/reference.json').read_text(encoding='utf-8'))
(web / 'contents').mkdir(exist_ok=True)

def layout(title, slug, body):
	menu = '\n'.join(
		f'<li><a href="/contents/{key}.html"' + (' aria-current="page"' if key == slug else '') + f'>{escape(label)}</a></li>'
		for label, key, *_ in sections
	)
	style_version = "2600-pygments-headings"
	return f'''<!doctype html>
<html lang="en" data-color="yellow" data-theme="dark">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{escape(title)} | KumbiaJS</title>
	<link rel="stylesheet" href="https://css.kumbia.app/css/kumbia.min.css?v=26120702">
	<link rel="stylesheet" href="/css/docs.css?v={style_version}">
	<link rel="icon" href="/favicon.svg?v=261206-js" type="image/svg+xml" sizes="any">
	<script src="/javascript/{filename}" defer></script>
</head>
<body>
	<nav aria-label="Site">
		<a href="#aside-reference" data-doc-menu><img alt="" src="/img/icons/md/menu.svg" width="24" height="24">Menu</a>
		<a href="/" data-doc-brand><img src="/img/kumbiajs.svg?v=261206-family" alt="KumbiaJS"><i>Declarative JavaScript framework</i></a>
	</nav>
	<main>
		<section data-doc-layout aria-label="Documentation">
			<aside id="aside-reference" aria-label="Reference">
				<ul>{menu}</ul>
			</aside>
			<a href="#overlay" id="overlay" aria-label="Close menu"></a>
			<section>
				<h1><span aria-hidden="true">👉</span> {escape(title)}</h1>
				{body}
			</section>
		</section>
		<footer><p>KumbiaJS {version} · <a href="https://css.kumbia.app/">KumbiaCSS</a></p></footer>
	</main>
</body>
</html>
'''

for title, slug, intro, examples in sections:
	body = [f'<p>{escape(intro)}</p>']
	if slug == 'introduction':
		body.append(f'<p><a role="button" download href="/javascript/{filename}">Download KumbiaJS {version}</a> <a href="/contents/ajax.html">Explore the reference</a></p>')
		body.append('<p>Previous 3.x: <a download href="/javascript/kumbia-3.0.0.js">KumbiaJS 3.0.0</a>. Using the previous syntax? <a download href="/javascript/kumbia.js">Download KumbiaJS 2.6.0</a> or read the <a href="/contents/migration.html">migration guide</a>.</p>')
	if slug == 'channels':
		body.append('<p><a role="button" download href="/kumbia-channel-demo.zip">Download the PHP + KumbiaJS demo</a></p>')
	for heading, description, code, *flags in examples:
		demo = not flags or flags[0]
		label = escape(heading)
		if slug == 'introduction' and heading == 'Install':
			label += ' <span aria-hidden="true">👇</span>'
		body.append(f'<hr><h2>{label}</h2><p>{escape(description)}</p>')
		if not code:
			continue
		if demo:
			body.append(f'<fieldset data-live-example><legend>Live example</legend>\n{code}\n</fieldset>')
		if slug == 'channels' and len(flags) > 1:
			file = flags[1]
			colored = highlight((demo_dir / file).read_text(encoding='utf-8'), 'php')
			nav_label = 'View ' + escape(file)
		else:
			is_js = slug == 'api'
			colored = highlight(code, 'javascript' if is_js else 'html')
			nav_label = 'View JavaScript' if is_js else 'View HTML'
		body.append(f'<details><summary>{nav_label}</summary><pre><code>{colored}</code></pre></details>')
	page = layout(title, slug, '\n'.join(body))
	(web / f'contents/{slug}.html').write_text(page, encoding='utf-8', newline='\n')
	if slug == 'introduction':
		(web / 'index.html').write_text(page, encoding='utf-8', newline='\n')
