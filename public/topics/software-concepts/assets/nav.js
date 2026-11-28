/* =========================================================================
   Course sidebar (design-system component). Styles in course.css.
   Per-topic config: COURSE_TITLE, COURSE_ICON and pages[] below; the rest is shared.
   - Collapsible: 280px panel <-> 72px icon rail (remembered), drawer < 1024px
   - Phosphor icon per lesson + progress ring from reading-ui's section checks
   - "On this page" outline with scrollspy for the current lesson
   - Light/dark toggle (hub-theme; the head script applies it before paint)
   - Exposes window.COURSE = { pages } for course.js (hero meta, glossary)
   ========================================================================= */
(() => {
	const COURSE_TITLE = "Software concepts";
	const COURSE_ICON = "cpu"; // Phosphor name
	const pages = [
		{ file: "0001-sql-foundations.html", icon: "database", pt: "Fundamentos de SQL", en: "SQL foundations" },
		{ file: "0002-oauth-flow.html", icon: "key", pt: "Fluxo OAuth", en: "OAuth flow" },
		{ file: "0003-sql-sandbox.html", icon: "terminal-window", pt: "Sandbox SQL", en: "SQL sandbox" },
		{ file: "0004-relational-keys.html", icon: "link", pt: "Chaves PK/FK", en: "PK/FK keys" },
		{ file: "0005-estimation.html", icon: "calculator", pt: "Estimativa (DAU/QPS)", en: "Estimation (DAU/QPS)" },
		{ file: "0006-cache-hit-rate.html", icon: "lightning", pt: "Cache e taxa de hit", en: "Cache hit rate" },
		{ file: "0007-aws-sqs.html", icon: "queue", pt: "AWS SQS", en: "AWS SQS" },
		{ file: "0008-aws-s3.html", icon: "archive-box", pt: "AWS S3", en: "AWS S3" },
		{ file: "0009-apache-kafka.html", icon: "scroll", pt: "Apache Kafka", en: "Apache Kafka" },
		{ file: "0010-redis.html", icon: "memory", pt: "Redis", en: "Redis" },
		{ file: "0011-postgres-vs-mysql.html", icon: "scales", pt: "Postgres vs MySQL", en: "Postgres vs MySQL" },
		{ file: "0012-load-balancer.html", icon: "arrows-split", pt: "Load balancer", en: "Load balancer" },
		{ file: "0013-aws-lambda.html", icon: "function", pt: "AWS Lambda", en: "AWS Lambda" },
	];
	window.COURSE = { pages, title: COURSE_TITLE };

	const path = location.pathname.replace(/\\/g, "/");
	const here = path.split("/").pop();
	const inReference = path.includes("/reference/");
	const lessonsBase = inReference ? "../lessons/" : "";
	const refBase = inReference ? "" : "../reference/";
	const en = () => window.PiI18n?.lang === "en";
	const t = (pt, e) => (en() ? e : pt);
	const read = (k, d) => {
		try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
	};
	const write = (k, v) => {
		try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
	};
	const el = (tag, cls, text) => {
		const n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text != null) n.textContent = text;
		return n;
	};
	const icon = (name) => el("i", "ph ph-" + name);

	// remember this lesson's section count so other pages can draw its ring
	const sections = [...document.querySelectorAll("article.lesson h2.section")];
	// keyed by path: every topic has its own 0001-*.html
	if (sections.length && pages.some((p) => p.file === here)) write("hub-sections:" + location.pathname, sections.length);
	const pathOf = (href) => new URL(href, location.href).pathname;
	const progress = (file) => {
		const total = read("hub-sections:" + pathOf(lessonsBase + file), 0);
		const state = read("pi-study:" + pathOf(lessonsBase + file), {});
		const done = Object.values(state).filter(Boolean).length;
		return { done, total, pct: total ? Math.min(1, done / total) : 0 };
	};

	/* ---------- build ---------- */
	const nav = el("aside", "cn");
	nav.setAttribute("aria-label", COURSE_TITLE);
	const head = el("div", "cn-head");
	const logo = el("div", "cn-logo");
	logo.append(icon(COURSE_ICON));
	const title = el("div", "cn-title");
	const titleMain = el("strong", null, COURSE_TITLE);
	const titleSub = el("small");
	title.append(titleMain, titleSub);
	head.append(logo, title);

	const scroll = el("div", "cn-scroll");
	const secLessons = el("span", "cn-sec");
	scroll.append(secLessons);
	const NS = "http://www.w3.org/2000/svg";
	const C = 2 * Math.PI * 14;
	const links = pages.map((p, i) => {
		const a = el("a", "cn-link");
		a.href = lessonsBase + p.file;
		if (here === p.file) a.classList.add("active");
		const ico = el("span", "cn-ico");
		const ring = document.createElementNS(NS, "svg");
		ring.setAttribute("class", "cn-ring");
		ring.setAttribute("viewBox", "0 0 32 32");
		const bg = document.createElementNS(NS, "circle");
		const fg = document.createElementNS(NS, "circle");
		[bg, fg].forEach((c, k) => {
			c.setAttribute("cx", 16);
			c.setAttribute("cy", 16);
			c.setAttribute("r", 14);
			c.setAttribute("class", k ? "fg" : "bg");
		});
		fg.style.strokeDasharray = C;
		ring.append(bg, fg);
		ico.append(ring, icon(p.icon));
		const txt = el("span", "cn-text");
		const name = el("b");
		const sub = el("small");
		txt.append(name, sub);
		a.append(ico, txt);
		scroll.append(a);
		let toc = null;
		if (here === p.file && sections.length) {
			toc = el("nav", "cn-toc");
			sections.forEach((h, k) => {
				if (!h.id) h.id = "s" + (k + 1);
				const l = el("a");
				l.href = "#" + h.id;
				toc.append(l);
			});
			scroll.append(toc);
		}
		return { a, p, i, fg, name, sub, toc };
	});
	const secRef = el("span", "cn-sec");
	scroll.append(secRef);
	const gl = el("a", "cn-link");
	gl.href = refBase + "glossary.html";
	if (here === "glossary.html") gl.classList.add("active");
	const glIco = el("span", "cn-ico");
	glIco.append(icon("book-open-text"));
	const glTxt = el("span", "cn-text");
	const glName = el("b");
	const glSub = el("small");
	glTxt.append(glName, glSub);
	gl.append(glIco, glTxt);
	scroll.append(gl);

	const foot = el("div", "cn-foot");
	const home = el("a", "cn-btn");
	home.href = "../../../index.html";
	home.append(icon("house"));
	const theme = el("button", "cn-btn cn-theme");
	theme.type = "button";
	const collapse = el("button", "cn-btn cn-collapse");
	collapse.type = "button";
	collapse.append(icon("caret-double-left"));
	foot.append(home, theme, collapse);
	nav.append(head, scroll, foot);

	const burger = el("button", "cn-burger");
	burger.type = "button";
	burger.append(icon("list"));
	const backdrop = el("div", "cn-backdrop");
	const tip = el("div", "cn-tip");
	document.body.append(nav, burger, backdrop, tip);
	document.body.classList.add("cn-has-nav");
	if (read("hub-nav-collapsed", false)) document.body.classList.add("cn-collapsed");

	/* ---------- behavior ---------- */
	collapse.addEventListener("click", () => {
		const on = !document.body.classList.contains("cn-collapsed");
		document.body.classList.toggle("cn-collapsed", on);
		write("hub-nav-collapsed", on);
		dispatchEvent(new Event("resize")); // let canvases re-fit
	});
	const setOpen = (open) => {
		nav.classList.toggle("open", open);
		backdrop.classList.toggle("show", open);
	};
	burger.addEventListener("click", () => setOpen(true));
	backdrop.addEventListener("click", () => setOpen(false));

	// tooltips in rail mode
	const isLight = () => document.documentElement.dataset.theme === "light";
	theme.addEventListener("click", () => {
		const next = isLight() ? "dark" : "light";
		document.documentElement.dataset.theme = next;
		try { localStorage.setItem("hub-theme", next); } catch {}
		dispatchEvent(new Event("themechange")); // 3D stages rebuild their palette
		render();
	});

	[...links.map((l) => l.a), gl, home, theme, collapse].forEach((a) => {
		a.addEventListener("mouseenter", () => {
			if (!document.body.classList.contains("cn-collapsed") && ![home, theme, collapse].includes(a)) return;
			tip.textContent = a.dataset.tip || "";
			const r = a.getBoundingClientRect();
			tip.style.left = r.right + 10 + "px";
			tip.style.top = r.top + r.height / 2 - 14 + "px";
			tip.classList.add("show");
		});
		a.addEventListener("mouseleave", () => tip.classList.remove("show"));
	});

	// scrollspy for "On this page"
	const cur = links.find((l) => l.toc);
	if (cur) {
		const tocLinks = [...cur.toc.children];
		const spy = () => {
			let on = 0;
			sections.forEach((h, k) => {
				if (h.getBoundingClientRect().top < innerHeight * 0.35) on = k;
			});
			tocLinks.forEach((l, k) => l.classList.toggle("on", k === on));
		};
		addEventListener("scroll", spy, { passive: true });
		spy();
		tocLinks.forEach((l) => l.addEventListener("click", () => setOpen(false)));
	}

	function render() {
		titleSub.textContent = t(`Curso · ${pages.length} lições`, `Course · ${pages.length} lessons`);
		secLessons.textContent = t("Lições", "Lessons");
		secRef.textContent = t("Referência", "Reference");
		links.forEach(({ a, p, i, fg, name, sub, toc }) => {
			const pr = progress(p.file);
			fg.style.strokeDashoffset = C * (1 - pr.pct);
			name.textContent = t(p.pt, p.en);
			sub.textContent = pr.total
				? `${String(i + 1).padStart(2, "0")} · ${pr.done}/${pr.total} ${t("seções", "sections")}`
				: `${String(i + 1).padStart(2, "0")} · ${t("não iniciada", "not started")}`;
			a.dataset.tip = `${i + 1}. ${t(p.pt, p.en)}`;
			if (toc) {
				const state = read("pi-study:" + location.pathname, {});
				[...toc.children].forEach((l, k) => {
					// heading text without its number badge, check button, or the other language
					const h = sections[k].cloneNode(true);
					h.querySelectorAll(`.num, .section-check, [data-lang="${en() ? "pt" : "en"}"]`).forEach((x) => x.remove());
					l.textContent = h.textContent.replace(/\s+/g, " ").trim();
					l.classList.toggle("done", !!state[k]);
				});
			}
		});
		glName.textContent = t("Glossário", "Glossary");
		const terms = (window.GLOSSARY || []).length; // glossary-data.js loads after nav.js: re-rendered on DOMContentLoaded
		glSub.textContent = terms ? t(`${terms} termos`, `${terms} terms`) : "";
		gl.dataset.tip = t("Glossário", "Glossary");
		home.dataset.tip = t("Início · todos os tópicos", "Home · all topics");
		home.setAttribute("aria-label", home.dataset.tip);
		theme.replaceChildren(icon(isLight() ? "moon" : "sun"));
		theme.dataset.tip = isLight() ? t("Modo escuro", "Dark mode") : t("Modo claro", "Light mode");
		theme.setAttribute("aria-label", theme.dataset.tip);
		collapse.dataset.tip = t("Recolher / expandir", "Collapse / expand");
		collapse.setAttribute("aria-label", collapse.dataset.tip);
		burger.setAttribute("aria-label", t("Abrir menu", "Open menu"));
	}
	render();
	document.addEventListener("DOMContentLoaded", render);
	window.PiI18n?.on(render);
	// section checkboxes (reading-ui) update rings + outline
	document.addEventListener("click", (e) => e.target.closest?.(".section-check") && setTimeout(render, 0));
})();
