/* KumbiaJS 3.3.0 | Derived from ROLEplus Componentes and Fichas */
((global) => {
	"use strict";

	const CONFIG = {
		debug: false,
		channelIdleMs: 0,
		headers: { "X-Requested-With": "XMLHttpRequest" },
		credentials: "same-origin",
		cache: "no-store"
	};
	const requests = new WeakMap();

	function log(...args) {
		if (CONFIG.debug) console.debug("[Kumbia]", ...args);
	}

	const Utils = {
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
		if (target.matches('[data-scroll="follow"]')) AutoScroll.force(target);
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
			if (root.matches && root.matches("[data-scroll=\"follow\"]")) setup(root);
			root.querySelectorAll("[data-scroll=\"follow\"]").forEach(setup);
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
			const selector = '[data-dom^="remove-id,"]';
			const markers = Array.from(root.querySelectorAll(selector));
			if (root.matches && root.matches(selector)) markers.unshift(root);
			for (const marker of markers) {
				try {
					const [, id, ...extra] = fields(marker.getAttribute("data-dom"));
					if (!id || extra.length) throw new SyntaxError("remove-id needs an element ID");
					const target = document.getElementById(id);
					if (target && !target.contains(marker)) target.remove();
					marker.remove();
				} catch (error) {
					reportError(marker, error);
				}
			}
		}
	};

	const submissions = new WeakSet();
	const clicks = new WeakSet();
	const filteredRows = new WeakSet();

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
		ajaxLink(ev, selector) {
			if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || this.hasAttribute("download")
				|| (this.target && this.target !== "_self")) return;
			const target = targetFor(selector);
			if (!target || !this.hasAttribute("href")) return;
			const url = new URL(this.href);
			if (url.origin !== global.location.origin || !/^https?:$/.test(url.protocol)) return;
			ev.preventDefault();
			return getFragment(target, url.href);
		},
		async ajaxForm(ev, selector, mode) {
			const target = targetFor(selector);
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
				&& !el.matches('[data-field="keep"], [data-files] input[type="file"]') && el.closest("[hidden], .hide"));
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
		filterText(ev, selector, field) {
			if (ev.isComposing) return;
			const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
			const query = normalize(this.value);
			const active = query.length > 0 && [...query].length >= this.minLength;
			if (!selector) throw new TypeError("Filter requires a row selector");
			const rows = targetsFor(selector);
			let matches = 0;
			for (const row of rows) {
				if (row.hidden && !filteredRows.has(row)) continue;
				const text = field ? row.querySelector(field) : row;
				if (active && (!text || !normalize(text.textContent).includes(query))) {
					filteredRows.add(row);
					row.hidden = true;
				} else {
					filteredRows.delete(row);
					row.hidden = false;
					matches++;
				}
			}
			this.dispatchEvent(new CustomEvent("kumbia:filter", {
				bubbles: true, detail: { query: this.value, matches, active }
			}));
		},
		liveSearch(ev, selector, url) {
			const target = targetFor(selector);
			if (url && target) return getFragment(target, url, { keywords: this.value });
		},
		selectAjax(ev, selector, base) {
			const target = targetFor(selector);
			const url = base && Utils.buildUrlWithSegment(base, this.value);
			if (url && target) return getFragment(target, url);
		},
		selectRedirect(ev, base) {
			const url = base && Utils.buildUrlWithSegment(base, this.value);
			if (url && new URL(url).origin === global.location.origin) global.location.assign(url);
		},
		effect(name) {
			return function (ev, selector) {
				if (name === "click" && clicks.has(this)) return;
				const targets = targetsFor(selector, this);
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
		async copy(ev, value) {
			if (ev.defaultPrevented) return;
			ev.preventDefault();
			try {
				const text = value || this.href;
				if (!text) throw new TypeError("Copy requires text or a link");
				if (!global.navigator.clipboard) throw new Error("Clipboard unavailable");
				await global.navigator.clipboard.writeText(text);
				this.dispatchEvent(new CustomEvent("kumbia:copy", { bubbles: true }));
			} catch (error) {
				reportError(this, error);
			}
		},
		async share(ev, value = this.href) {
			if (ev.defaultPrevented) return;
			ev.preventDefault();
			try {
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
		active(ev, selector) {
			const group = this.closest("nav, ul, ol, section");
			const nodes = selector ? document.querySelectorAll(selector) : group ? group.querySelectorAll("a, button") : [];
			for (const node of nodes) {
				node.removeAttribute("aria-current");
				node.classList.remove("active");
			}
			this.setAttribute("aria-current", "true");
			this.classList.add("active");
		},
		alert(ev, message) {
			global.alert(message);
		},
		confirm(ev, message) {
			if (ev.defaultPrevented) return;
			if (!global.confirm(message)) {
				ev.preventDefault();
				ev.stopImmediatePropagation();
			}
		},

		remove(ev, selector) {
			const relative = { parent: this.parentElement, "parent parent": this.parentElement && this.parentElement.parentElement };
			const targets = Object.hasOwn(relative, selector) ? [relative[selector]] : targetsFor(selector, this);
			for (const el of targets) if (el) el.remove();
		},
		toggleClass(ev, selector, name) {
			if (name) for (const el of targetsFor(selector, this)) el.classList.toggle(name);
		},
		cloneAppend(ev, source, selector) {
			const from = targetFor(source);
			const to = targetFor(selector);
			if (from && to && !from.contains(to)) to.append(from.cloneNode(true));
		},
		selectToggle(ev, scope) {
			const groups = Array.from(document.querySelectorAll(scope));
			const target = groups.find(group => group.getAttribute("data-group") === this.value);
			if (!target) return;
			for (const group of groups) FX[group === target ? "show" : "hide"](group);
		}
	};
	const Realtime = (() => {
		const selector = "[data-ch]";
		const channels = new Map();
		const targets = new Map();
		const editor = "form, input, select, textarea, [contenteditable]:not([contenteditable=false])";

		function endpoint(value, transport) {
			if (!value) throw new TypeError("Channel URLs are required");
			const url = new URL(value, location.href);
			if (transport === "ws" && url.origin === location.origin) {
				url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
			}
			const origin = transport === "ws" ? location.origin.replace(/^http/, "ws") : location.origin;
			if (url.origin !== origin || url.username || url.password || url.hash) {
				throw new TypeError("Same-origin channel URL required");
			}
			return url;
		}

		function notify(el, name, detail) {
			return el.dispatchEvent(new CustomEvent("kumbia:channel-" + name, {
				bubbles: true, cancelable: name === "before-update", detail
			}));
		}

		function update(target, url) {
		clearTimeout(target.retry);
		target.retry = null;
		if (target.mode === "replace") target.pending.length = 0;
		target.pending.push(url);
			if (target.running) return;
			drain(target);
		}

		async function drain(target) {
			const { el, mode, controller } = target;
			target.running = true;
			try {
				while (target.pending.length && !controller.signal.aborted && el.isConnected) {
					const url = mode === "replace" ? target.pending.pop() : target.pending.shift();
					if (mode === "replace") target.pending.length = 0;
					try {
						const response = await Utils.fetch(url, { response: true, signal: AbortSignal.any([
							controller.signal, AbortSignal.timeout(8000)
						]) });
						if (!response.ok) {
							if (response.status < 500 && response.status !== 429) {
								reportError(el, new Error("Channel refresh: " + response.status));
								continue;
							}
							throw new Error("Channel refresh: " + response.status);
						}
						const html = await response.text();
						target.failures = 0;
						if (controller.signal.aborted || !el.isConnected || (mode === "replace" && target.pending.length)) continue;
						if ((mode === "replace" && (el.closest(editor) || el.querySelector(editor)))
							|| !notify(el, "before-update", { url, mode })) {
							notify(el, "stale", { url, mode });
							continue;
						}
						insertFragment(el, html, mode);
					} catch (error) {
						if (!controller.signal.aborted) {
							reportError(el, error);
							if (mode === "replace" && !target.pending.length && target.failures < 3 && navigator.onLine) {
								target.retry = setTimeout(() => update(target, url), 500 * 2 ** target.failures++);
							}
						}
					}
				}
			} finally {
				target.running = false;
			}
		}

		function message(channel, ev) {
			let data;
			try { data = JSON.parse(ev.data); } catch { data = ev.data; }
			if (!data || data.type === "heartbeat") return;
			for (const target of channel.targets) {
				if (target.mode === "replace") {
					update(target, target.fragment.href);
					continue;
				}
				if (typeof data.url !== "string") continue;
				try {
					const url = endpoint(data.url, "sse");
					const path = target.fragment.pathname;
					if (url.pathname === path || (path.endsWith("/") && url.pathname.startsWith(path))) {
						update(target, url.href);
					}
				} catch (error) { reportError(target.el, error); }
			}
		}

		function close(channel) {
			clearTimeout(channel.timer);
			clearTimeout(channel.idle);
			channel.timer = channel.idle = null;
			const connection = channel.connection;
			channel.connection = null;
			if (connection) connection.close();
		}

		function retry(channel) {
			close(channel);
			if (!navigator.onLine || !channel.targets.size) return;
			const wait = Math.min(15000, 500 * 2 ** Math.min(channel.failures++, 5));
			channel.timer = setTimeout(() => {
				channel.timer = null;
				connect(channel);
			}, wait + Math.random() * 250);
		}

		function connect(channel) {
			if (channel.connection || channel.timer !== null || !navigator.onLine) return;
			const isWS = channel.transport === "ws";
			const connection = isWS ? new WebSocket(channel.source) : new EventSource(channel.source);
			channel.connection = connection;
			const active = () => channel.connection === connection;
			const arm = delay => {
				clearTimeout(channel.idle);
				if (delay > 0) channel.idle = setTimeout(() => { if (active()) retry(channel); }, delay);
			};
			const heartbeat = () => { if (active()) arm(Number(CONFIG.channelIdleMs)); };
			arm(10000);
			connection.addEventListener("open", () => {
				if (!active()) return;
				heartbeat();
				const reconnected = channel.opened;
				channel.opened = true;
				channel.failures = 0;
				for (const target of channel.targets) {
					notify(target.el, "open", { reconnected });
					if (target.mode === "replace") update(target, target.fragment.href);
				}
			});
			connection.addEventListener("message", ev => {
				if (!active()) return;
				heartbeat();
				message(channel, ev);
			});
			connection.addEventListener("heartbeat", heartbeat);
			const failed = () => { if (active()) retry(channel); };
			connection.addEventListener("error", failed);
			if (isWS) connection.addEventListener("close", failed);
		}

		function detach(target) {
			const channel = target.channel;
			clearTimeout(target.retry);
			target.controller.abort();
			target.pending.length = 0;
			targets.delete(target.el);
			channel.targets.delete(target);
			if (channel.targets.size === 0) {
				close(channel);
				channels.delete(channel.source);
			}
		}

		function bind(el) {
			const raw = el.getAttribute("data-ch");
			const previous = targets.get(el);
			if (previous && previous.raw === raw) return;
			if (previous) detach(previous);
			if (raw === null) return;
			try {
				const [mode, stream, route, transport = "sse", ...extra] = fields(raw);
				if (!["replace", "append"].includes(mode) || !["sse", "ws"].includes(transport) || extra.length) {
					throw new SyntaxError("Use data-ch: replace|append, stream URL, fragment URL, [sse|ws]");
				}
				const source = endpoint(stream, transport).href;
				const fragment = endpoint(route, "sse");
				if (mode === "append" && (fragment.pathname === "/" || fragment.search)) {
					throw new TypeError("An append channel requires a specific path");
				}
				let channel = channels.get(source);
				if (!channel) {
					channel = { source, transport, targets: new Set(), connection: null,
						timer: null, idle: null, failures: 0, opened: false };
					channels.set(source, channel);
				}
				const target = { el, raw, mode, fragment, channel, controller: new AbortController(), pending: [], running: false, retry: null, failures: 0 };
				channel.targets.add(target);
				targets.set(el, target);
				connect(channel);
				if (mode === "replace" && channel.connection && channel.connection.readyState === 1 && !target.running) {
					update(target, fragment.href);
				}
			} catch (error) { reportError(el, error); }
		}

		function scan(root) {
			if (root instanceof Element && root.matches(selector)) bind(root);
			root.querySelectorAll(selector).forEach(bind);
		}

		function prune() {
			for (const target of targets.values()) if (!target.el.isConnected) detach(target);
		}

		function stop() {
			for (const target of targets.values()) detach(target);
		}

		function resume() {
			for (const channel of channels.values()) connect(channel);
		}

		return { bind, scan, prune, stop, resume, offline() {
			for (const channel of channels.values()) close(channel);
		} };
	})();

	// Keep the native FileList as the only submission source.
	const Files = (() => {
		const selector = "[data-files]";
		const active = new Map();
		const initial = new WeakMap();
		const revoke = item => URL.revokeObjectURL(item.url);
		const video = file => file.type.startsWith("video/") ||
			(!file.type.startsWith("image/") && /\.(avi|flv|m2ts|m4v|mkv|mov|mp4|mpeg|mpg|mts|ogv|webm|wmv|3gp)$/i.test(file.name));

		function read(box) {
			const [op, count, size, videoSize = size] = fields(box.getAttribute("data-files"));
			const limits = [count, size, videoSize].map(Number);
			const input = box.querySelector(':scope > label > input[type="file"]');
			const list = box.querySelector(":scope > ul");
			if (op !== "pick" || !input || !list || limits.some(n => !Number.isSafeInteger(n) || n < 1)) return null;
			const marker = box.querySelector(':scope > input[type="hidden"]');
			const status = box.querySelector(":scope > output");
			return {input, list, marker, status, limit: input.multiple ? limits[0] : 1, size: limits[1], videoSize: limits[2]};
		}

		function sync(state, items, nodes = items.map(item => item.node)) {
			const transfer = new DataTransfer();
			items.forEach(item => transfer.items.add(item.file));
			state.input.files = transfer.files;
			state.list.replaceChildren(...nodes);
			state.list.hidden = !nodes.length;
			state.input.parentElement.hidden = state.input.multiple && items.length >= state.limit;
		}

		function warn(state, en, es) {
			if (!state.status) return;
			const lang = state.status.closest("[lang]");
			state.status.textContent = lang && lang.lang.toLowerCase().startsWith("es") ? es : en;
			state.status.hidden = !en;
		}

		function preview(box, state, file) {
			const item = document.createElement("li");
			const isVideo = video(file);
			const media = document.createElement(isVideo ? "video" : "img");
			if (isVideo) {
				media.controls = !state.marker;
				media.muted = !!state.marker;
				media.playsInline = true;
				media.preload = "metadata";
				media.setAttribute("aria-label", file.name);
			} else media.alt = file.name;
			media.addEventListener("error", () => {
				const name = document.createElement("small");
				name.textContent = file.name;
				media.replaceWith(name);
			}, {once: true});
			const model = box.querySelector(":scope > button[hidden]");
			const button = model ? model.cloneNode(true) : document.createElement("button");
			button.hidden = false;
			button.type = "button";
			if (!model) {
				button.textContent = "×";
				button.setAttribute("aria-label", "Remove " + file.name);
			}
			const url = URL.createObjectURL(file);
			media.src = url;
			item.append(media, button);
			return {file, node: item, url};
		}

		function remember(box, state) {
			if (!initial.has(box)) initial.set(box, {nodes: Array.from(state.list.children), marker: state.marker && state.marker.value});
		}

		function pick(box, state, files) {
			const incoming = Array.from(files);
			if (!incoming.length) return;
			remember(box, state);
			const old = active.get(box) || [];
			const count = (state.input.multiple ? old.length : 0) + incoming.length;
			const tooBig = incoming.some(file => file.size > (video(file) ? state.videoSize : state.size) * 1048576);
			const type = state.input.accept.split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
			const wrongType = !state.marker && type.length && incoming.some(file => file.type && !type.some(value =>
				value.startsWith(".") ? file.name.toLowerCase().endsWith(value) :
					value.endsWith("/*") ? file.type.startsWith(value.slice(0, -1)) : file.type === value));
			if (count > state.limit || tooBig || wrongType) {
				if (count > state.limit) warn(state, "Up to " + state.limit + " files.", "Máximo " + state.limit + (state.limit === 1 ? " archivo." : " archivos."));
				else if (tooBig) {
					const limit = state.size === state.videoSize ? state.size + " MB" : state.size + " MB / " + state.videoSize + " MB (video)";
					warn(state, "File size limit: " + limit + ".", "Límite por archivo: " + limit + ".");
				} else warn(state, "This file type is not accepted.", "No se admite este tipo de archivo.");
				sync(state, old, Array.from(state.list.children));
				return;
			}
			warn(state, "", "");
			const next = incoming.map(file => preview(box, state, file));
			if (state.input.multiple) next.unshift(...old);
			else old.forEach(revoke);
			active.set(box, next);
			sync(state, next);
		}

		function bind(signal) {
			Utils.on("change", selector, function (ev) {
				const state = read(this);
				if (state && ev.target === state.input) pick(this, state, state.input.files);
			}, document, signal);
			Utils.on("click", selector, function (ev) {
				const state = read(this);
				const button = ev.target.closest("li > button");
				if (!state || !button || button.parentElement.parentElement !== state.list) return;
				const items = active.get(this) || [];
				const index = items.findIndex(item => item.node === button.parentElement);
				if (index < 0 && !state.marker) return;
				remember(this, state);
				if (index >= 0) revoke(items.splice(index, 1)[0]);
				if (state.marker) state.marker.value = "1";
				warn(state, "", "");
				sync(state, items);
				state.input.focus();
			}, document, signal);
			Utils.on("reset", "form", function (ev) {
				queueMicrotask(() => {
					if (ev.defaultPrevented) return;
					this.querySelectorAll(selector).forEach(box => {
						const saved = initial.get(box);
						const state = saved && read(box);
						if (!state) return;
						(active.get(box) || []).forEach(revoke);
						active.delete(box);
						if (state.marker) state.marker.value = saved.marker;
						warn(state, "", "");
						sync(state, [], saved.nodes);
					});
				});
			}, document, signal);
			["dragover", "dragleave", "drop"].forEach(type => Utils.on(type, selector, function (ev) {
				const state = read(this);
				if (!state || state.input.disabled || !ev.dataTransfer || !Array.from(ev.dataTransfer.types).includes("Files")) return;
				ev.preventDefault();
				if (type === "dragover") {
					ev.dataTransfer.dropEffect = "copy";
					this.setAttribute("data-dragging", "");
				} else if (type === "drop") {
					this.removeAttribute("data-dragging");
					pick(this, state, ev.dataTransfer.files);
				} else if (!this.contains(ev.relatedTarget)) this.removeAttribute("data-dragging");
			}, document, signal));
		}

		function prune() {
			for (const [box, items] of active) {
				if (box.isConnected) continue;
				items.forEach(revoke);
				active.delete(box);
			}
		}

		return {bind, prune};
	})();

	let events;
	let observer;

	// Fields separated by commas; double-quoted fields may contain commas and "".
	function fields(raw) {
		const tokens = raw.match(/(?:^|,)\s*(?:"(?:[^"]|"")*"|[^",]*)\s*(?=,|$)/g);
		if (!tokens || tokens.join("") !== raw) throw new SyntaxError("Invalid Kumbia action arguments");
		return tokens.map((token, i) => {
			const value = (i ? token.slice(1) : token).trim();
			return value.startsWith('"') ? value.slice(1, -1).replace(/""/g, '"') : value;
		});
	}

	const attr = {
		get(el, name) {
			return el.getAttribute(name);
		},
		set(el, name, value) {
			if (name === "type" && el.matches("input") && ["password", "text"].includes(el.type)
				&& ["password", "text"].includes(value)) {
				const start = el.selectionStart;
				const end = el.selectionEnd;
				const direction = el.selectionDirection;
				el.type = value;
				if (start !== null) el.setSelectionRange(start, end, direction);
			} else if (["title", "aria-label", "aria-pressed", "aria-expanded", "aria-current"].includes(name)) {
				el.setAttribute(name, value);
			} else throw new TypeError("Attribute not supported by Kumbia: " + name);
			return value;
		},
		toggle(el, name, a, b) {
			const value = attr.get(el, name);
			if (value !== a && value !== b) throw new TypeError("Current attribute value must match a toggle value");
			return attr.set(el, name, value === a ? b : a);
		}
	};

	const bindings = {
		click: {
			"data-guard": { confirm: [1, 1, Handlers.confirm] },
			"a[data-ajax]": { replace: [1, 1, Handlers.ajaxLink] },
			"data-attr": {
				set: [3, 3, function (ev, selector, name, value) {
					const el = requiredTarget(selector);
					attr.set(el, name, value);
				}],
				toggle: [4, 4, function (ev, selector, name, a, b) {
					const el = requiredTarget(selector);
					const value = attr.toggle(el, name, a, b);
					if (name === "type" && this.matches("button[aria-pressed]")) this.setAttribute("aria-pressed", String(value === "text"));
				}]
			},
			"data-effect": Object.fromEntries([
				["show", "show"], ["hide", "hide"], ["toggle", "toggle"],
				["fade-out", "fadeOut"], ["slide-down", "slideDown"]
			].map(([verb, method]) => [verb, [0, 1, Handlers.effect(method)]])),
			"data-action": {
				click: [1, 1, Handlers.effect("click")],
				active: [0, 1, Handlers.active],
				alert: [1, 1, Handlers.alert],
				copy: [0, 1, Handlers.copy],
				share: [0, 1, Handlers.share]
			},
			"data-dom": {
				remove: [0, 1, Handlers.remove],
				"clone-append": [2, 2, Handlers.cloneAppend]
			},
			"data-class": { toggle: [2, 2, Handlers.toggleClass] }
		},
		submit: { "form[data-ajax]": Object.fromEntries(["replace", "append", "prepend"]
			.map(mode => [mode, [1, 1, function (ev, selector) { return Handlers.ajaxForm.call(this, ev, selector, mode); }]])) },
		input: {
			"input[data-ajax]": { search: [2, 2, Handlers.liveSearch] },
			"input[data-filter]": { text: [1, 2, Handlers.filterText] }
		},
		compositionend: { "input[data-filter]": { text: [1, 2, Handlers.filterText] } },
		change: {
			"select[data-ajax]": { load: [2, 2, Handlers.selectAjax] },
			"select[data-select]": {
				navigate: [1, 1, Handlers.selectRedirect],
				group: [1, 1, Handlers.selectToggle]
			}
		}
	};

	function requiredTarget(selector) {
		const target = targetFor(selector);
		if (!target) throw new TypeError("Target not found: " + selector);
		return target;
	}

	function observeAdded() {
		AutoScroll.scan();
		DeferredRemove.apply();
		Realtime.scan(document);
		if (observer) return;
		observer = new MutationObserver(records => {
			for (const record of records) {
				if (record.type === "attributes") Realtime.bind(record.target);
				for (const node of record.addedNodes) {
					if (!(node instanceof Element) || !node.isConnected) continue;
					Realtime.scan(node);
					AutoScroll.scan(node);
					DeferredRemove.apply(node);
				}
			}
			AutoScroll.prune(false);
			Realtime.prune();
			Files.prune();
		});
		observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-ch"] });
	}

	const Kumbia = {
		version: "3.3.0",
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
				const options = { signal: events.signal };
				Files.bind(events.signal);
				global.addEventListener("online", Realtime.resume, options);
				global.addEventListener("offline", Realtime.offline, options);
				global.addEventListener("pagehide", Realtime.stop, options);
				global.addEventListener("pageshow", ev => { if (ev.persisted) Realtime.scan(document); }, options);
				for (const [type, rules] of Object.entries(bindings)) {
					const routes = Object.entries(rules).map(([pattern, verbs]) => {
						const name = pattern.match(/data-[a-z]+/)[0];
						return [pattern.includes("[") ? pattern : "[" + name + "]", name, verbs];
					});
					Utils.on(type, routes.map(([selector]) => selector).join(", "), function (ev) {
						const matches = ([selector]) => this.matches(selector);
						const guard = routes.find(entry => entry[1] === "data-guard");
						const action = routes.find(entry => entry !== guard && matches(entry));
						const invoke = ([, name, verbs]) => {
							const [verb, ...args] = fields(this.getAttribute(name));
							// remove-id is processed when trusted HTML is inserted, not on click.
							if (name === "data-dom" && verb === "remove-id") return;
							const command = Object.hasOwn(verbs, verb) && verbs[verb];
							if (!command || args.length < command[0] || args.length > command[1]) {
								throw new SyntaxError("Invalid " + name + " operation: " + verb);
							}
							return command[2].call(this, ev, ...args);
						};
						if (ev.defaultPrevented) return;
						// Run the guard synchronously before native default actions.
						if (guard && matches(guard)) {
							try {
								invoke(guard);
							} catch (error) {
								ev.preventDefault();
								reportError(this, error);
							}
							if (ev.defaultPrevented) return;
						}
						if (action) {
							try {
								Promise.resolve(invoke(action)).catch(error => reportError(this, error));
							} catch (error) {
								reportError(this, error);
							}
						}
					}, document, events.signal);
				}
			}
			observeAdded();
			return Kumbia;
		},
		destroy() {
			if (events) events.abort();
			if (observer) observer.disconnect();
			events = observer = null;
			AutoScroll.prune(true);
			Realtime.stop();
		},
		attr,
		utils: Utils,
		fx: FX,
		scroll: AutoScroll
	};

	global.Kumbia = Kumbia;
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => Kumbia.rescan(), { once: true });
	else Kumbia.rescan();
})(window);
