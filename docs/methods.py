"""Build individual references for the documented KumbiaJS operations."""
from html import escape
import json
import re

from docs.highlight import highlight


def inline_label(label):
	return escape(label).replace('buildUrlWithSegment', 'buildUrl<wbr>WithSegment')


def block(source, language):
	return f'<code data-language="{language}">{highlight(source, language)}</code>'


def fenced(source, language):
	fence = chr(96) * max([3, *(len(part) + 1 for part in re.findall(chr(96) + '+', source))])
	return [fence + language, source.rstrip('\n'), fence, '']


class Methods:
	def __init__(self, root, sections):
		self.sections = sections
		self.examples = {slug: examples for _, slug, _, examples in sections}
		self.labels = {slug: label for label, slug, _, _ in sections}
		self.groups = {slug: [] for slug in self.labels}
		file = root / 'docs/methods.json'
		self.entries = json.loads(file.read_text(encoding='utf-8'))
		for entry in self.entries:
			entry['slug'] = re.sub(r'[^A-Za-z0-9]+', '-', entry['label']).strip('-')
			if not self.examples_for(entry):
				raise ValueError(f'No example for {entry["label"]}.')
			self.groups[entry['parent']].append(entry)
		self.by_slug = {entry['slug']: entry for entry in self.entries}
		if len(self.by_slug) != len(self.entries) or self.by_slug.keys() & self.labels.keys():
			raise ValueError('Duplicate documentation path.')
		self.order = list(self.by_slug)

	@staticmethod
	def url(slug):
		return '/contents/' + slug + '.html'

	def link(self, label, slug, mark='', current=False):
		icon = f'<span aria-hidden="true">{mark}</span> ' if mark else ''
		active = ' aria-current="page"' if current else ''
		spoken = f' aria-label="{escape(label, quote=True)}"' if 'buildUrlWithSegment' in label else ''
		return f'<a href="{self.url(slug)}"{active}{spoken}>{icon}{inline_label(label)}</a>'

	def navigation(self, current):
		items = []
		for title, slug, *_ in self.sections:
			children = self.groups[slug]
			if slug == 'introduction':
				active = ' aria-current="page"' if slug == current else ''
				items.append(f'<li><a href="/"{active}><span aria-hidden="true">⮞</span> {escape(title)}</a></li>')
				items.append('<li><a href="/#quick-start"><span aria-hidden="true">⮞</span> Start in 2 minutes</a></li>')
			elif children:
				opened = ' open' if slug == current or any(e['slug'] == current for e in children) else ''
				items.append(f'<li><details name="reference-menu"{opened}>')
				items.append(f'<summary><span aria-hidden="true">⮞</span> {escape(title)}</summary><ul>')
				items.append('<li>' + self.link('Overview', slug, '✦', slug == current) + '</li>')
				items.extend(
					'<li>' + self.link(e['label'], e['slug'], '✦', e['slug'] == current) + '</li>'
					for e in children
				)
				items.append('</ul></details></li>')
			else:
				items.append('<li>' + self.link(title, slug, '⮞', slug == current) + '</li>')
		return '\n'.join(items)

	def links(self, entries):
		return '<ul>' + ''.join('<li>' + self.link(e['label'], e['slug']) + '</li>' for e in entries) + '</ul>'

	def examples_for(self, entry):
		example = entry['example']
		if example.startswith('@'):
			return [('Try it', '', example[1:], True, 'html')]
		if example.startswith('!'):
			return [('External JavaScript', '', example[1:], False, 'javascript')]
		result = []
		for index in map(int, example.split(',')):
			title, description, code, *flags = self.examples[entry['parent']][index]
			if entry['slug'] == 'data-attr-toggle':
				code = '\n'.join(line for line in code.splitlines() if 'data-attr="set,' not in line)
			if entry['slug'] == 'data-guard-confirm':
				code = code.replace('<p><button type="button" data-action="alert, A native browser alert.">Show an alert</button>\n','<p>')
			language = 'javascript' if entry['parent'] == 'api' else 'html'
			result.append((title, description, code, not flags or flags[0], language))
		if entry['slug'] == 'data-dom-remove-id':
			result.append(('Fragment returned by the server', '', '<span data-dom="remove-id, demo-row"></span>', False, 'html'))
		return result

	def page(self, entry):
		slug, label = entry['slug'], entry['label']
		parent = entry['parent']
		base = 'https://js.kumbia.app'
		examples = self.examples_for(entry)
		language = 'javascript' if parent == 'api' else 'html'
		body = [
			'<p>' + escape(entry['description']) + '</p>',
			'<p>' + self.link(self.labels[parent], parent, '⮞') + '</p>',
			'<h2 id="syntax">Syntax</h2>',
			block(entry['signature'], language),
		]
		md = ['## ' + label, '', f'[Web reference]({base}{self.url(slug)})', '', entry['description'], '']
		md.extend(fenced(entry['signature'], language))
		for title, field in [('Parameters','params'), ('Result','returns'), ('Errors and notes','notes')]:
			body.append(f'<h2>{title}</h2><p>{escape(entry[field])}</p>')
			md.extend([f'**{title}:** {entry[field]}', ''])
		body.append('<h2 id="examples">Examples <span aria-hidden="true">👇</span></h2>')
		md.extend(['### Examples', ''])
		if parent == 'channels':
			body.append('<p>These examples need an authorized server-side endpoint. See the '
				+ self.link('complete local PHP demo', 'channels')
				+ ' for the publisher, stream and fragment together.</p>')
		for title, description, code, live, language in examples:
			if len(examples) > 1:
				body.append('<h3>' + escape(title) + '</h3>')
				md.extend(['#### ' + title, ''])
			if len(examples) > 1 and description:
				body.append('<p>' + escape(description) + '</p>')
				md.extend([description, ''])
			if live:
				body.append('<fieldset data-live-example><legend>Live example</legend>\n' + code + '\n</fieldset>')
				body.append('<details><summary>View HTML</summary>' + block(code, language) + '</details>')
			else:
				body.append(block(code, language))
			md.extend(fenced(code, language))
		i = self.order.index(slug)
		neighbors = self.order[max(0,i-1):i] + self.order[i+1:i+2]
		body.append('<h2>See also</h2>' + self.links([self.by_slug[other] for other in neighbors]))
		md.extend(['**See also:** ' + ', '.join(
			f'[{self.by_slug[other]["label"]}]({base}{self.url(other)})' for other in neighbors), ''])
		return '\n'.join(body), md
