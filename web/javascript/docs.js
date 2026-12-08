(() => {
	const menu = document.querySelector('[data-doc-layout] > aside');
	if (!menu) return;
	const current = menu.querySelector('[aria-current="page"]');
	if (!current) return;

	function showCurrentPage() {
		if (!menu.clientHeight) return;
		const top = menu.getBoundingClientRect().top + menu.clientTop;
		const link = current.getBoundingClientRect();
		if (link.top < top || link.bottom > top + menu.clientHeight) {
			menu.scrollTop += (link.top + link.bottom - menu.clientHeight) / 2 - top;
		}
	}

	showCurrentPage();
	window.addEventListener('pageshow', () => requestAnimationFrame(showCurrentPage));
	window.addEventListener('hashchange', () => {
		if (location.hash === '#' + menu.id) requestAnimationFrame(showCurrentPage);
	});
})();
