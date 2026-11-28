/* =========================================================================
   Motion layer (design-system component), paired with motion.css.
   - Staggered scroll reveal for every top-level lesson block.
   - 3D diagrams live in stage.js; this file is the 2D micro-motion.
   - Score/KPI numbers bump when their value changes ([data-bump]).
   Respects prefers-reduced-motion: only the reveal classes are skipped
   gracefully (CSS gates every animation).
   ========================================================================= */
(() => {
	const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

	function reveal() {
		if (reduce || !("IntersectionObserver" in window)) return;
		const io = new IntersectionObserver(
			(entries) =>
				entries.forEach((e) => {
					if (!e.isIntersecting) return;
					e.target.classList.add("mo-in");
					io.unobserve(e.target);
				}),
			{ rootMargin: "0px 0px -8% 0px" },
		);
		document.querySelectorAll(".lesson > *:not(.hero), .lab-card, .ex-item, .table-wrap tr").forEach((el) => {
			// stagger siblings that enter together
			if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: never hide it
			const i = [...el.parentElement.children].indexOf(el) % 6;
			el.style.setProperty("--d", i * 70 + "ms");
			el.classList.add("mo-reveal");
			io.observe(el);
		});
	}


	function bumps() {
		if (reduce) return;
		document.querySelectorAll("[data-bump], .ex-score").forEach((el) => {
			let prev = el.textContent;
			new MutationObserver(() => {
				if (el.textContent === prev) return;
				prev = el.textContent;
				el.classList.remove("mo-bump");
				void el.offsetWidth;
				el.classList.add("mo-bump");
			}).observe(el, { childList: true, characterData: true, subtree: true });
		});
	}

	const start = () => {
		reveal();
		bumps();
	};
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
	else start();
})();
