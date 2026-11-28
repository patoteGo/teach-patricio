/* =========================================================================
   Course layer (design-system component). Runs on every page.
   - Hero meta chips (lesson n/N, minutes, sections, cards, phrases)
   - Card-deck quiz from .ex.classify markup (missed cards re-queued, confetti
     only when the deck is done: rewards at the end, not per answer)
   - Key phrases (blockquote.keyphrase with <mark> cloze words) + a spaced
     phrase drill (Leitner boxes in localStorage)
   - Flip cards from <details> (write a guess first, then flip)
   - Glossary tooltips on first mention (window.GLOSSARY) + glossary page
   - window.confetti(x, y, count)
   No innerHTML; bilingual via data-lang spans + PiI18n.
   ========================================================================= */
(() => {
	const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const en = () => window.PiI18n?.lang === "en";
	const t = (pt, e) => (en() ? e : pt);
	const token = (n) => getComputedStyle(document.body).getPropertyValue("--" + n).trim();
	const el = (tag, cls, text) => {
		const n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text != null) n.textContent = text;
		return n;
	};
	const icon = (name) => el("i", "ph ph-" + name);
	const bi = (pt, e) => {
		const f = document.createDocumentFragment();
		[["pt", pt], ["en", e]].forEach(([k, v]) => {
			const s = el("span");
			s.dataset.lang = k;
			if (typeof v === "string") s.textContent = v;
			else s.append(v);
			f.append(s);
		});
		return f;
	};
	const store = {
		get(k, d) {
			try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
		},
		set(k, v) {
			try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
		},
	};
	const article = document.querySelector("article.lesson");
	const langHooks = [];
	window.PiI18n?.on(() => langHooks.forEach((f) => f()));

	/* ------------------------------------------------------------------ */
	/* confetti                                                            */
	/* ------------------------------------------------------------------ */
	let cv, ctx, parts = [], raf = 0;
	function confetti(x = innerWidth / 2, y = innerHeight / 3, count = 80) {
		if (reduce) return;
		if (!cv) {
			cv = el("canvas", "confetti-canvas");
			document.body.append(cv);
			ctx = cv.getContext("2d");
		}
		cv.width = innerWidth * devicePixelRatio;
		cv.height = innerHeight * devicePixelRatio;
		ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
		const colors = ["violet", "teal", "amber", "rose"].map(token);
		for (let i = 0; i < count; i++) {
			const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
			const v = 7 + Math.random() * 9;
			parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, c: colors[i % colors.length], life: 1 });
		}
		if (!raf) raf = requestAnimationFrame(step);
	}
	function step() {
		ctx.clearRect(0, 0, innerWidth, innerHeight);
		parts.forEach((p) => {
			p.vy += 0.32;
			p.vx *= 0.985;
			p.x += p.vx;
			p.y += p.vy;
			p.r += p.vr;
			p.life -= 0.008;
			ctx.save();
			ctx.globalAlpha = Math.max(0, p.life);
			ctx.translate(p.x, p.y);
			ctx.rotate(p.r);
			ctx.fillStyle = p.c;
			ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
			ctx.restore();
		});
		parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
		raf = parts.length ? requestAnimationFrame(step) : (ctx.clearRect(0, 0, innerWidth, innerHeight), 0);
	}
	const burstAt = (node, count) => {
		const r = node.getBoundingClientRect();
		confetti(r.left + r.width / 2, r.top + r.height / 2, count);
	};
	window.confetti = confetti;

	/* ------------------------------------------------------------------ */
	/* card-deck quiz (reads the .ex.classify markup)                       */
	/* ------------------------------------------------------------------ */
	function deck(ex) {
		const title = ex.querySelector(".ex-head h3");
		const items = [...ex.querySelectorAll(".ex-item")].map((it) => ({
			correct: it.dataset.correct,
			pt: it.dataset.explainPt,
			en: it.dataset.explainEn,
			stem: it.querySelector(".ex-stem"),
			opts: [...it.querySelectorAll(".ex-opt")].map((b) => ({ pick: b.dataset.pick, label: [...b.childNodes] })),
		}));
		ex.replaceChildren();
		ex.className = "deck";

		const head = el("div", "deck-head");
		const h = el("h3");
		h.append(icon("cards"));
		if (title) h.append(...title.childNodes);
		const pills = el("div", "deck-pills");
		const scoreP = el("span");
		pills.append(scoreP);
		head.append(h, pills);
		const dots = el("div", "deck-dots");
		const dotEls = items.map(() => dots.appendChild(el("i")));
		const table = el("div", "deck-table");
		ex.append(head, dots, table);

		let queue, first, cur, retry, answered;
		const reset = (q = items.map((_, k) => k), isRetry = false) => {
			queue = [...q];
			retry = isRetry;
			if (!isRetry) {
				first = {};
				dotEls.forEach((d) => (d.className = ""));
			}
			next(true);
		};
		const renderPills = () => {
			const right = Object.values(first).filter(Boolean).length;
			scoreP.replaceChildren(icon("target"), document.createTextNode(` ${right}/${items.length}`));
		};

		function card(k, cls) {
			const it = items[k];
			const c = el("div", "deck-card " + cls);
			if (!cls.startsWith("top")) return c;
			const n = el("div", "deck-n");
			n.append(bi(`CARTA ${items.indexOf(it) + 1} DE ${items.length}${retry ? " · REVISÃO" : ""}`, `CARD ${items.indexOf(it) + 1} OF ${items.length}${retry ? " · RETRY" : ""}`));
			const stem = el("div", "deck-stem");
			stem.append(...[...it.stem.childNodes].map((x) => x.cloneNode(true)));
			const opts = el("div", "deck-opts");
			it.opts.forEach((o, oi) => {
				const b = el("button", "deck-opt");
				b.type = "button";
				b.dataset.pick = o.pick;
				b.append(el("kbd", null, String(oi + 1)), ...o.label.map((x) => x.cloneNode(true)));
				b.addEventListener("click", () => answer(c, it, k, b));
				opts.append(b);
			});
			c.append(n, stem, opts);
			return c;
		}

		function answer(c, it, k, b) {
			if (answered) return;
			answered = true;
			const ok = b.dataset.pick === it.correct;
			c.querySelectorAll(".deck-opt").forEach((o) => {
				o.disabled = true;
				if (o.dataset.pick === it.correct) o.classList.add("right");
			});
			if (!ok) b.classList.add("wrong");
			if (!(k in first)) {
				first[k] = ok;
				dotEls[k].className = ok ? "right" : "wrong";
			}
			if (!ok) {
				c.classList.remove("shake");
				void c.offsetWidth;
				c.classList.add("shake");
				if (!queue.includes(k)) queue.push(k); // see it again this round
			}
			renderPills();
			const why = el("div", "deck-why " + (ok ? "ok" : "no"));
			why.append(icon(ok ? "check-circle" : "x-circle"));
			const txt = el("div");
			const correctLabel = it.opts.find((o) => o.pick === it.correct).label.map((x) => x.textContent).join("").trim();
			txt.append(bi(
				(ok ? "Isso! " : `Resposta: ${correctLabel}. `) + (it.pt || ""),
				(ok ? "Yes! " : `Answer: ${correctLabel}. `) + (it.en || ""),
			));
			why.append(txt);
			const nx = el("div", "deck-next");
			const nb = el("button", "btn-chunk primary");
			nb.type = "button";
			nb.append(bi(queue.length ? "Próxima carta" : "Ver resultado", queue.length ? "Next card" : "See result"), icon("arrow-right"));
			nb.addEventListener("click", () => next());
			nx.append(nb);
			c.append(why, nx);
			nb.focus({ preventScroll: true });
		}

		function next(firstDraw = false) {
			const top = table.querySelector(".deck-card.top");
			const draw = () => {
				answered = false;
				table.replaceChildren();
				renderPills();
				if (!queue.length) return end();
				cur = queue.shift();
				dotEls.forEach((d, k) => d.classList.toggle("cur", k === cur && !(k in first)));
				if (queue[1] != null) table.append(card(queue[1], "behind-2"));
				if (queue[0] != null) table.append(card(queue[0], "behind-1"));
				const c = card(cur, "top enter");
				table.append(c);
				table.style.minHeight = c.offsetHeight + 40 + "px";
			};
			if (top && !firstDraw) {
				top.classList.add("gone");
				setTimeout(draw, reduce ? 0 : 320);
			} else draw();
		}

		function end() {
			const right = Object.values(first).filter(Boolean).length;
			const pct = right / items.length;
			const box = el("div", "deck-card top enter");
			const endEl = el("div", "deck-end");
			const ring = el("div", "deck-score");
			const NS = "http://www.w3.org/2000/svg";
			const svg = document.createElementNS(NS, "svg");
			svg.setAttribute("viewBox", "0 0 120 120");
			const C = 2 * Math.PI * 50;
			["bg", "fg"].forEach((cls) => {
				const ci = document.createElementNS(NS, "circle");
				ci.setAttribute("cx", 60);
				ci.setAttribute("cy", 60);
				ci.setAttribute("r", 50);
				ci.setAttribute("class", cls);
				if (cls === "fg") {
					ci.style.strokeDasharray = C;
					ci.style.strokeDashoffset = C;
					requestAnimationFrame(() => requestAnimationFrame(() => (ci.style.strokeDashoffset = C * (1 - pct))));
				}
				svg.append(ci);
			});
			ring.append(svg, el("b", null, `${right}/${items.length}`));
			const msg = el("p");
			msg.append(pct === 1
				? bi("Perfeito de primeira. Volte amanhã e refaça: o intervalo é o que fixa.", "Perfect on the first try. Redo it tomorrow: the gap is what makes it stick.")
				: pct >= 0.6
					? bi("Bom. Revise as que errou: errar e corrigir fixa mais que acertar de cara.", "Good. Retry the misses: getting it wrong then fixing it sticks better than a lucky hit.")
					: bi("Releia a seção e tente de novo daqui a pouco. Esquecer um pouco ajuda a lembrar.", "Reread the section and try again in a bit. A little forgetting helps remembering."));
			const row = el("div", "row");
			const missed = items.map((_, k) => k).filter((k) => !first[k]);
			if (missed.length) {
				const rb = el("button", "btn-chunk primary");
				rb.type = "button";
				rb.append(icon("arrow-counter-clockwise"), bi(`Revisar as ${missed.length} erradas`, `Retry the ${missed.length} missed`));
				rb.addEventListener("click", () => reset(missed, true));
				row.append(rb);
			}
			const again = el("button", "btn-chunk");
			again.type = "button";
			again.append(icon("shuffle"), bi("Embaralhar e refazer", "Shuffle and redo"));
			again.addEventListener("click", () => reset(items.map((_, k) => k).sort(() => Math.random() - 0.5)));
			row.append(again);
			endEl.append(ring, msg, row);
			box.append(endEl);
			table.append(box);
			table.style.minHeight = box.offsetHeight + 20 + "px";
			if (pct === 1) {
				const r = ring.getBoundingClientRect();
				confetti(r.left + r.width / 2, r.top + r.height / 2, 160);
				setTimeout(() => confetti(innerWidth * 0.2, innerHeight * 0.4, 60), 250);
				setTimeout(() => confetti(innerWidth * 0.8, innerHeight * 0.4, 60), 450);
			}
		}

		// keyboard: 1-9 answers, Enter = next, only while the deck is on screen
		let inView = false;
		new IntersectionObserver(([e]) => (inView = e.intersectionRatio > 0.4), { threshold: [0, 0.4] }).observe(ex);
		document.addEventListener("keydown", (e) => {
			if (!inView || e.target.closest?.("input, textarea, select")) return;
			const top = table.querySelector(".deck-card.top");
			if (!top) return;
			const n = Number(e.key);
			if (n >= 1 && n <= 9) {
				const b = top.querySelectorAll(".deck-opt")[n - 1];
				if (b && !b.disabled) b.click();
			} else if (e.key === "Enter" && answered && !e.target.closest?.("button")) top.querySelector(".deck-next button")?.click();
		});
		langHooks.push(renderPills);
		reset();
	}

	/* ------------------------------------------------------------------ */
	/* key phrases + spaced phrase drill                                     */
	/* ------------------------------------------------------------------ */
	const DAY = 864e5;
	const GAPS = [0, 1, 3, 7, 21, 45]; // days per Leitner box (Cepeda et al. 2008: gap grows with retention target)
	function keyphrases() {
		const quotes = [...document.querySelectorAll("blockquote.keyphrase")];
		if (!quotes.length || !article) return;
		quotes.forEach((q) => {
			const tag = el("div", "kp-tag");
			tag.append(icon("brain"), bi("Frase para memorizar", "Phrase to memorize"));
			const hide = el("button");
			hide.type = "button";
			const label = () => hide.replaceChildren(icon(q.classList.contains("kp-hidden") ? "eye" : "eye-slash"), document.createTextNode(" "), bi(q.classList.contains("kp-hidden") ? "Mostrar" : "Esconder palavras", q.classList.contains("kp-hidden") ? "Show" : "Hide words"));
			hide.addEventListener("click", (e) => {
				e.stopPropagation();
				q.classList.toggle("kp-hidden");
				label();
			});
			q.addEventListener("click", () => q.classList.contains("kp-hidden") && (q.classList.remove("kp-hidden"), label()));
			label();
			tag.append(hide);
			q.append(tag);
		});

		const KEY = "hub-phrases"; // ids are topic-prefixed (data-id="<topic>-...")
		const data = store.get(KEY, {});
		const drill = el("section", "phrase-drill");
		const head = el("div", "pd-head");
		const h = el("h3");
		h.append(icon("brain"), bi("Treino de frases (repetição espaçada)", "Phrase drill (spaced repetition)"));
		const stats = el("div", "pd-stats");
		head.append(h, stats);
		const body = el("div");
		drill.append(head, body);
		const foot = article.querySelector("footer.lesson-foot");
		article.insertBefore(drill, foot);

		const phraseNodes = (q, blank) => {
			const f = document.createDocumentFragment();
			q.querySelectorAll(":scope > [data-lang]").forEach((s) => {
				const c = s.cloneNode(true);
				if (blank) c.querySelectorAll("mark").forEach((m) => {
					const b = el("span", "blank", m.textContent);
					m.replaceWith(b);
				});
				f.append(c);
			});
			return f;
		};
		let queue = [];
		let reviewed = 0;
		const due = () => quotes.filter((q) => !data[q.dataset.id] || data[q.dataset.id].due <= Date.now());
		const renderStats = () => {
			const learned = quotes.filter((q) => (data[q.dataset.id]?.box || 0) >= 3).length;
			stats.replaceChildren(el("span", null, t(`${due().length} para revisar`, `${due().length} due`)), el("span", null, t(`${learned}/${quotes.length} fixadas`, `${learned}/${quotes.length} learned`)));
		};
		function show() {
			renderStats();
			body.replaceChildren();
			if (!queue.length) {
				const d = el("div", "pd-done");
				const nextDue = Math.min(...quotes.map((q) => data[q.dataset.id]?.due || Infinity));
				d.append(icon("check-circle"));
				d.append(reviewed
					? bi("Pronto por hoje. Volte amanhã: o intervalo é o que fixa.", "Done for today. Come back tomorrow: the gap is what makes it stick.")
					: bi("Nada para revisar agora.", "Nothing due right now."));
				if (Number.isFinite(nextDue)) {
					const when = new Date(nextDue).toLocaleDateString(en() ? "en" : "pt-BR", { weekday: "short", day: "numeric", month: "short" });
					d.append(el("div", "lab-loc", t(`Próxima revisão: ${when}`, `Next review: ${when}`)));
				}
				const again = el("button", "btn-chunk");
				again.type = "button";
				again.style.marginTop = "12px";
				again.append(icon("arrow-counter-clockwise"), bi("Treinar todas mesmo assim", "Drill them all anyway"));
				again.addEventListener("click", () => {
					queue = [...quotes];
					show();
				});
				d.append(el("br"), again);
				body.append(d);
				return;
			}
			const q = queue[0];
			const cardEl = el("div", "pd-card");
			cardEl.tabIndex = 0;
			const inner = el("div", "pd-inner");
			const front = el("div", "pd-face front");
			front.append(phraseNodes(q, true), el("small", null, t("complete de cabeça, depois clique para virar", "fill it in your head, then click to flip")));
			const back = el("div", "pd-face back");
			back.append(phraseNodes(q, false));
			inner.append(front, back);
			cardEl.append(inner);
			const rate = el("div", "pd-rate");
			rate.hidden = true;
			const mk = (cls, ic, pt, e, fn) => {
				const b = el("button", "btn-chunk " + cls);
				b.type = "button";
				b.append(icon(ic), bi(pt, e));
				b.addEventListener("click", fn);
				rate.append(b);
			};
			const grade = (ok) => {
				const id = q.dataset.id;
				const rec = data[id] || { box: 0 };
				rec.box = ok ? Math.min(rec.box + 1, GAPS.length - 1) : 1;
				rec.due = Date.now() + (ok ? GAPS[rec.box] * DAY : 0);
				data[id] = rec;
				store.set(KEY, data);
				queue.shift();
				reviewed++;
				if (!ok) queue.push(q); // again, later this session
				if (!queue.length) confetti(innerWidth / 2, innerHeight / 2, 120);
				show();
			};
			mk("bad", "arrow-counter-clockwise", "De novo", "Again", () => grade(false));
			mk("good", "check", "Lembrei", "Got it", () => grade(true));
			const flip = () => {
				cardEl.classList.add("flipped");
				rate.hidden = false;
			};
			cardEl.addEventListener("click", flip);
			cardEl.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), flip()));
			body.append(cardEl, rate);
		}
		queue = due();
		show();
		langHooks.push(show);
	}

	/* ------------------------------------------------------------------ */
	/* flip cards from <details>                                            */
	/* ------------------------------------------------------------------ */
	function flips() {
		document.querySelectorAll("article.lesson details").forEach((d) => {
			const sum = d.querySelector("summary");
			const f = el("div", "flip");
			f.tabIndex = 0;
			const inner = el("div", "flip-inner");
			const front = el("div", "flip-face front");
			const lbl = el("div", "flip-lbl");
			const predict = d.classList.contains("predict");
			if (predict) f.classList.add("predict");
			lbl.append(icon(predict ? "crystal-ball" : "lightbulb"), predict ? bi("Preveja antes de começar", "Predict before you start") : bi("Pergunta de recall", "Recall question"));
			const q = el("div", "flip-q");
			q.append(...sum.childNodes);
			const guess = el("textarea", "flip-guess");
			guess.rows = 2;
			const ph = () => (guess.placeholder = t("Escreva sua resposta antes de virar (opcional)...", "Write your answer before flipping (optional)..."));
			ph();
			langHooks.push(ph);
			guess.addEventListener("click", (e) => e.stopPropagation());
			guess.addEventListener("keydown", (e) => e.stopPropagation());
			const hint = el("span", "flip-hint");
			hint.append(bi("clique para virar", "click to flip"));
			front.append(lbl, q, guess, hint);
			const back = el("div", "flip-face back");
			const lbl2 = el("div", "flip-lbl");
			lbl2.append(icon("check-circle"), bi("Resposta", "Answer"));
			back.append(lbl2);
			[...d.childNodes].forEach((n) => n !== sum && back.append(n));
			const hint2 = el("span", "flip-hint");
			hint2.append(bi("clique para voltar", "click to flip back"));
			back.append(hint2);
			inner.append(front, back);
			f.append(inner);
			const toggle = () => f.classList.toggle("on");
			f.addEventListener("click", toggle);
			f.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle()));
			d.replaceWith(f);
		});
	}

	/* ------------------------------------------------------------------ */
	/* glossary: tooltips on first mention + glossary page                   */
	/* ------------------------------------------------------------------ */
	function glossaryTips() {
		const G = window.GLOSSARY;
		if (!G || !article) return;
		const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const rx = G.map((g) => new RegExp(`(?<![\\p{L}\\d])(${g.match.map(esc).join("|")})(?![\\p{L}\\d])`, "iu"));
		const skip = "a, code, pre, button, strong, em, mark, h1, h2, h3, .hero, .deck, .stg, .lab, .runner, .gate-sim, .code-hunt, .flip, svg, .gl-term, table, .phrase-drill, footer";
		const used = new Set();
		const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
			acceptNode: (n) => (n.nodeValue.trim() && n.parentElement.closest("p, li, blockquote, .callout") && !n.parentElement.closest(skip) ? 1 : 2),
		});
		const nodes = [];
		while (walker.nextNode()) nodes.push(walker.currentNode);
		const pop = el("div", "gl-pop");
		document.body.append(pop);
		nodes.forEach((node) => {
			const lang = node.parentElement.closest("[data-lang]")?.dataset.lang || "x";
			let cur = node;
			for (;;) {
				let bestM = null;
				let bestI = -1;
				rx.forEach((r, i) => {
					if (used.has(i + lang)) return;
					const m = r.exec(cur.nodeValue);
					if (m && (!bestM || m.index < bestM.index)) {
						bestM = m;
						bestI = i;
					}
				});
				if (!bestM) break;
				used.add(bestI + lang);
				const after = cur.splitText(bestM.index);
				const rest = after.splitText(bestM[0].length);
				const b = el("button", "gl-term", after.nodeValue);
				b.type = "button";
				b.dataset.g = bestI;
				after.replaceWith(b);
				cur = rest;
			}
		});
		const showPop = (b) => {
			const g = G[b.dataset.g];
			pop.replaceChildren(el("b", null, g.term), document.createTextNode(en() ? g.en : g.pt));
			const r = b.getBoundingClientRect();
			pop.style.left = Math.min(scrollX + r.left, scrollX + innerWidth - 340) + "px";
			pop.style.top = scrollY + r.bottom + 8 + "px";
			pop.classList.add("show");
		};
		const hidePop = () => pop.classList.remove("show");
		document.querySelectorAll(".gl-term").forEach((b) => {
			b.addEventListener("mouseenter", () => showPop(b));
			b.addEventListener("focus", () => showPop(b));
			b.addEventListener("click", () => showPop(b));
			b.addEventListener("mouseleave", hidePop);
			b.addEventListener("blur", hidePop);
		});
	}

	function glossaryPage() {
		const root = document.getElementById("gl-root");
		const G = window.GLOSSARY;
		if (!root || !G) return;
		const wrap = el("div", "gl-search-wrap");
		const input = el("input", "gl-search");
		input.type = "search";
		wrap.append(icon("magnifying-glass"), input);
		const grid = el("div", "gl-grid");
		root.append(wrap, grid);
		const pages = window.COURSE?.pages || [];
		const draw = () => {
			input.placeholder = t(`Buscar entre ${G.length} termos...`, `Search ${G.length} terms...`);
			const q = input.value.trim().toLowerCase();
			grid.replaceChildren(
				...G.filter((g) => !q || (g.term + g.pt + g.en).toLowerCase().includes(q)).map((g) => {
					const c = el("article", "gl-card");
					c.append(el("h3", null, g.term), el("p", null, en() ? g.en : g.pt));
					const p = pages[g.lesson - 1];
					if (p) {
						const a = el("a", "lsn", `→ ${t("Lição", "Lesson")} ${g.lesson}: ${en() ? p.en : p.pt}`);
						a.href = "../lessons/" + p.file;
						c.append(a);
					}
					return c;
				}),
			);
		};
		input.addEventListener("input", draw);
		langHooks.push(draw);
		draw();
	}

	/* ------------------------------------------------------------------ */
	/* hero meta chips                                                      */
	/* ------------------------------------------------------------------ */
	function heroMeta() {
		const hero = article?.querySelector(".hero");
		if (!hero) return;
		const pages = window.COURSE?.pages || [];
		const here = location.pathname.split("/").pop();
		const idx = pages.findIndex((p) => p.file === here);
		if (idx < 0) return; // lessons only
		const words = (article.innerText || "").split(/\s+/).length; // innerText skips the hidden language
		const interactive = document.querySelectorAll(".deck, .stg, .gate-sim, .runner, .code-hunt").length;
		const minutes = Math.max(5, Math.round(words / 220 + interactive * 2));
		const meta = el("div", "hero-meta");
		const chip = (ic, pt, e) => {
			const s = el("span");
			s.append(icon(ic), bi(pt, e));
			meta.append(s);
		};
		chip("book-open", `Lição ${idx + 1}/${pages.length}`, `Lesson ${idx + 1}/${pages.length}`);
		chip("clock", `~${minutes} min`, `~${minutes} min`);
		const secs = article.querySelectorAll("h2.section").length;
		if (secs) chip("list-checks", `${secs} seções`, `${secs} sections`);
		const cards = article.querySelectorAll(".deck .deck-dots i").length;
		if (cards) chip("cards", `${cards} cartas`, `${cards} cards`);
		const kp = article.querySelectorAll("blockquote.keyphrase").length;
		if (kp) chip("brain", `${kp} frases-chave`, `${kp} key phrases`);
		if (document.querySelector(".stg")) chip("cube", "história 3D", "3D story");
		hero.append(meta);
	}

	const start = () => {
		document.querySelectorAll(".ex.classify").forEach(deck);
		flips();
		// predict-first card sits in the hero's right column (stacks on narrow screens)
		const hero = article?.querySelector(".hero");
		const predict = article?.querySelector(".flip.predict");
		if (hero && predict) {
			hero.classList.add("hero-split");
			hero.append(predict);
		}
		keyphrases();
		glossaryTips();
		glossaryPage();
		heroMeta();
	};
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
	else start();
})();
