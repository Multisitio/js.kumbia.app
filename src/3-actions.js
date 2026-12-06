
	const submissions = new WeakSet();
	const clicks = new WeakSet();

	function targetFor(selector) {
		return selector && document.querySelector(selector);
	}

	function targetsFor(selector, fallback) {
		return selector ? document.querySelectorAll(selector) : [fallback];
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
			if (!target) return;
			ev.preventDefault();
			if (submissions.has(this)) return;
			const submitter = ev.submitter;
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
				const url = submitter && submitter.hasAttribute("formaction") ? submitter.formAction : this.action;
				const html = await Utils.fetch(url, { method: "POST", body: data });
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
