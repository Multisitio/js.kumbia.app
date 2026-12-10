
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
