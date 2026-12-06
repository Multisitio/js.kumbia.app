from pathlib import Path
from urllib.request import urlopen
import json
import subprocess
import sys
import tempfile
import time
from websocket import create_connection

origin = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080'
chrome = sys.argv[2] if len(sys.argv) > 2 else 'chromium'

with tempfile.TemporaryDirectory(prefix='kumbia-browser-', ignore_cleanup_errors=True) as profile:
	browser = subprocess.Popen([chrome, '--headless=new', '--remote-debugging-port=0',
		'--user-data-dir=' + profile, '--no-first-run', 'about:blank'],
		stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
		creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
	ws = None
	try:
		for _ in range(100):
			try:
				port = (Path(profile) / 'DevToolsActivePort').read_text().splitlines()[0]
				break
			except (OSError, IndexError):
				time.sleep(.1)
		else:
			raise RuntimeError('Chromium did not start')
		with urlopen(f'http://127.0.0.1:{port}/json/list') as response:
			page = next(item for item in json.load(response) if item['type'] == 'page')
		ws = create_connection(page['webSocketDebuggerUrl'], suppress_origin=True, timeout=10)
		count = serial = 0
		errors = []
		def cdp(method, **params):
			global serial
			serial += 1
			ws.send(json.dumps(dict(id=serial, method=method, params=params)))
			while True:
				result = json.loads(ws.recv())
				if result.get('method') == 'Runtime.exceptionThrown':
					errors.append(result['params']['exceptionDetails'])
				if result.get('id') == serial:
					if 'error' in result:
						raise RuntimeError(result['error'])
					return result['result']

		def run(expression):
			result = cdp('Runtime.evaluate', expression=expression, returnByValue=True, awaitPromise=True)
			if 'exceptionDetails' in result:
				raise RuntimeError(result['exceptionDetails'])
			return result['result'].get('value')

		def waitFor(label, expression):
			global count
			for _ in range(80):
				if run(expression):
					count += 1
					print('OK ' + label)
					return
				time.sleep(.05)
			raise AssertionError(label + ': ' + expression)

		def nav(path):
			cdp('Page.navigate', url=origin + path)
			waitFor(path, f"location.pathname==={json.dumps(path)} && document.readyState==='complete' && window.Kumbia && Kumbia.version==='2.6.0'")

		def viewport(width, height, mobile):
			cdp('Emulation.setDeviceMetricsOverride', width=width, height=height, deviceScaleFactor=1, mobile=mobile)

		def click(selector):
			run(f'document.querySelector({json.dumps(selector)}).click()')

		def change(selector, value, kind='change'):
			run(f'((el) => {{ el.value={json.dumps(value)}; el.dispatchEvent(new Event({json.dumps(kind)},{{bubbles:true}})); }})(document.querySelector({json.dumps(selector)}))')

		cdp("Runtime.enable")
		cdp("Page.enable")
		cdp("Emulation.setEmulatedMedia", features=[{"name":"prefers-reduced-motion","value":"reduce"}])
		viewport(1100, 900, False)
		nav("/")
		waitFor("desktop navigation", "getComputedStyle(document.querySelector('aside')).display!=='none' && document.querySelectorAll('aside li').length===9")
		click("[data-toggle]")
		waitFor("intro reveals one real element", "!document.querySelector('#hello').hidden")
		viewport(390, 844, True)
		waitFor("mobile no horizontal overflow", "document.documentElement.scrollWidth <= 391 && getComputedStyle(document.querySelector('aside')).display==='none'")
		click("[data-doc-menu]")
		waitFor("mobile opens reference menu", "getComputedStyle(document.querySelector('aside')).display!=='none'")
		click("#overlay")
		waitFor("mobile closes reference menu", "getComputedStyle(document.querySelector('aside')).display==='none'")

		nav("/contents/ajax.html")
		click('a[data-ajax]')
		waitFor("AJAX GET", "document.querySelector('#ajax-result').textContent.includes('did not reload')")
		click('form[data-ajax] button')
		waitFor("native validation", "document.querySelector('#replace-result').textContent.includes('Nothing') && !document.querySelector('input[required]').validity.valid")
		run("document.querySelector('input[required]').value='An editable value'; document.querySelector('form[data-ajax]').requestSubmit()")
		waitFor("AJAX POST via form submit", "document.querySelector('#replace-result').textContent.includes('An editable value')")
		click("form[data-ajax_append] button")
		waitFor("append", "document.querySelector('#append-result').textContent.startsWith('First') && document.querySelector('#append-result').textContent.includes('Appended')")
		click("form[data-ajax_prepend] button")
		waitFor("prepend", "document.querySelector('#prepend-result').textContent.startsWith('Prepended')")
		click('form[data-ajax="#keep-result"] button')
		waitFor("data-keep", "document.querySelector('#keep-result').textContent.includes('Kept')")

		nav("/contents/live-search.html")
		click("details > summary")
		waitFor("live example has the KumbiaCSS dialog inset on mobile", r"""(() => {
			const field = document.querySelector('[data-live-example]')
			const box = field.getBoundingClientRect()
			const input = field.querySelector('input').getBoundingClientRect()
			return getComputedStyle(field).paddingInlineStart === '20px'
				&& input.left - box.left >= 20 && box.right - input.right >= 20
				&& document.documentElement.scrollWidth <= 391;
		})()""")
		waitFor("HTML source is colored without a browser highlighter", r"""(() => {
			const code = document.querySelector('details[open] pre code')
			return code.textContent.includes('<input type="search" data-live="#live-result"')
				&& new Set(Array.from(code.querySelectorAll('[data-token]'), el => getComputedStyle(el).color)).size > 2
				&& !code.querySelector('[style], [class]')
		})()""")
		viewport(1100, 900, False)
		waitFor("live example keeps its desktop inset", "getComputedStyle(document.querySelector('[data-live-example]')).paddingInlineStart === '20px'")
		viewport(390, 844, True)
		change("[data-live]", "dra", "input")
		change("[data-live]", "wolf", "input")
		waitFor("latest search wins", "document.querySelector('#live-result').textContent.trim()==='Wolf'")
		nav("/contents/select.html")
		change("select[data-ajax]", "blue.html")
		waitFor("select fragment", "document.querySelector('#select-result').textContent.includes('Blue selected')")
		run("document.querySelector('[data-grp=table] input').value='Keep me'")
		change("select[data-change_toggle]", "role")
		waitFor("group switch", "document.querySelector('[data-grp=table]').hidden && !document.querySelector('[data-grp=role]').hidden")
		change("select[data-change_toggle]", "table")
		waitFor("group retains values", "document.querySelector('[data-grp=table] input').value==='Keep me'")
		change("select[data-redirect]", "effects.html")
		waitFor("select navigates", "location.pathname==='/contents/effects.html' && window.Kumbia")
		click("[data-fadeOut]")
		waitFor("fade respects reduced motion", "document.querySelector('#animation-target').hidden")
		click("[data-slideDown]")
		waitFor("slide restores", "!document.querySelector('#animation-target').hidden")
		click("[data-toggle_display]")
		waitFor("legacy toggle", "document.querySelector('#display-target').hidden")

		nav("/contents/actions.html")
		click("[data-nav-option]:last-child")
		waitFor("active marks only one", "document.querySelectorAll('[data-nav-option][aria-current]').length===1 && document.querySelector('[data-nav-option]:last-child').hasAttribute('aria-current')")
		run("window.confirm=()=>false")
		click("[data-confirm]")
		waitFor("cancel preserves target", "!document.querySelector('#confirm-target').hidden")
		run("window.confirm=()=>true")
		click("[data-confirm]")
		waitFor("confirm runs action", "document.querySelector('#confirm-target').hidden")
		click("[data-click]")
		waitFor("proxy click", "!document.querySelector('#proxy-result').hidden")
		click("[data-clone_append]")
		waitFor("clone", "document.querySelectorAll('#clone-list li').length===2")
		click("#clone-list [data-remove]")
		waitFor("delegated remove works for new controls", "document.querySelectorAll('#clone-list li').length===1")
		click("[data-toggle_class]")
		waitFor("legacy class", "getComputedStyle(document.querySelector('#class-target')).display==='none'")
		nav("/contents/scroll.html")
		for _ in range(8):
			click("[data-clone_append]")
		waitFor("scroll follows new entries", "document.querySelector('#example-log').scrollTop > 0")
		click('a[data-ajax]')
		waitFor("removal marker", "document.querySelector('[data-id=demo-row]')===null")
		nav("/contents/api.html")
		click("details > summary")
		waitFor("JavaScript source uses the same classless highlighting", "!!document.querySelector('details[open] [data-token=keyword]') && !document.querySelector('details[open] code [class]')")
		nav("/contents/migration.html")
		assert not errors, errors
		print(f'{count} browser checks passed.')
	finally:
		if ws:
			ws.close()
		browser.terminate()
		browser.wait(timeout=10)
