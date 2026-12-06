// Usage: node tests/browser.mjs http://127.0.0.1:8073 [path-to-chrome]
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";

const origin = process.argv[2] || "http://127.0.0.1:8073";
const chrome = process.argv[3] || "chromium";
const dir = await mkdtemp(join(tmpdir(), "kumbia-browser-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws;
let count = 0;
const errors = [];

try {
	const endpoint = await Promise.race([
		new Promise((resolve, reject) => {
			let stderr = "";
			browser.on("error", reject);
			browser.stderr.on("data", chunk => {
				stderr += chunk.toString();
				const found = stderr.match(/DevTools listening on ws:\/\/(127\.0\.0\.1:\d+)/);
				if (found) resolve("http://" + found[1]);
			});
		}),
		new Promise((_, reject) => {
			const timeout = setTimeout(() => reject(new Error("Chromium startup timed out")), 10000);
			timeout.unref();
		})
	]);
	const target = (await (await fetch(endpoint + "/json/list")).json()).find(tab => tab.type === "page");
	ws = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise((resolve, reject) => {
		ws.addEventListener("open", resolve, { once: true });
		ws.addEventListener("error", reject, { once: true });
	});
	const pending = new Map();
	let serial = 0;
	ws.addEventListener("message", event => {
		const message = JSON.parse(event.data);
		if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.text);
		if (!pending.has(message.id)) return;
		const [resolve, reject] = pending.get(message.id);
		pending.delete(message.id);
		if (message.error) reject(message.error);
		else resolve(message.result);
	});
	const cdp = (method, params = {}) => new Promise((resolve, reject) => {
		pending.set(++serial, [resolve, reject]);
		ws.send(JSON.stringify({ id: serial, method, params }));
	});
	const run = async expression => {
		const result = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
		if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
		return result.result.value;
	};
	const waitFor = async (label, expression) => {
		for (let i = 0; i < 80; i++) {
			if (await run(expression)) {
				count++;
				console.log("OK " + label);
				return;
			}
			await pause(50);
		}
		throw new Error(label + ": " + expression);
	};
	const nav = async path => {
		await cdp("Page.navigate", { url: origin + path });
		await waitFor(path, "location.pathname===" + JSON.stringify(path) + " && document.readyState==='complete' && window.Kumbia && Kumbia.version==='2.6.0'");
	};
	const click = selector => run("document.querySelector(" + JSON.stringify(selector) + ").click()");
	const change = (selector, value, type = "change") => run(
		"((el) => { el.value=" + JSON.stringify(value) + "; el.dispatchEvent(new Event(" + JSON.stringify(type) + ",{bubbles:true})); })(document.querySelector(" + JSON.stringify(selector) + "))"
	);

	await cdp("Runtime.enable");
	await cdp("Page.enable");
	await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
	await cdp("Emulation.setDeviceMetricsOverride", { width: 1100, height: 900, deviceScaleFactor: 1, mobile: false });
	await nav("/");
	await waitFor("desktop navigation", "getComputedStyle(document.querySelector('aside')).display!=='none' && document.querySelectorAll('aside li').length===9");
	await click("[data-toggle]");
	await waitFor("intro reveals one real element", "!document.querySelector('#hello').hidden");
	await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
	await waitFor("mobile no horizontal overflow", "document.documentElement.scrollWidth <= 391 && getComputedStyle(document.querySelector('aside')).display==='none'");
	await click("[data-doc-menu]");
	await waitFor("mobile opens reference menu", "getComputedStyle(document.querySelector('aside')).display!=='none'");
	await click("#overlay");
	await waitFor("mobile closes reference menu", "getComputedStyle(document.querySelector('aside')).display==='none'");

	await nav("/contents/ajax.html");
	await click('a[data-ajax]');
	await waitFor("AJAX GET", "document.querySelector('#ajax-result').textContent.includes('did not reload')");
	await click('form[data-ajax] button');
	await waitFor("native validation", "document.querySelector('#replace-result').textContent.includes('Nothing') && !document.querySelector('input[required]').validity.valid");
	await run("document.querySelector('input[required]').value='An editable value'; document.querySelector('form[data-ajax]').requestSubmit()");
	await waitFor("AJAX POST via form submit", "document.querySelector('#replace-result').textContent.includes('An editable value')");
	await click("form[data-ajax_append] button");
	await waitFor("append", "document.querySelector('#append-result').textContent.startsWith('First') && document.querySelector('#append-result').textContent.includes('Appended')");
	await click("form[data-ajax_prepend] button");
	await waitFor("prepend", "document.querySelector('#prepend-result').textContent.startsWith('Prepended')");
	await click('form[data-ajax="#keep-result"] button');
	await waitFor("data-keep", "document.querySelector('#keep-result').textContent.includes('Kept')");

	await nav("/contents/live-search.html");
	await click("details > summary");
	await waitFor("live example has the KumbiaCSS dialog inset on mobile", `(() => {
		const field = document.querySelector('[data-live-example]');
		const box = field.getBoundingClientRect();
		const input = field.querySelector('input').getBoundingClientRect();
		return getComputedStyle(field).paddingInlineStart === '20px'
			&& input.left - box.left >= 20 && box.right - input.right >= 20
			&& document.documentElement.scrollWidth <= 391;
	})()`);
	await waitFor("HTML source is colored without a browser highlighter", `(() => {
		const code = document.querySelector('details[open] pre code');
		return code.textContent.includes('<input type="search" data-live="#live-result"')
			&& new Set(Array.from(code.querySelectorAll('.token'), el => getComputedStyle(el).color)).size > 2
			&& !window.Prism && !code.querySelector('[style]');
	})()`);
	await cdp("Emulation.setDeviceMetricsOverride", { width: 1100, height: 900, deviceScaleFactor: 1, mobile: false });
	await waitFor("live example keeps its desktop inset", "getComputedStyle(document.querySelector('[data-live-example]')).paddingInlineStart === '20px'");
	await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
	await change("[data-live]", "dra", "input");
	await change("[data-live]", "wolf", "input");
	await waitFor("latest search wins", "document.querySelector('#live-result').textContent.trim()==='Wolf'");
	await nav("/contents/select.html");
	await change("select[data-ajax]", "blue.html");
	await waitFor("select fragment", "document.querySelector('#select-result').textContent.includes('Blue selected')");
	await run("document.querySelector('[data-grp=table] input').value='Keep me'");
	await change("select[data-change_toggle]", "role");
	await waitFor("group switch", "document.querySelector('[data-grp=table]').hidden && !document.querySelector('[data-grp=role]').hidden");
	await change("select[data-change_toggle]", "table");
	await waitFor("group retains values", "document.querySelector('[data-grp=table] input').value==='Keep me'");
	await change("select[data-redirect]", "effects.html");
	await waitFor("select navigates", "location.pathname==='/contents/effects.html' && window.Kumbia");
	await click("[data-fadeOut]");
	await waitFor("fade respects reduced motion", "document.querySelector('#animation-target').hidden");
	await click("[data-slideDown]");
	await waitFor("slide restores", "!document.querySelector('#animation-target').hidden");
	await click("[data-toggle_display]");
	await waitFor("legacy toggle", "document.querySelector('#display-target').hidden");

	await nav("/contents/actions.html");
	await click("[data-nav-option]:last-child");
	await waitFor("active marks only one", "document.querySelectorAll('[data-nav-option][aria-current]').length===1 && document.querySelector('[data-nav-option]:last-child').hasAttribute('aria-current')");
	await run("window.confirm=()=>false");
	await click("[data-confirm]");
	await waitFor("cancel preserves target", "!document.querySelector('#confirm-target').hidden");
	await run("window.confirm=()=>true");
	await click("[data-confirm]");
	await waitFor("confirm runs action", "document.querySelector('#confirm-target').hidden");
	await click("[data-click]");
	await waitFor("proxy click", "!document.querySelector('#proxy-result').hidden");
	await click("[data-clone_append]");
	await waitFor("clone", "document.querySelectorAll('#clone-list li').length===2");
	await click("#clone-list [data-remove]");
	await waitFor("delegated remove works for new controls", "document.querySelectorAll('#clone-list li').length===1");
	await click("[data-toggle_class]");
	await waitFor("legacy class", "getComputedStyle(document.querySelector('#class-target')).display==='none'");
	await nav("/contents/scroll.html");
	for (let i=0;i<8;i++) await click("[data-clone_append]");
	await waitFor("scroll follows new entries", "document.querySelector('#example-log').scrollTop > 0");
	await click('a[data-ajax]');
	await waitFor("removal marker", "document.querySelector('[data-id=demo-row]')===null");
	await nav("/contents/api.html");
	await nav("/contents/migration.html");
	assert.deepEqual(errors, []);
	console.log(count + " browser checks passed.");
} finally {
	if (ws) ws.close();
	if (browser.exitCode === null) {
		const exited = once(browser, "exit");
		browser.kill();
		await exited;
	}
	await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
