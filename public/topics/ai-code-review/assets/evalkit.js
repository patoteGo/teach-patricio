/* =========================================================================
   AI code review — EvalKit (shared component)
   Judge-vs-human agreement: confusion matrix + TPR / TNR / agreement / kappa.
   EvalKit.metrics(pairs)       pairs = [{ human: bool, judge: bool }]
   EvalKit.render(el, metrics)  draws matrix + meters into el (no innerHTML)
   EvalKit.parse(text)          "valid|PASS" lines -> pairs (for pasted results)
   Bilingual via PiI18n; callers re-render on PiI18n.on().
   ========================================================================= */
(() => {
	const en = () => window.PiI18n?.lang === "en";
	const t = (pt, eng) => (en() ? eng : pt);
	const el = (tag, cls, text) => {
		const n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text != null) n.textContent = text;
		return n;
	};
	const pct = (x) => (Number.isFinite(x) ? Math.round(x * 100) + "%" : "–");

	function metrics(pairs) {
		let tp = 0, fp = 0, fn = 0, tn = 0;
		for (const { human, judge } of pairs) {
			if (human && judge) tp++;
			else if (!human && judge) fp++;
			else if (human && !judge) fn++;
			else tn++;
		}
		const n = tp + fp + fn + tn;
		const agree = (tp + tn) / n;
		// Cohen's kappa: agreement corrected for what chance alone would give.
		const pe = ((tp + fn) / n) * ((tp + fp) / n) + ((fp + tn) / n) * ((fn + tn) / n);
		const kappa = pe === 1 ? 1 : (agree - pe) / (1 - pe);
		return { tp, fp, fn, tn, n, agree, tpr: tp / (tp + fn), tnr: tn / (tn + fp), kappa };
	}

	function cell(count, n, good, label) {
		const c = el("div", "ek-cell " + (good ? "ek-good" : "ek-bad"));
		c.style.setProperty("--fill", n ? count / n : 0);
		c.append(el("strong", null, String(count)), el("span", null, label));
		return c;
	}

	function meter(label, value, hint, floor = 0) {
		const row = el("div", "ek-meter");
		const bar = el("div", "ek-bar");
		const fill = el("div", "ek-fill");
		const v = Number.isFinite(value) ? Math.max(floor, Math.min(1, value)) : 0;
		fill.style.width = "0%";
		requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.width = v * 100 + "%")));
		fill.classList.add(v >= 0.8 ? "hi" : v >= 0.6 ? "mid" : "lo");
		bar.append(fill);
		row.append(el("span", "ek-lbl", label), bar, el("span", "ek-val", label === "kappa" ? (Number.isFinite(value) ? value.toFixed(2) : "–") : pct(value)));
		if (hint) row.title = hint;
		return row;
	}

	function render(root, m) {
		root.replaceChildren();
		root.classList.add("ek");
		const grid = el("div", "ek-grid");
		grid.append(
			el("span"),
			el("span", "ek-h", t("Juiz: PASS", "Judge: PASS")),
			el("span", "ek-h", t("Juiz: FAIL", "Judge: FAIL")),
			el("span", "ek-h ek-side", t("Humano: PASS", "Human: PASS")),
			cell(m.tp, m.n, true, t("acerto", "agree")),
			cell(m.fn, m.n, false, t("juiz rígido demais", "judge too strict")),
			el("span", "ek-h ek-side", t("Humano: FAIL", "Human: FAIL")),
			cell(m.fp, m.n, false, t("juiz leniente demais", "judge too lenient")),
			cell(m.tn, m.n, true, t("acerto", "agree")),
		);
		const meters = el("div", "ek-meters");
		meters.append(
			meter(t("concordância", "agreement"), m.agree, t("Engana: ignora o acaso", "Misleading: ignores chance")),
			meter("TPR", m.tpr, t("Dos PASS humanos, quantos o juiz pegou", "Of human PASSes, how many the judge got")),
			meter("TNR", m.tnr, t("Dos FAIL humanos, quantos o juiz pegou", "Of human FAILs, how many the judge got")),
			meter("kappa", m.kappa, t("0 = acaso, 1 = perfeito", "0 = chance, 1 = perfect")),
		);
		root.append(grid, meters);
	}

	function parse(text) {
		const yes = /^(valid|pass|hit|yes|true|1)$/i;
		return text
			.split("\n")
			.map((line) => line.split("|").map((s) => s.trim()))
			.filter((p) => p.length >= 2 && p[0] && p[p.length - 1])
			.map((p) => ({ human: yes.test(p[0]), judge: yes.test(p[p.length - 1]) }));
	}

	window.EvalKit = { metrics, render, parse, el, t };
})();
