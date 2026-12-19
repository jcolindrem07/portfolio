export function scrollToSection(id) {
	const section = document.getElementById(id);
	if (!section) return;

	const target = section.querySelector('h1, h2, h3, h4') || section;
	const prefersReducedMotion = window.matchMedia(
		'(prefers-reduced-motion: reduce)',
	).matches;

	target.scrollIntoView({
		behavior: prefersReducedMotion ? 'auto' : 'smooth',
		block: 'center',
		inline: 'nearest',
	});
}
