from pathlib import Path
from urllib.request import urlopen
import json
import subprocess
import sys
import tempfile
import time
from websocket import create_connection
from channel_fixture import ChannelFixture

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
			waitFor(path, f"location.pathname==={json.dumps(path)} && document.readyState==='complete' && window.Kumbia && Kumbia.version==='3.3.0'")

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
		waitFor("versioned download and legacy download are separate", """(() => {
			const downloads = Array.from(document.querySelectorAll('a[download]'), a => a.getAttribute('href'));
			return downloads.includes('/javascript/kumbia-3.3.0.js') && downloads.includes('/javascript/kumbia-3.2.1.js') && downloads.includes('/javascript/kumbia-3.2.0.js') && downloads.includes('/javascript/kumbia-3.1.0.js') && downloads.includes('/javascript/kumbia-3.0.0.js') && downloads.includes('/javascript/kumbia.js')
				&& !!document.querySelector('script[src="/javascript/kumbia-3.3.0.js"]');
		})()""")
		waitFor("desktop navigation", "getComputedStyle(document.querySelector('aside')).display!=='none' && document.querySelectorAll('aside > ul > li').length===12 && document.querySelectorAll('aside > ul > li > ul > li').length===52")
		click("[data-effect^=toggle]")
		waitFor("intro reveals one real element", "!document.querySelector('#hello').hidden")
		viewport(390, 844, True)
		waitFor("mobile no horizontal overflow", "document.documentElement.scrollWidth <= 391 && getComputedStyle(document.querySelector('aside')).display==='none'")
		click("[data-doc-menu]")
		waitFor("mobile opens reference menu", "getComputedStyle(document.querySelector('aside')).display!=='none'")
		click("#overlay")
		waitFor("mobile closes reference menu", "getComputedStyle(document.querySelector('aside')).display==='none'")

		nav("/contents/data-files-pick.html")
		waitFor("file picker linked to current version", '!!document.querySelector("section[data-files] input[multiple]")')
		run("""window.testFiles = (type, name) => {
			const box = document.querySelector('section[data-files]');
			const dataTransfer = new DataTransfer();
			dataTransfer.items.add(new File(['fixture'], name, {type:'image/png'}));
			box.dispatchEvent(new DragEvent(type, {bubbles:true, cancelable:true, dataTransfer}));
		}; testFiles('dragover','one.png');""")
		waitFor("dragging exposes state", "document.querySelector('[data-files]').hasAttribute('data-dragging')")
		run("testFiles('drop','one.png'); testFiles('drop','two.png')")
		waitFor("dropped files use native FileList", "document.querySelector('[data-files] input').files.length===2 && document.querySelectorAll('[data-files] li').length===2 && !document.querySelector('[data-files]').hasAttribute('data-dragging')")
		click("[data-files] li button")
		waitFor("remove only one file", "document.querySelector('[data-files] input').files.length===1 && document.querySelector('[data-files] input').files[0].name==='two.png'")

		nav("/contents/ajax.html")
		click('a[data-ajax]')
		waitFor("AJAX GET", "document.querySelector('#ajax-result').textContent.includes('did not reload')")
		click('form[data-ajax] button')
		waitFor("native validation", "document.querySelector('#replace-result').textContent.includes('Nothing') && !document.querySelector('input[required]').validity.valid")
		run("document.querySelector('input[required]').value='An editable value'; document.querySelector('form[data-ajax]').requestSubmit()")
		waitFor("AJAX POST via form submit", "document.querySelector('#replace-result').textContent.includes('An editable value')")
		click("form[data-ajax^=append] button")
		waitFor("append", "document.querySelector('#append-result').textContent.startsWith('First') && document.querySelector('#append-result').textContent.includes('Appended')")
		click("form[data-ajax^=prepend] button")
		waitFor("prepend", "document.querySelector('#prepend-result').textContent.startsWith('Prepended')")
		click('form[data-ajax="replace, #keep-result"] button')
		waitFor("keep policy", "document.querySelector('#keep-result').textContent.includes('Kept')")

		run("""(() => {
			const form = document.querySelector('form[data-ajax="replace, #method-result"]');
			form.message.value = 'a+b & ñ';
			window.formRequests = [];
			window.formErrors = 0;
			document.querySelector('#method-result').addEventListener('kumbia:error', () => ++window.formErrors);
			const fetch = window.fetch;
			window.fetch = (url, options) => {
				window.formRequests.push({ url, method: options.method, body: options.body, headers: options.headers });
				if (new URL(url).pathname === '/does-not-exist') return Promise.resolve(new Response(null, {status:503}));
				return fetch(url, options);
			};
			form.removeAttribute('method');
			form.requestSubmit(form.querySelector('[value=search]'));
			form.requestSubmit(form.querySelector('[value=search]'));
		})()""")
		waitFor("native GET encoding and submitter value", """(() => {
			const request = window.formRequests[0];
			const query = new URL(request.url).searchParams;
			return document.querySelector('#method-result').textContent.trim() === 'GET: search / a+b & ñ'
				&& query.getAll('kind').join() === 'method' && query.get('message') === 'a+b & ñ'
				&& request.method === 'GET' && request.body === undefined;
		})()""")
		waitFor("busy state prevents a second submission and clears", "window.formRequests.length===1 && !document.querySelector('#method-result').hasAttribute('aria-busy')")
		click('form[data-ajax="replace, #method-result"] [value=save]')
		waitFor("formmethod uses POST and its native encoding", """document.querySelector('#method-result').textContent.trim() === 'POST: save / a+b & ñ' && window.formRequests[1].method === 'POST' && window.formRequests[1].body instanceof URLSearchParams""")
		run("""(() => {
			const form = document.querySelector('form[data-ajax="replace, #method-result"]');
			const button = form.querySelector('[value=save]');
			button.setAttribute('formaction', '/does-not-exist');
			form.requestSubmit(button);
		})()""")
		waitFor("failed action restores controls and keeps input", """window.formErrors===1 && !document.querySelector('form[data-ajax="replace, #method-result"] [value=save]').disabled && document.querySelector('form[data-ajax="replace, #method-result"]').message.value === 'a+b & ñ' && !document.querySelector('#method-result').hasAttribute('aria-busy')""")
		run("""(() => {
			const form = document.querySelector('form[data-ajax="replace, #method-result"]');
			const button = form.querySelector('[value=save]');
			button.removeAttribute('formaction');
			button.setAttribute('formenctype', 'multipart/form-data');
			form.message.value = 'retry';
			form.requestSubmit(button);
		})()""")
		waitFor("retry succeeds with multipart override", """document.querySelector('#method-result').textContent.trim() === 'POST: save / retry' && window.formRequests[3].body instanceof FormData""")
		run("""(() => {
			const dialog = document.createElement('dialog');
			dialog.innerHTML = '<form method="dialog" data-ajax="replace, #method-result"><button type="submit" value="native">Close</button></form>';
			document.body.append(dialog);
			dialog.showModal();
			dialog.querySelector('form').requestSubmit(dialog.querySelector('button'));
		})()""")
		waitFor("method dialog stays native", """!document.querySelector('dialog').open && document.querySelector('dialog').returnValue === 'native' && window.formRequests.length===4""")

		nav("/contents/data-filter-text.html")
		run("""(() => {
			const root = document.querySelector('#local-games');
			root.insertAdjacentHTML('beforeend', '<li hidden><strong>Hidden game</strong></li>');
			const input = document.querySelector('input[data-filter]');
			window.filterRequests = 0;
			const fetch = window.fetch;
			window.fetch = (...args) => { ++window.filterRequests; return fetch(...args); };
			input.addEventListener('kumbia:filter', ev => {window.filterCount = ev.detail.matches;});
		})()""")
		run("document.querySelector('input[data-filter]').minLength=3")
		change("input[data-filter]", "ca", "input")
		waitFor("local filter respects minimum characters", "window.filterCount===3 && window.filterRequests===0")
		change("input[data-filter]", "CAFE", "input")
		waitFor("local filter ignores case and accents without fetching",
			"window.filterCount===1 && document.querySelector('#local-games li:not([hidden])').textContent.includes('International') && window.filterRequests===0")
		change("input[data-filter]", "board game", "input")
		waitFor("local filter searches only the declared field", "window.filterCount===0")
		change("input[data-filter]", "", "input")
		waitFor("clearing restores rows except those originally hidden",
			"window.filterCount===3 && document.querySelector('#local-games li:last-child').hidden")
		run("""(() => {
			const input = document.querySelector('input[data-filter]');
			const replacement = input.cloneNode();
			const form = document.createElement('form');
			form.append(replacement);
			input.replaceWith(form);
			replacement.value = 'Dragonbane';
			replacement.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
			window.beforeComposition = document.querySelectorAll('#local-games li:not([hidden])').length;
			replacement.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));
			form.addEventListener('submit', ev => {window.nativeFilterSubmit = !ev.defaultPrevented; ev.preventDefault();});
			form.requestSubmit();
		})()""")
		waitFor("inserted input supports composition and native form submit",
			"window.beforeComposition===3 && window.nativeFilterSubmit && [...document.querySelectorAll('#local-games li:not([hidden])')].map(e=>e.querySelector('strong').textContent).join()==='Dragonbane'")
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
			const code = document.querySelector('details[open] > code[data-language]')
			return code.textContent.includes('<input type="search" data-ajax="search, #live-result, /demos/fragment.php?kind=search"')
				&& new Set(Array.from(code.querySelectorAll('[data-token]'), el => getComputedStyle(el).color)).size > 2
				&& !code.querySelector('[style], [class]')
				&& getComputedStyle(code).whiteSpace === 'pre-wrap'
				&& code.scrollWidth <= code.clientWidth
		})()""")
		viewport(1100, 900, False)
		waitFor("live example keeps its desktop inset", "getComputedStyle(document.querySelector('[data-live-example]')).paddingInlineStart === '20px'")
		viewport(390, 844, True)
		change("input[data-ajax]", "dra", "input")
		change("input[data-ajax]", "wolf", "input")
		waitFor("latest search wins", "document.querySelector('#live-result').textContent.trim()==='Wolf'")
		run("""(() => {
			window.delayed = {};
			window.fetch = (url, opts) => new Promise(resolve => {
				const key = new URL(url).searchParams.get('keywords');
				delayed[key] = { resolve, signal: opts.signal };
			});
		})()""")
		change("input[data-ajax]", "old", "input")
		change("input[data-ajax]", "new", "input")
		waitFor("new search aborts the old request", "delayed.old.signal.aborted && !delayed.new.signal.aborted")
		run("delayed.new.resolve(new Response('<li>New result</li>'))")
		waitFor("latest result renders first", "document.querySelector('#live-result').textContent === 'New result'")
		run("delayed.old.resolve(new Response('<li>Old result</li>'))")
		run("new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
		waitFor("stale response cannot replace the latest result", "document.querySelector('#live-result').textContent === 'New result' && !document.querySelector('#live-result').hasAttribute('aria-busy')")
		nav("/contents/select.html")
		change("select[data-ajax]", "blue.html")
		waitFor("select fragment", "document.querySelector('#select-result').textContent.includes('Blue selected')")
		run("document.querySelector('[data-group=table] input').value='Keep me'")
		change("select[data-select^=group]", "role")
		waitFor("group switch", "document.querySelector('[data-group=table]').hidden && !document.querySelector('[data-group=role]').hidden")
		change("select[data-select^=group]", "table")
		waitFor("group retains values", "document.querySelector('[data-group=table] input').value==='Keep me'")
		change("select[data-select^=navigate]", "effects.html")
		waitFor("select navigates", "location.pathname==='/contents/effects.html' && window.Kumbia")
		click("[data-effect^=fade-out]")
		waitFor("fade respects reduced motion", "document.querySelector('#animation-target').hidden")
		click("[data-effect^=slide-down]")
		waitFor("slide restores", "!document.querySelector('#animation-target').hidden")
		click("[data-effect^=toggle]")
		waitFor("toggle hides an existing target", "document.querySelector('#effect-target').hidden")

		nav("/contents/actions.html")
		joined = """(() => {
			const field = document.querySelector('#passphrase');
			const label = field.labels[0];
			const caption = label.firstElementChild;
			const eye = label.nextElementSibling;
			const a = field.getBoundingClientRect();
			const b = eye.getBoundingClientRect();
			const icon = getComputedStyle(eye, '::before');
			return caption.matches('span') && caption.textContent === 'Passphrase' && label.contains(field)
				&& eye.matches('button[data-attr]') && field.labels.length === 1 && icon.maskImage.includes('/img/icons/md/eye.svg')
				&& Math.abs(a.right - b.left) < 1 && Math.abs(a.top + a.bottom - b.top - b.bottom) < 2
				&& b.right <= document.documentElement.clientWidth
				&& getComputedStyle(field).borderTopRightRadius === '0px'
				&& getComputedStyle(eye).borderTopLeftRadius === '0px';
		})()"""
		for width in (320, 414, 1100):
			viewport(width, 844, width < 600)
			waitFor(f"eye sits flush with its field at {width}px", joined)
		viewport(390, 844, True)


		eye_color = """(() => {
			const eye = document.querySelector('button[aria-controls=passphrase]');
			const field = document.querySelector('#passphrase');
			const icon = getComputedStyle(eye, '::before');
			return icon.backgroundColor === getComputedStyle(field).color;
		})()"""
		waitFor("eye matches the text color in dark mode", eye_color)
		run("window.eyeDark = getComputedStyle(document.querySelector('button[aria-controls=passphrase]'), '::before').backgroundColor; document.documentElement.dataset.theme = 'light'")
		waitFor("eye follows the text color in light mode", eye_color + """ && getComputedStyle(document.querySelector('button[aria-controls=passphrase]'), '::before').backgroundColor !== eyeDark""")
		run("document.documentElement.dataset.theme = 'dark'")

		run("window.fieldFrame = (e) => {const c=getComputedStyle(e); return [c.borderColor,c.borderWidth,c.boxShadow,c.outlineStyle,c.outlineWidth].join('|');}; window.passphraseFrame=fieldFrame(document.querySelector('#passphrase'));")
		cdp("Page.bringToFront")
		cdp("Emulation.setFocusEmulationEnabled", enabled=True)
		run("document.querySelector('#passphrase').scrollIntoView({block:'center', behavior:'instant'})")
		x, y = run("""(() => {
			window.caption = document.querySelector('label[for=passphrase] span');
			const box = document.querySelector('#passphrase').getBoundingClientRect();
			return [box.left + box.width / 2, box.top + box.height / 2];
		})()""")
		cdp("Input.dispatchMouseEvent", type="mousePressed", x=x, y=y, button="left", clickCount=1)
		cdp("Input.dispatchMouseEvent", type="mouseReleased", x=x, y=y, button="left", clickCount=1)
		waitFor("KumbiaCSS floats the label on focus", "parseFloat(getComputedStyle(window.caption).top) < 0 && document.activeElement.id === 'passphrase'")
		waitFor("passphrase keeps its border and shadow on focus", "document.activeElement.id === 'passphrase' && fieldFrame(document.activeElement) === passphraseFrame")
		cdp('Input.dispatchKeyEvent', type='rawKeyDown', key='Tab', code='Tab', windowsVirtualKeyCode=9)
		cdp('Input.dispatchKeyEvent', type='keyUp', key='Tab', code='Tab', windowsVirtualKeyCode=9)
		waitFor("the eye retains its own visible keyboard focus", """(() => {
			const eye = document.querySelector('button[aria-controls=passphrase]');
			return document.activeElement === eye && getComputedStyle(eye).outlineStyle !== 'none';
		})()""")
		run("document.querySelector('#passphrase').blur()")
		run("""(() => {
			const field = document.querySelector('#passphrase');
			field.value = 'a real editable field';
			field.setSelectionRange(2, 8);
			window.originalField = field;
		})()""")
		waitFor("KumbiaCSS keeps a filled field label above the value", "parseFloat(getComputedStyle(window.caption).top) < 0")
		run("document.querySelector('[data-attr^=toggle]').focus()")
		cdp('Input.dispatchKeyEvent', type='rawKeyDown', key=' ', code='Space', windowsVirtualKeyCode=32)
		cdp('Input.dispatchKeyEvent', type='keyUp', key=' ', code='Space', windowsVirtualKeyCode=32)
		waitFor("eye reveals the same input and keeps selection", """(() => {
			const field = window.originalField;
			return field === document.querySelector('#passphrase') && field.type === 'text'
				&& field.value === 'a real editable field' && field.selectionStart === 2 && field.selectionEnd === 8
				&& document.querySelector('[data-attr^=toggle]').getAttribute('aria-pressed') === 'true';
		})()""")
		run("""(() => {
			const field = window.originalField;
			field.focus();
			field.setSelectionRange(2, 7);
		})()""")
		cdp('Input.dispatchKeyEvent', type='keyDown', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
		cdp('Input.dispatchKeyEvent', type='keyUp', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
		waitFor("password remains editable while visible", "originalField.value === 'a editable field'")
		click("[data-attr^=toggle]")
		waitFor("eye hides the same field again", "originalField.type === 'password' && originalField.value === 'a editable field' && document.querySelector('[data-attr^=toggle]').getAttribute('aria-pressed') === 'false'")
		click("[data-attr^=set]")
		waitFor("set updates an allowed attribute", "Kumbia.attr.get(originalField, 'title') === 'Passphrase field'")
		run("""(() => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.setAttribute('data-attr', 'set, #passphrase, title, "quoted, with ' + String.fromCharCode(34, 34) + 'quotes' + String.fromCharCode(34, 34, 34));
			document.body.append(btn);
			btn.click();
			btn.remove();
		})()""")
		waitFor("quoted fields accept commas", """originalField.title === 'quoted, with "quotes"'""")

		run("""(() => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.setAttribute('data-attr', 'set, #passphrase, type, email');
			btn.addEventListener('kumbia:error', () => { window.attributeRejected = true; });
			document.body.append(btn);
			btn.click();
			btn.remove();
		})()""")
		waitFor("unsupported input type is rejected with a clear event", "attributeRejected && originalField.type === 'password'")
		click("[data-nav-option]:last-child")
		waitFor("active marks only one", "document.querySelectorAll('[data-nav-option][aria-current]').length===1 && document.querySelector('[data-nav-option]:last-child').hasAttribute('aria-current')")
		run("window.confirm=()=>false")
		click("[data-guard]")
		waitFor("cancel preserves target", "!document.querySelector('#confirm-target').hidden")
		run("window.confirm=()=>true")
		click("[data-guard]")
		waitFor("confirm runs action", "document.querySelector('#confirm-target').hidden")
		click("[data-action^=click]")
		waitFor("proxy click", "!document.querySelector('#proxy-result').hidden")
		click("[data-dom^=clone-append]")
		waitFor("clone", "document.querySelectorAll('#clone-list li').length===2")
		click("#clone-list [data-dom^=remove]")
		waitFor("delegated remove works for new controls", "document.querySelectorAll('#clone-list li').length===1")
		click("[data-class^=toggle]")
		waitFor("class toggle", "getComputedStyle(document.querySelector('#class-target')).display==='none'")
		run("""(() => {
			window.behavior = { copies: [], shares: [], copied: 0, shared: 0, errors: 0, rejectCopy: false, cancelShare: false };
			const state = window.behavior;
			Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
				writeText: async text => {
					if (state.rejectCopy) throw new DOMException('Denied', 'NotAllowedError');
					state.copies.push(text);
				}
			} });
			Object.defineProperty(navigator, 'share', { configurable: true, value: async data => {
				if (state.cancelShare) throw new DOMException('Cancelled', 'AbortError');
				state.shares.push(data.url);
			} });
			document.addEventListener('kumbia:copy', () => ++state.copied);
			document.addEventListener('kumbia:share', () => ++state.shared);
			document.addEventListener('kumbia:error', () => ++state.errors);
		})()""")
		click('[data-action^=copy]')
		waitFor("copy success without opening a share sheet", "behavior.copied===1 && behavior.copies[0]==='https://js.kumbia.app/' && behavior.shares.length===0")
		click('[data-action^=share]')
		waitFor("native share success, without copying", "behavior.shared===1 && behavior.shares[0]==='https://js.kumbia.app/' && behavior.copies.length===1")
		run("behavior.cancelShare=true")
		click('[data-action^=share]')
		waitFor("cancelling share is silent", "behavior.shared===1 && behavior.copies.length===1 && behavior.errors===0")
		run("behavior.rejectCopy=true")
		click('[data-action^=copy]')
		waitFor("denied clipboard never emits success", "behavior.errors===1 && behavior.copied===1")
		run("Object.defineProperty(navigator, 'share', { value: undefined })")
		click('[data-action^=share]')
		waitFor("unsupported share reports failure, never copies", "behavior.errors===2 && behavior.copies.length===1 && behavior.shared===1")
		nav("/contents/scroll.html")
		for _ in range(8):
			click("[data-dom^=clone-append]")
		waitFor("scroll follows new entries", "document.querySelector('#example-log').scrollTop > 0")
		click('a[data-ajax]')
		waitFor("removal marker", "document.querySelector('#demo-row')===null")
		nav("/contents/api.html")
		click("details > summary")
		waitFor("JavaScript source uses the same classless highlighting", "!!document.querySelector('details[open] [data-token=keyword]') && !document.querySelector('details[open] code [class]')")
		nav("/contents/migration.html")
		def channel_checks(fixture):
			def equal(label, selector, expected):
				waitFor(label, f"document.querySelector({json.dumps(selector)}).textContent==={json.dumps(expected)}")
			def attach(id, command, content=""):
				html = '<section id="{}" data-ch="{}">{}</section>'.format(id, command, content)
				run(f"document.querySelector('main').insertAdjacentHTML('beforeend', {json.dumps(html)})")
			sse = "/__channels/sse"
			attach("real-sse", "replace, " + sse + ", /__channels/snapshot")
			attach("sse-twin", "replace, " + sse + ", /__channels/snapshot")
			attach("append", "append, " + sse + ", /__channels/items/")
			attach("real-ws", "replace, /__channels/ws, /__channels/snapshot, ws")
			attach("draft", "replace, " + sse + ", /__channels/snapshot", "<textarea>my draft</textarea>")
			for id in ["real-sse","sse-twin","real-ws"]:
				equal("first read on "+id, "#"+id, "initial")
			assert fixture.connections == dict(sse=1, ws=1), fixture.connections

			fixture.value = "live"
			fixture.emit({"url":"/__channels/items/1"})
			for id in ["real-sse","sse-twin","real-ws"]:
				equal("live notification on "+id, "#"+id, "live")
			equal("append and retain item","#append","new item")
			waitFor("protect open draft","document.querySelector('#draft textarea').value==='my draft'")

			fixture.value = "safe route"
			fixture.emit({"url":"/__channels/unexpected"})
			equal("replace uses declared endpoint","#real-sse","safe route")
			equal("append rejects different route","#append","new item")

			fixture.value = "while offline"
			fixture.temporary_failure = True
			fixture.emit(None)
			for id in ["real-sse","sse-twin","real-ws"]:
				equal("reconnected and caught up on "+id, "#"+id, "while offline")
			assert fixture.connections == dict(sse=2, ws=2), fixture.connections
			equal("append is not replayed on reconnect","#append","new item")

			run("for (const el of document.querySelectorAll('[data-ch]')) el.remove(); true")
			fixture.emit(None)
			time.sleep(1.1)
			assert fixture.connections == dict(sse=2, ws=2), fixture.connections

		with ChannelFixture() as fixture:
			origin = fixture.origin
			nav("/contents/channels.html")
			channel_checks(fixture)
		assert not errors, errors
		print(f'{count} browser checks passed.')
	finally:
		if ws:
			ws.close()
		browser.terminate()
		browser.wait(timeout=10)
