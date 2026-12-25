"""Attribute-oriented reference; operations remain on their existing pages."""
import json
from html import escape
from docs.methods import block, fenced

class Attributes:
	def __init__(self, root, methods):
		self.methods = methods
		self.entries = json.loads((root / 'docs/attributes.json').read_text(encoding='utf-8'))
		names = [entry['name'] for entry in self.entries]
		if len(names) != len(set(names)) or names != sorted(names):
			raise ValueError('Attribute names must be distinct and sorted.')
		if set(names) & (set(methods.by_slug) | set(methods.labels)):
			raise ValueError('Duplicate attribute page.')

	def navigation(self, current):
		names = {e['name'] for e in self.entries}
		opened = ' open' if current in names else ''
		links = ''.join(self.methods.link(e['name'], e['name'], '', e['name'] == current) for e in self.entries)
		return '<details' + opened + '><summary>Data attributes</summary>' + links + '</details>'

	def page(self, entry):
		name = entry['name']
		state = entry['status']
		status = {'stable': 'Included in the 3.3.0 distribution.', 'source': 'Local source only; not included in the documented 3.3.0 distribution.', 'candidate': 'Local 3.8.x candidate; not released with 3.3.0.'}[state]
		body = ['<p>' + escape(entry['description']) + '</p>', '<p><strong>' + escape(status) + '</strong></p>']
		md = ['## ' + name, '', '[Web reference](https://js.kumbia.app' + self.methods.url(name) + ')', '', entry['description'], '', '**Version:** ' + status, '']
		for label, field in [('Where to use it','where'), ('Values and default','values'), ('Behaviour and notes','notes')]:
			body.append('<hgroup><h2>' + label + '</h2><p>' + escape(entry[field]) + '</p></hgroup>')
			md.extend(['**' + label + ':** ' + entry[field], ''])
		if entry.get('method'):
			method = self.methods.by_slug[entry['method']]
			examples = self.methods.examples_for(method)
			if not examples:
				raise ValueError('No example for ' + name)
			example = next((e for e in examples if e[3]), examples[0])
			_, _, code, live, language = example
			if name == 'data-ch':
				live = False
		else:
			code = entry['example']
			live = state == 'stable'
			language = 'html'
		body.append('<h2>Example</h2>')
		if live:
			body.append('<fieldset data-live-example><legend>Live example</legend>\n' + code + '\n</fieldset>')
			body.append('<details><summary>View HTML</summary><section>' + block(code, language) + '</section></details>')
		else:
			body.append('<p>' + ('The channel example needs an authorized server; use the complete local PHP demo linked below.' if name == 'data-ch' else 'The markup is shown for the local implementation; it is not run by the 3.3.0 documentation script.') + '</p>')
			body.append(block(code, language))
		md.extend(fenced(code, language))
		related = [e for e in self.methods.entries if e['label'].startswith(name + ':')]
		if entry.get('method') and not related:
			related = [self.methods.by_slug[entry['method']]]
		if name == 'data-ch':
			body.append('<p><a href="/contents/channels.html">Read the full channel guide and download the local PHP example</a>.</p>')
		if related:
			body.append('<h2>Operations</h2><p>' + ' · '.join(self.methods.link(e['label'], e['slug']) for e in related) + '</p>')
			md.extend(['**Operations:** ' + ', '.join('[' + e['label'] + '](https://js.kumbia.app' + self.methods.url(e['slug']) + ')' for e in related), ''])
		return '\n'.join(body), md
