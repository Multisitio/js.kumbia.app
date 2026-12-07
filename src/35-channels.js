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
