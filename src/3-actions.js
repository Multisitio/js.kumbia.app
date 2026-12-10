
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
