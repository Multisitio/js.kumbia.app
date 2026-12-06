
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
