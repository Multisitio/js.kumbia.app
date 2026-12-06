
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
