/* KumbiaJS 2.7.0 | Derived from ROLEplus Componentes and Fichas */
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

	const visibility = new WeakMap();
	const animations = new WeakMap();
	const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

	function cancelAnimation(el) {
		const animation = animations.get(el);
		if (animation) {
			animations.delete(el);
			animation.cancel();
		}
	}

	function animate(el, frames, duration, finish) {
		cancelAnimation(el);
		if (reducedMotion() || !el.animate || duration === 0) {
			if (finish) finish();
			return;
		}
		const animation = el.animate(frames, { duration, easing: "ease" });
		animations.set(el, animation);
		animation.finished.then(() => {
			if (animations.get(el) !== animation) return;
			animations.delete(el);
			if (finish) finish();
		}, () => {});
	}

	const FX = {
		saveState(el) {
			visibility.set(el, { hidden: el.hidden, legacyHidden: el.classList.contains("hide") });
		},
		restoreState(el) {
			const state = visibility.get(el);
			if (!state) return;
			el.hidden = state.hidden;
			el.classList.toggle("hide", state.legacyHidden);
			visibility.delete(el);
		},
		show(el) {
			cancelAnimation(el);
			el.classList.remove("hide");
			el.hidden = false;
			if (el.hasAttribute("data-autoscroll")) AutoScroll.force(el);
		},
		hide(el) {
			cancelAnimation(el);
			el.hidden = true;
		},
		toggle(el) {
			if (el.hidden || el.classList.contains("hide")) FX.show(el);
			else FX.hide(el);
		},
		fadeOut(el, ms = 200) {
			animate(el, [{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], ms, () => FX.hide(el));
		},
		slideDown(el, ms = 200) {
			FX.show(el);
			animate(el, [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], ms);
		}
	};

	const AutoScroll = (() => {
		const boxes = new Map();
		const pending = new WeakSet();

		function force(box) {
			if (!box || pending.has(box)) return;
			pending.add(box);
			requestAnimationFrame(() => {
				pending.delete(box);
				if (!box.isConnected) return;
				box.scrollTop = box.scrollHeight;
				box.scrollLeft = box.scrollWidth;
			});
		}

		function setup(box) {
			if (!box || boxes.has(box)) return;
			const observer = new MutationObserver(() => force(box));
			observer.observe(box, { childList: true, subtree: true });
			boxes.set(box, observer);
			force(box);
		}

		function disconnect(box) {
			const observer = boxes.get(box);
			if (observer) observer.disconnect();
			boxes.delete(box);
		}

		function scan(root = document) {
			if (root.matches && root.matches("[data-autoscroll]")) setup(root);
			root.querySelectorAll("[data-autoscroll]").forEach(setup);
		}

		function prune(all) {
			for (const box of boxes.keys()) {
				if (all || !box.isConnected) disconnect(box);
			}
		}

		return { setup, scan, force, disconnect, prune };
	})();

	const DeferredRemove = {
		apply(root = document) {
			const markers = Array.from(root.querySelectorAll("[data-remove_id]"));
			if (root.matches && root.matches("[data-remove_id]")) markers.unshift(root);
			for (const marker of markers) {
				const id = marker.getAttribute("data-remove_id");
				if (id) {
					const target = document.querySelector('[data-id="' + CSS.escape(id) + '"]');
					if (target) target.remove();
				}
				marker.remove();
			}
		}
	};

	const submissions = new WeakSet();
	const clicks = new WeakSet();

	function targetFor(selector) {
		return selector && document.querySelector(selector);
	}

	function targetsFor(selector, fallback) {
		return selector ? document.querySelectorAll(selector) : [fallback];
	}

	function formRequest(url, method, encoding, data) {
		const options = { method };
		if (method === "POST" && encoding === "multipart/form-data") {
			options.body = data;
		} else {
			const normalize = value => value.replace(/\r\n|\r|\n/g, "\r\n");
			const entries = Array.from(data, ([key, value]) => [
				normalize(key), normalize(typeof value === "string" ? value : value.name)
			]);
			const params = new URLSearchParams(entries);
			if (method === "GET") {
				// A GET form replaces the action query with its successful controls.
				url.search = params;
			} else if (encoding === "text/plain") {
				options.body = entries.map(([key, value]) => key + "=" + value + "\r\n").join("");
				options.headers = { "Content-Type": "text/plain;charset=UTF-8" };
			} else {
				options.body = params;
			}
		}
		return Utils.fetch(url.href, options);
	}

	const Handlers = {
		ajaxLink(ev) {
			if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || this.hasAttribute("download")
				|| (this.target && this.target !== "_self")) return;
			const target = targetFor(Utils.getData(this, "ajax"));
			if (!target || !this.hasAttribute("href")) return;
			ev.preventDefault();
			return getFragment(target, this.href);
		},
		async ajaxForm(ev) {
			const append = this.hasAttribute("data-ajax_append");
			const prepend = this.hasAttribute("data-ajax_prepend");
			const mode = append ? "append" : prepend ? "prepend" : "replace";
			const target = targetFor(this.getAttribute("data-ajax_append") || this.getAttribute("data-ajax_prepend") || this.getAttribute("data-ajax"));
			if (!target || ev.defaultPrevented) return;
			const submitter = ev.submitter;
			const setting = (attribute, property) => submitter && submitter.hasAttribute(attribute)
				? submitter[property] : this[attribute.slice(4)];
			const method = setting("formmethod", "formMethod").toUpperCase();
			const frame = setting("formtarget", "formTarget");
			const url = new URL(setting("formaction", "formAction"), global.location.href);
			if ((method !== "GET" && method !== "POST") || (frame && frame.toLowerCase() !== "_self")
				|| url.origin !== global.location.origin || !/^https?:$/.test(url.protocol)) return;
			ev.preventDefault();
			if (submissions.has(this)) return;
			const scoped = Array.from(this.elements).filter(el => !el.disabled && el.matches("input:not([type=hidden]), textarea, select")
				&& !el.hasAttribute("data-keep") && el.closest("[hidden], .hide"));
			let data;
			try {
				scoped.forEach(el => { el.disabled = true; });
				data = submitter ? new FormData(this, submitter) : new FormData(this);
			} finally {
				scoped.forEach(el => { el.disabled = false; });
			}
			const buttons = Array.from(this.elements).filter(el => !el.disabled && (el.type === "submit" || el.type === "image"));
			submissions.add(this);
			buttons.forEach(el => { el.disabled = true; });
			target.setAttribute("aria-busy", "true");
			try {
				const html = await formRequest(url, method, setting("formenctype", "formEnctype"), data);
				insertFragment(target, html, mode);
			} catch (error) {
				reportError(target, error);
			} finally {
				buttons.forEach(el => { el.disabled = false; });
				submissions.delete(this);
				target.removeAttribute("aria-busy");
			}
		},
		liveSearch() {
			const url = Utils.getData(this, "href");
			const target = targetFor(Utils.getData(this, "live"));
			if (url && target) return getFragment(target, url, { keywords: this.value });
		},
		selectAjax() {
			const base = Utils.getData(this, "href");
			const target = targetFor(Utils.getData(this, "ajax"));
			const url = base && Utils.buildUrlWithSegment(base, this.value);
			if (url && target) return getFragment(target, url);
		},
		selectRedirect() {
			const base = Utils.getData(this, "redirect");
			const url = base && Utils.buildUrlWithSegment(base, this.value);
			if (url && new URL(url).origin === global.location.origin) global.location.assign(url);
		},
		effect(name) {
			return function (ev) {
				if (name === "click" && clicks.has(this)) return;
				const targets = targetsFor(Utils.getData(this, name), this);
				if (name !== "click") {
					for (const el of targets) FX[name](el);
					return;
				}
				ev.preventDefault();
				clicks.add(this);
				try {
					for (const el of targets) if (el !== this && !clicks.has(el)) el.click();
				} finally {
					clicks.delete(this);
				}
			};
		},
		async copy(ev) {
			if (ev.defaultPrevented) return;
			ev.preventDefault();
			try {
				const text = this.getAttribute("data-copy") || this.href;
				if (!text) throw new TypeError("Copy requires text or a link");
				if (!global.navigator.clipboard) throw new Error("Clipboard unavailable");
				await global.navigator.clipboard.writeText(text);
				this.dispatchEvent(new CustomEvent("kumbia:copy", { bubbles: true }));
			} catch (error) {
				reportError(this, error);
			}
		},
		async share(ev) {
			if (ev.defaultPrevented) return;
			ev.preventDefault();
			try {
				const value = this.getAttribute("data-share") || this.href;
				if (!value) throw new TypeError("Share requires a link");
				const url = new URL(value, global.location.href);
				if (!/^https?:$/.test(url.protocol)) throw new TypeError("HTTP link required");
				if (typeof global.navigator.share !== "function") throw new Error("Native share unavailable");
				await global.navigator.share({ url: url.href });
				this.dispatchEvent(new CustomEvent("kumbia:share", { bubbles: true }));
			} catch (error) {
				if (error.name !== "AbortError") reportError(this, error);
			}
		},
		active() {
			const selector = Utils.getData(this, "active");
			const group = this.closest("nav, ul, ol, section");
			const nodes = selector ? document.querySelectorAll(selector) : group ? group.querySelectorAll("a, button") : [];
			for (const node of nodes) {
				node.removeAttribute("aria-current");
				node.classList.remove("active");
			}
			this.setAttribute("aria-current", "true");
			this.classList.add("active");
		},
		alert() {
			global.alert(Utils.getData(this, "alert") || "");
		},
		confirm(ev) {
			if (ev.defaultPrevented) return;
			if (!global.confirm(Utils.getData(this, "confirm") || "")) {
				ev.preventDefault();
				ev.stopImmediatePropagation();
			}
		},
		remove() {
			const raw = Utils.getData(this, "remove");
			const relative = { parent: this.parentElement, "parent parent": this.parentElement && this.parentElement.parentElement };
			const parts = raw ? raw.split(/,(?![^()]*\))/).map(value => value.trim()).filter(Boolean) : [];
			if (!parts.length) this.remove();
			for (const part of parts) {
				if (Object.hasOwn(relative, part)) {
					if (relative[part]) relative[part].remove();
				} else {
					document.querySelectorAll(part).forEach(el => el.remove());
				}
			}
		},
		toggleClass() {
			const value = Utils.getData(this, "toggleClass") || "";
			const split = value.indexOf(",");
			const name = (split < 0 ? value : value.slice(0, split)).trim();
			const selector = split < 0 ? "" : value.slice(split + 1).trim();
			if (name) for (const el of targetsFor(selector, this)) el.classList.toggle(name);
		},
		cloneAppend() {
			const raw = Utils.getData(this, "cloneAppend") || "";
			const split = raw.indexOf(",");
			if (split < 0) return;
			const from = targetFor(raw.slice(0, split).trim());
			const to = targetFor(raw.slice(split + 1).trim());
			if (from && to && !from.contains(to)) to.append(from.cloneNode(true));
		},
		selectToggle() {
			const scope = Utils.getData(this, "changeToggle");
			if (!scope) return;
			const groups = Array.from(document.querySelectorAll(scope));
			const target = groups.find(group => group.getAttribute("data-grp") === this.value);
			if (!target) return;
			for (const group of groups) FX[group === target ? "show" : "hide"](group);
		}
	};

	let events;
	let observer;

	const Kumbia = {
		version: "2.7.0",
		config(opts) {
			Object.assign(CONFIG, opts || {});
			return Kumbia;
		},
		use(plugin) {
			if (typeof plugin === "function") plugin(Kumbia, Utils, FX);
			return Kumbia;
		},
		rescan() {
			if (!events) {
				events = new AbortController();
				const on = (type, sel, handler) => Utils.on(type, sel, handler, document, events.signal);
				on("click", "[data-confirm]", Handlers.confirm);
				on("click", "a[data-ajax]", Handlers.ajaxLink);
				on("submit", "form[data-ajax], form[data-ajax_append], form[data-ajax_prepend]", Handlers.ajaxForm);
				on("input", "[data-live]", Handlers.liveSearch);
				on("change", "select[data-ajax]", Handlers.selectAjax);
				on("change", "select[data-redirect]", Handlers.selectRedirect);
				on("change", "select[data-change_toggle], select[data-change-toggle]", Handlers.selectToggle);
				on("click", "[data-copy]", Handlers.copy);
				on("click", "[data-share]", Handlers.share);
				on("click", "[data-active]", Handlers.active);
				on("click", "[data-alert]", Handlers.alert);
				on("click", "[data-remove]", Handlers.remove);
				on("click", "[data-toggle_class], [data-toggle-class]", Handlers.toggleClass);
				on("click", "[data-clone_append], [data-clone-append]", Handlers.cloneAppend);
				on("click", "[data-toggle_display], [data-toggle-display]", function () {
					const selector = Utils.getData(this, "toggleDisplay");
					if (selector) document.querySelectorAll(selector).forEach(el => FX.toggle(el));
				});
				for (const name of ["show", "hide", "toggle", "fadeOut", "slideDown", "click"]) {
					on("click", "[data-" + name + "]", Handlers.effect(name));
				}
			}
			AutoScroll.scan();
			DeferredRemove.apply();
			if (!observer) {
				observer = new MutationObserver(records => {
					for (const record of records) {
						for (const node of record.addedNodes) {
							if (!(node instanceof Element) || !node.isConnected) continue;
							AutoScroll.scan(node);
							DeferredRemove.apply(node);
						}
					}
					AutoScroll.prune(false);
				});
				observer.observe(document.documentElement, { childList: true, subtree: true });
			}
			return Kumbia;
		},
		destroy() {
			if (events) events.abort();
			if (observer) observer.disconnect();
			events = observer = null;
			AutoScroll.prune(true);
		},
		utils: Utils,
		fx: FX,
		scroll: AutoScroll,
		remove: DeferredRemove
	};

	global.Kumbia = Kumbia;
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => Kumbia.rescan(), { once: true });
	else Kumbia.rescan();
})(window);
