from html import escape
import json
from pathlib import Path
from subprocess import run

root = Path(__file__).resolve().parent
web = root / 'web'
modules = sorted((root / 'src').glob('*.js'))
bundle = ''.join(path.read_text(encoding='utf-8') for path in modules)
(web / 'javascript').mkdir(exist_ok=True)
(web / 'javascript/kumbia.js').write_text(bundle, encoding='utf-8', newline='\n')
sections = json.loads((root / 'docs/reference.json').read_text(encoding='utf-8'))
snippets = [
	['javascript' if slug == 'api' else 'markup', code]
	for _, slug, _, examples in sections
	for _, _, code, *_ in examples if code
]
highlighted = iter(json.loads(run(
	['node', str(root / 'docs/highlight.cjs')], input=json.dumps(snippets),
	capture_output=True, encoding='utf-8', check=True
).stdout))
(web / 'contents').mkdir(exist_ok=True)

def layout(title, slug, body):
	menu = '\n'.join(
		f'<li><a href="/contents/{key}.html"' + (' aria-current="page"' if key == slug else '') + f'>{escape(label)}</a></li>'
		for label, key, *_ in sections
	)
	return f'''<!doctype html>
<html lang="en" data-color="green" data-theme="dark">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{escape(title)} | KumbiaJS</title>
	<link rel="stylesheet" href="https://css.kumbia.app/css/kumbia.min.css?v=26120605">
	<link rel="stylesheet" href="/css/docs.css?v=2600-examples">
	<link rel="icon" href="/favicon.svg?v=261206-js" type="image/svg+xml" sizes="any">
	<script src="/javascript/kumbia.js?v=2600" defer></script>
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
				<h1>{escape(title)}</h1>
				{body}
			</section>
		</section>
		<footer><p>KumbiaJS 2.6.0 · <a href="https://css.kumbia.app/">KumbiaCSS</a></p></footer>
	</main>
</body>
</html>
'''

for title, slug, intro, examples in sections:
	body = [f'<p>{escape(intro)}</p>']
	if slug == 'introduction':
		body.append('<p><a role="button" download href="/javascript/kumbia.js">Download KumbiaJS</a> <a href="/contents/ajax.html">Explore the reference</a></p>')
	for heading, description, code, *flags in examples:
		demo = not flags or flags[0]
		body.append(f'<hr><h2>{escape(heading)}</h2><p>{escape(description)}</p>')
		if not code:
			continue
		if demo:
			body.append(f'<fieldset data-live-example><legend>Live example</legend>\n{code}\n</fieldset>')
		is_js = slug == 'api'
		nav_label = 'View JavaScript' if is_js else 'View HTML'
		body.append(f'<details><summary>{nav_label}</summary><pre><code>{next(highlighted)}</code></pre></details>')
	page = layout(title, slug, '\n'.join(body))
	(web / f'contents/{slug}.html').write_text(page, encoding='utf-8', newline='\n')
	if slug == 'introduction':
		(web / 'index.html').write_text(page, encoding='utf-8', newline='\n')
