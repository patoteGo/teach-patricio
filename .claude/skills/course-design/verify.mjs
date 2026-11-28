#!/usr/bin/env node
// Design-system check for one topic. Run from the repo root:
//   node .claude/skills/course-design/verify.mjs <topic> [--no-build] [--shots <dir>] [--dist <dir>]
// Static checks on src + DOM checks on the built page (headless Chrome; set CHROME to override).
// --shots <dir>: also writes <page>-dark.png / <page>-light.png for every page, to look at.
// --dist <dir>: build into (and check) <dir> instead of dist/, so parallel runs do not collide.
// Exit 0 = every page passes. Prints one line per problem.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const args = process.argv.slice(2);
const topic = args[0];
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const shotsDir = opt("--shots");
const distDir = opt("--dist") || "dist";
if (!topic) {
	console.error("usage: node .claude/skills/course-design/verify.mjs <topic> [--no-build]");
	process.exit(2);
}
if (!args.includes("--no-build")) execFileSync("npx", ["astro", "build", ...(distDir === "dist" ? [] : ["--outDir", distDir])], { stdio: "ignore" });

const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const hasChrome = fs.existsSync(chrome);
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");
const nav = read(`public/topics/${topic}/assets/nav.js`);
const readme = read("README.md");
const problems = [];
const bad = (page, msg) => problems.push(`${page}: ${msg}`);

const ASSETS = ["hub-theme", "@phosphor-icons/web", "course.css", "motion.js", "nav.js", "glossary-data.js", "course.js"];
for (const dir of ["lessons", "reference"]) {
	const srcDir = `src/pages/topics/${topic}/${dir}`;
	if (!fs.existsSync(srcDir)) continue;
	for (const f of fs.readdirSync(srcDir).filter((x) => x.endsWith(".astro") && !x.startsWith("["))) {
		const page = `${dir}/${f}`;
		const src = read(`${srcDir}/${f}`);
		const html = f.replace(/\.astro$/, ".html");
		const markup = src.replace(/<script>[\s\S]*?<\/script>/g, "").replace(/<pre[\s\S]*?<\/pre>/g, "");

		// static
		ASSETS.forEach((a) => src.includes(a) || bad(page, `missing asset ${a}`));
		if (src.includes('id="story"') && !src.includes("stage.js")) bad(page, "has #story but no stage.js");
		const ph = markup.match(/\{[A-ZÀ-Ú][a-zà-ú][^}\n]{0,60}\}/);
		if (ph) bad(page, `placeholder left: ${ph[0]}`);
		const emo = src.match(/\p{Extended_Pictographic}/u);
		if (emo && !/[⬡©®™↔↩↪]/u.test(emo[0])) bad(page, `emoji ${emo[0]} (use a Phosphor icon)`);
		if (/style="[^"]*#[0-9a-fA-F]{3,6}/.test(markup)) bad(page, "inline hex color (use a token: --violet, --teal, --amber, --rose, --ink…)");
		if (dir === "lessons") {
			if (!nav.includes(`"${html}"`)) bad(page, "not in assets/nav.js pages[]");
			if (!readme.includes(`/topics/${topic}/lessons/${html}`)) bad(page, "not in the README lesson table");
			if (!src.includes('class="lesson-foot"')) bad(page, "no footer.lesson-foot (next-card chain)");
		}

		// DOM
		if (!hasChrome) continue;
		const root = distDir.startsWith("/") ? distDir : `${process.cwd()}/${distDir}`;
		const url = `file://${root}/topics/${topic}/${dir}/${html}`;
		let dom = "";
		try {
			dom = execFileSync(chrome, ["--headless=new", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--virtual-time-budget=6000", "--dump-dom", url], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64e6 });
		} catch {
			bad(page, `could not render ${url} (built?)`);
			continue;
		}
		dom = dom.replace(/<!--[\s\S]*?-->/g, ""); // comments may mention <details> etc.
		const want = (cond, sel, msg) => cond && !dom.includes(sel) && bad(page, msg);
		want(true, 'class="cn"', "sidebar did not render (nav.js)");
		want(true, "data-theme=", "theme not applied (head script)");
		want(dir === "lessons", 'class="hero-meta"', "hero meta chips missing (course.js did not run?)");
		want(src.includes('class="ex classify"'), 'class="deck"', "quiz markup not turned into a deck");
		want(src.includes('class="keyphrase"'), 'class="phrase-drill"', "key phrases present but no phrase drill");
		want(src.includes('id="story"'), 'class="stg-main"', "3D story did not mount (Stage.mount data?)");
		want(src.includes('id="gl-root"'), 'class="gl-card"', "glossary page rendered no cards");
		if (dom.includes("<details")) bad(page, "<details> left unconverted (course.js flips)");
		if (shotsDir) shots(url, `${shotsDir}/${topic}-${dir}-${html.replace(".html", "")}`);
	}
}

// dark = forced OS dark; light = a wrapper page that stores hub-theme=light before loading
function shots(url, base) {
	fs.mkdirSync(shotsDir, { recursive: true });
	const flags = ["--headless=new", "--hide-scrollbars", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--window-size=1500,1400", "--virtual-time-budget=8000"];
	const run = (extra, target, out) => {
		try {
			execFileSync(chrome, [...flags, ...extra, `--screenshot=${out}`, target], { stdio: "ignore" });
			console.log(`shot ${out}`);
		} catch {
			console.log(`shot failed ${out}`);
		}
	};
	run(["--force-dark-mode"], url, `${base}-dark.png`);
	const wrap = `${shotsDir}/.light.html`;
	fs.writeFileSync(wrap, `<!doctype html><style>body{margin:0}iframe{border:0}</style><script>localStorage.setItem("hub-theme","light")</script><iframe src="${url}" width="1500" height="1400"></iframe>`);
	run(["--allow-file-access-from-files", `--user-data-dir=${shotsDir}/.chrome`], `file://${fs.realpathSync(wrap)}`, `${base}-light.png`);
}

if (!hasChrome) console.warn(`(DOM checks skipped: no Chrome at ${chrome})`);
if (problems.length) {
	console.log(problems.join("\n"));
	process.exit(1);
}
console.log(`PASS ${topic}`);
