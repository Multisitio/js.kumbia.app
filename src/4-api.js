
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
