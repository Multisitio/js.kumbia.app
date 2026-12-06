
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
