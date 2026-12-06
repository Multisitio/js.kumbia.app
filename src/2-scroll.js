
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
