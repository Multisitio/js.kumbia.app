/* KumbiaJS 2.6.0 | Derived from ROLEplus Componentes and Fichas */
((global) => {
	"use strict";

	const CONFIG = {
		debug: false,
		headers: { "X-Requested-With": "XMLHttpRequest" },
		credentials: "same-origin",
		cache: "no-store"
	};
	const requests = new WeakMap();

	function log(...args) {
		if (CONFIG.debug) console.debug("[Kumbia]", ...args);
	}

	const Utils = {
		getData(el, key) {
			if (!el || !el.getAttribute) return null;
			const name = key.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
			return el.getAttribute("data-" + key) || el.getAttribute("data-" + name) || el.getAttribute("data-" + name.replace(/-/g, "_"));
		},
		requireSelector(raw, label) {
			const selector = String(raw || "").trim();
			if (!selector) log(label + ": missing selector");
			return selector;
		},
		selectorOf(el, fallback) {
			return fallback || (el && (el.id ? "#" + el.id : el.localName)) || "";
		},
		toQuery(params) {
			const query = new URLSearchParams(params || {}).toString();
			return query ? "?" + query : "";
		},
		async fetch(url, opts = {}) {
			const target = new URL(url, global.location.href);
			if (target.origin !== global.location.origin || !/^https?:$/.test(target.protocol)) throw new TypeError("Same-origin HTTP URL required");
			const method = (opts.method || "GET").toUpperCase();
			if (method === "GET") {
				for (const [key, value] of new URLSearchParams(opts.params || {})) target.searchParams.append(key, value);
			}
			const response = await global.fetch(target.href, {
				method,
				headers: Object.assign({}, CONFIG.headers, opts.headers),
				cache: CONFIG.cache,
				credentials: CONFIG.credentials,
				redirect: "error",
				body: opts.body,
				signal: opts.signal
			});
			if (opts.response === true) return response;
			if (!response.ok) throw new Error(method + " " + target.pathname + ": " + response.status);
			return response.text();
		},
		buildUrlWithSegment(base, value) {
			const url = new URL(base, global.location.href);
			const part = String(value).replace(/[\\/]/g, "");
			if (!part || part === "." || part === "..") return "";
			url.pathname = url.pathname.replace(/\/$/, "") + "/" + encodeURIComponent(part);
			return url.href;
		},
		parseHTML(html) {
			// A convenience for trusted server fragments, not an HTML sanitizer.
			const template = document.createElement("template");
			template.innerHTML = html;
			template.content.querySelectorAll("script, style, base, iframe, object, embed, link, meta, template").forEach(el => el.remove());
			template.content.querySelectorAll("*").forEach(el => {
				for (const attr of Array.from(el.attributes)) {
					const value = attr.value.replace(/[\u0000-\u0020]/g, "");
					if (/^on/i.test(attr.name) || /^(style|srcdoc)$/i.test(attr.name)
						|| (/^(href|src|xlink:href|action|formaction)$/i.test(attr.name) && /^(javascript|vbscript):/i.test(value))) {
						el.removeAttribute(attr.name);
					}
				}
			});
			return template.content;
		},
		on(type, selector, handler, root = document, signal) {
			const listener = ev => {
				const target = ev.target instanceof Element && ev.target.closest(selector);
				if (!target || !root.contains(target)) return;
				try {
					const result = handler.call(target, ev);
					if (result && typeof result.catch === "function") result.catch(error => log(error));
				} catch (error) {
					log(error);
				}
			};
			root.addEventListener(type, listener, signal ? { signal } : undefined);
			return () => root.removeEventListener(type, listener);
		}
	};

	function insertFragment(target, html, mode) {
		const fragment = Utils.parseHTML(html);
		if (mode === "append") target.append(fragment);
		else if (mode === "prepend") target.prepend(fragment);
		else target.replaceChildren(fragment);
		target.hidden = false;
		if (target.hasAttribute("data-autoscroll")) AutoScroll.force(target);
	}

	async function getFragment(target, url, params) {
		const previous = requests.get(target);
		if (previous) previous.abort();
		const controller = new AbortController();
		requests.set(target, controller);
		target.setAttribute("aria-busy", "true");
		try {
			const html = await Utils.fetch(url, { params, signal: controller.signal });
			if (requests.get(target) === controller) insertFragment(target, html);
		} catch (error) {
			if (!controller.signal.aborted) reportError(target, error);
		} finally {
			if (requests.get(target) === controller) {
				requests.delete(target);
				target.removeAttribute("aria-busy");
			}
		}
	}

	function reportError(target, error) {
		log(error);
		target.dispatchEvent(new CustomEvent("kumbia:error", { bubbles: true, detail: error }));
	}
