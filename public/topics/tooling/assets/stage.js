/* =========================================================================
   Stage (design-system component)
   A step-through isometric 3D story: nodes on a floor, glowing packets that
   flow along arcs between them, metric chips, a narration panel, a step
   timeline, Back/Next/Replay/Pause and keyboard (← → R Space).

   Stage.mount(el, story)
   story = {
     chips: [{ id, label }],                       // metric chips on top
     nodes: { id: { kind, at: [x, z], color, label, y? , values? } },
       kind: person | laptop | server | gate | eye | stack | vault | bug | platform | doc | bars
     steps: [{
       name, title, body, key,                     // {pt, en} or string; body supports **bold** and `code`
       lit: [nodeIds],                             // others dim; [] = all lit
       flows: [{ path: [id, id, ...], color }],    // packets loop along the path
       chips: { id: value },                       // chip values (persist until changed)
       bars: { id: [numbers] },                    // heights for kind "bars"
     }],
   }
   Deep link: #step-3 opens on step 3.
   Three.js r160 UMD from jsDelivr (classic script: works from file://).
   If WebGL/CDN fails, the stepper still works without the canvas.
   ========================================================================= */
(() => {
	const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
	let loading;
	const loadThree = () =>
		(loading ||= new Promise((res, rej) => {
			if (window.THREE) return res(window.THREE);
			const s = document.createElement("script");
			s.src = THREE_URL;
			s.onload = () => res(window.THREE);
			s.onerror = rej;
			document.head.append(s);
		}));
	const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
	// "violet" = the primary; 3D surfaces use the bright fill shade in both themes
	const token = (name) => getComputedStyle(document.body).getPropertyValue("--" + (name === "violet" ? "primary-fill" : name)).trim() || "#888";
	const en = () => window.PiI18n?.lang === "en";
	const pick = (v) => (v == null ? "" : typeof v === "string" ? v : en() ? v.en : v.pt);

	const el = (tag, cls, text) => {
		const n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text != null) n.textContent = text;
		return n;
	};
	// rich text: **bold** and `code`, nothing else (no innerHTML)
	const rich = (str) => {
		const f = document.createDocumentFragment();
		String(str)
			.split(/(\*\*[^*]+\*\*|`[^`]+`)/)
			.forEach((part) => {
				if (part.startsWith("**")) f.append(el("strong", null, part.slice(2, -2)));
				else if (part.startsWith("`")) f.append(el("code", null, part.slice(1, -1)));
				else if (part) f.append(document.createTextNode(part));
			});
		return f;
	};
	const bi = (v, tag = "span", fmt = false) => {
		const f = document.createDocumentFragment();
		if (typeof v === "string") {
			f.append(fmt ? rich(v) : document.createTextNode(v));
			return f;
		}
		for (const k of ["pt", "en"]) {
			const s = el(tag);
			s.dataset.lang = k;
			s.append(fmt ? rich(v[k]) : document.createTextNode(v[k]));
			f.append(s);
		}
		return f;
	};

	function mount(root, story) {
		root.classList.add("stg");
		root.tabIndex = -1;
		const steps = story.steps;
		let i = 0;
		let paused = false;
		const chipVals = {};

		/* ---------- DOM ---------- */
		const top = el("div", "stg-top");
		const chipEls = {};
		(story.chips || []).forEach((c) => {
			const chip = el("div", "stg-chip");
			const lbl = el("span", "stg-chip-lbl");
			lbl.append(bi(c.label));
			const val = el("strong", "stg-chip-val", "—");
			chip.append(lbl, val);
			top.append(chip);
			chipEls[c.id] = { chip, val };
		});
		const ctrls = el("div", "stg-ctrls");
		const replayBtn = el("button", "stg-btn");
		replayBtn.type = "button";
		replayBtn.append(bi({ pt: "↺ Recomeçar", en: "↺ Replay" }));
		const pauseBtn = el("button", "stg-btn");
		pauseBtn.type = "button";
		ctrls.append(replayBtn, pauseBtn);
		top.append(ctrls);

		const main = el("div", "stg-main");
		const view = el("div", "stg-view");
		const labels = el("div", "stg-labels");
		const hint = el("div", "stg-hint");
		hint.append(bi({ pt: "arraste para girar", en: "drag to rotate" }));
		view.append(labels, hint);

		const panel = el("div", "stg-panel");
		const stepNo = el("div", "stg-stepno");
		const prog = el("div", "stg-prog");
		const progFill = el("div", "stg-prog-fill");
		prog.append(progFill);
		const body = el("div", "stg-body");
		const nav = el("div", "stg-nav");
		const back = el("button", "stg-btn");
		back.type = "button";
		back.append(bi({ pt: "← Voltar", en: "← Back" }));
		const next = el("button", "stg-btn stg-next");
		next.type = "button";
		const keys = el("div", "stg-keys");
		keys.append(bi({ pt: "← → passo · R recomeçar · Espaço pausa", en: "← → step · R replay · Space pause" }));
		nav.append(back, next);
		panel.append(stepNo, prog, body, nav, keys);
		main.append(view, panel);

		const timeline = el("ol", "stg-timeline");
		const dots = steps.map((s, k) => {
			const li = el("li");
			const b = el("button", "stg-dot");
			b.type = "button";
			b.append(el("span", "stg-dot-n", String(k + 1)), el("span", "stg-dot-name"));
			b.querySelector(".stg-dot-name").append(bi(s.name));
			b.addEventListener("click", () => go(k));
			li.append(b);
			timeline.append(li);
			return b;
		});
		root.append(top, main, timeline);

		/* ---------- 3D ---------- */
		let scene3d = null; // set once three loads
		loadThree()
			.then((THREE) => {
				scene3d = build3D(THREE, view, labels, story);
				apply3D();
				// light/dark switch: rebuild with the new palette
				addEventListener("themechange", () => {
					scene3d.destroy();
					scene3d = build3D(THREE, view, labels, story);
					apply3D();
				});
			})
			.catch(() => view.classList.add("stg-no3d"));

		function apply3D() {
			if (!scene3d) return;
			const s = steps[i];
			scene3d.setStep(s, paused);
		}

		/* ---------- stepping ---------- */
		function render() {
			const s = steps[i];
			stepNo.replaceChildren(
				document.createTextNode(`${en() ? "STEP" : "PASSO"} ${i + 1} / ${steps.length}`),
			);
			progFill.style.width = ((i + 1) / steps.length) * 100 + "%";
			body.replaceChildren();
			const h = el("h3", "stg-title");
			h.append(bi(s.title));
			const p = el("p", "stg-text");
			p.append(bi(s.body, "span", true));
			body.append(h, p);
			if (s.key) {
				const k = el("div", "stg-key");
				const kl = el("span", "stg-key-lbl");
				kl.append(bi({ pt: "Ideia-chave", en: "Key idea" }));
				const kt = el("div");
				kt.append(bi(s.key, "span", true));
				k.append(kl, kt);
				body.append(k);
			}
			body.classList.remove("stg-enter");
			void body.offsetWidth;
			body.classList.add("stg-enter");

			back.disabled = i === 0;
			next.replaceChildren();
			if (i < steps.length - 1) {
				next.append(bi({ pt: "Próximo: ", en: "Next: " }));
				next.append(bi(steps[i + 1].name));
				next.append(document.createTextNode(" →"));
			} else next.append(bi({ pt: "↺ Do início", en: "↺ From the start" }));

			dots.forEach((d, k) => {
				d.classList.toggle("done", k < i);
				d.classList.toggle("on", k === i);
				d.setAttribute("aria-current", k === i ? "step" : "false");
			});

			// chips persist step to step until a later step changes them
			Object.keys(chipVals).forEach((k) => delete chipVals[k]);
			for (let k = 0; k <= i; k++) Object.assign(chipVals, steps[k].chips || {});
			for (const id in chipEls) {
				const v = chipVals[id] == null ? "—" : String(chipVals[id]);
				const { chip, val } = chipEls[id];
				if (val.textContent !== v) {
					val.textContent = v;
					chip.classList.remove("bump");
					void chip.offsetWidth;
					chip.classList.add("bump");
				}
				chip.classList.toggle("live", chipVals[id] != null);
			}
			pauseBtn.replaceChildren(bi(paused ? { pt: "▶ Continuar", en: "▶ Play" } : { pt: "❚❚ Pausar", en: "❚❚ Pause" }));
			apply3D();
		}
		function go(k) {
			i = Math.max(0, Math.min(steps.length - 1, k));
			render();
		}
		back.addEventListener("click", () => go(i - 1));
		next.addEventListener("click", () => go(i < steps.length - 1 ? i + 1 : 0));
		replayBtn.addEventListener("click", () => go(0));
		pauseBtn.addEventListener("click", () => {
			paused = !paused;
			render();
		});

		let inView = false;
		new IntersectionObserver(([e]) => {
			inView = e.intersectionRatio > 0.35;
			scene3d?.setVisible(e.isIntersecting);
		}, { threshold: [0, 0.35, 0.6] }).observe(root);
		document.addEventListener("keydown", (e) => {
			if (!inView || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
			if (e.key === "ArrowRight") go(i + 1);
			else if (e.key === "ArrowLeft") go(i - 1);
			else if (e.key === "r" || e.key === "R") go(0);
			else if (e.key === " ") {
				paused = !paused;
				render();
			} else return;
			e.preventDefault();
		});
		window.PiI18n?.on(() => {
			render();
			scene3d?.relabel();
		});
		const m = location.hash.match(/step-(\d+)/);
		if (m) i = Math.max(0, Math.min(steps.length - 1, +m[1] - 1));
		render();
	}

	/* =====================================================================
	   3D scene
	   ===================================================================== */
	function build3D(THREE, view, labelLayer, story) {
		const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		view.prepend(renderer.domElement);
		const off = new AbortController(); // drops every listener on destroy
		const opt = { signal: off.signal };
		let dead = false;

		const scene = new THREE.Scene();
		const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
		const C = (name) => new THREE.Color(token(name));
		const ink = C("ink");
		const paper = C("paper-2");
		const base = paper.clone().lerp(ink, 0.08);

		scene.add(new THREE.HemisphereLight(0xffffff, base, 1.25));
		const sun = new THREE.DirectionalLight(0xffffff, 1.1);
		sun.position.set(6, 12, 4);
		scene.add(sun);

		// floor grid that fades out
		const grid = new THREE.GridHelper(40, 40, ink, ink);
		grid.material.transparent = true;
		grid.material.opacity = 0.07;
		grid.position.y = -0.01;
		scene.add(grid);

		// soft glow texture for packets
		const glowTex = (() => {
			const c = document.createElement("canvas");
			c.width = c.height = 64;
			const g = c.getContext("2d");
			const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
			r.addColorStop(0, "rgba(255,255,255,1)");
			r.addColorStop(0.35, "rgba(255,255,255,.45)");
			r.addColorStop(1, "rgba(255,255,255,0)");
			g.fillStyle = r;
			g.fillRect(0, 0, 64, 64);
			return new THREE.CanvasTexture(c);
		})();

		/* ---------- node builders ---------- */
		const nodes = {};
		const outline = (mesh, color = ink, opacity = 0.55) => {
			const l = new THREE.LineSegments(
				new THREE.EdgesGeometry(mesh.geometry, 20),
				new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
			);
			mesh.add(l);
			return mesh;
		};
		function part(geo, color, opts = {}) {
			const m = new THREE.MeshLambertMaterial({ color, transparent: true, emissive: opts.emissive || 0x000000, flatShading: true });
			return outline(new THREE.Mesh(geo, m), opts.edge, opts.edgeOpacity);
		}

		function makeNode(id, def) {
			const g = new THREE.Group();
			const accent = C(def.color || "violet");
			const glowable = []; // materials that glow when lit
			const add = (mesh, at = [0, 0, 0], glow = false) => {
				mesh.position.set(...at);
				g.add(mesh);
				if (glow) glowable.push(mesh.material);
				return mesh;
			};
			// platform
			const plat = new THREE.BoxGeometry(2.3, 0.32, 2.3);
			add(part(plat, base), [0, 0.16, 0]);
			add(part(new THREE.BoxGeometry(2.3, 0.05, 2.3), accent, { edgeOpacity: 0 }), [0, 0.345, 0], true).material.opacity = 0.9;

			const y0 = 0.37;
			const k = def.kind;
			if (k === "person") {
				add(part(new THREE.CylinderGeometry(0.32, 0.42, 0.9, 16), paper), [0, y0 + 0.45, 0]);
				add(part(new THREE.SphereGeometry(0.3, 18, 12), paper), [0, y0 + 1.22, 0]);
				add(part(new THREE.TorusGeometry(0.42, 0.05, 8, 32), accent, { edgeOpacity: 0 }), [0, y0 + 0.92, 0], true).rotation.x = Math.PI / 2;
			} else if (k === "laptop") {
				add(part(new THREE.BoxGeometry(1.5, 0.08, 1.0), paper), [0, y0 + 0.04, 0.15]);
				const scr = add(part(new THREE.BoxGeometry(1.5, 0.95, 0.06), paper), [0, y0 + 0.5, -0.38]);
				scr.rotation.x = -0.25;
				const glass = add(part(new THREE.PlaneGeometry(1.3, 0.75), accent, { edgeOpacity: 0 }), [0, 0, 0.035], true);
				scr.add(glass);
				glass.position.set(0, 0, 0.035);
			} else if (k === "server") {
				for (let n = 0; n < 3; n++) {
					add(part(new THREE.BoxGeometry(1.4, 0.36, 1.1), paper), [0, y0 + 0.2 + n * 0.42, 0]);
					add(part(new THREE.BoxGeometry(0.5, 0.06, 0.02), accent, { edgeOpacity: 0 }), [-0.3, y0 + 0.2 + n * 0.42, 0.56], true);
				}
			} else if (k === "gate") {
				add(part(new THREE.BoxGeometry(0.28, 1.7, 0.28), paper), [-0.75, y0 + 0.85, 0]);
				add(part(new THREE.BoxGeometry(0.28, 1.7, 0.28), paper), [0.75, y0 + 0.85, 0]);
				add(part(new THREE.BoxGeometry(1.9, 0.28, 0.4), accent), [0, y0 + 1.75, 0], true);
				const field = add(part(new THREE.PlaneGeometry(1.22, 1.5), accent, { edgeOpacity: 0 }), [0, y0 + 0.8, 0], true);
				field.material.opacity = 0.28;
				field.material.side = THREE.DoubleSide;
				field.material.depthWrite = false;
				field.rotation.y = Math.PI / 4;
			} else if (k === "eye") {
				const eye = add(part(new THREE.IcosahedronGeometry(0.62, 0), accent), [0, y0 + 1.45, 0], true);
				eye.userData.spin = true;
				add(part(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), paper), [0, y0 + 0.45, 0]);
			} else if (k === "stack") {
				for (let n = 0; n < 5; n++) {
					const c = add(part(new THREE.BoxGeometry(1.35, 0.09, 0.95), n === 4 ? accent : paper), [0, y0 + 0.06 + n * 0.13, 0], n === 4);
					c.rotation.y = (n - 2) * 0.08;
				}
			} else if (k === "vault") {
				add(part(new THREE.BoxGeometry(1.3, 1.1, 1.1), paper), [0, y0 + 0.55, 0]);
				const door = add(part(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), accent), [0, y0 + 0.55, 0.57], true);
				door.rotation.x = Math.PI / 2;
			} else if (k === "bug") {
				const b = add(part(new THREE.OctahedronGeometry(0.6, 0), accent), [0, y0 + 0.8, 0], true);
				b.userData.spin = true;
			} else if (k === "doc") {
				const d = add(part(new THREE.BoxGeometry(1.0, 1.3, 0.08), paper), [0, y0 + 0.7, 0]);
				for (let n = 0; n < 4; n++) {
					const line = part(new THREE.BoxGeometry(n === 3 ? 0.45 : 0.7, 0.06, 0.02), accent, { edgeOpacity: 0 });
					line.position.set(n === 3 ? -0.12 : 0, 0.35 - n * 0.22, 0.05);
					d.add(line);
					glowable.push(line.material);
				}
			} else if (k === "platform") {
				add(part(new THREE.BoxGeometry(1.4, 0.12, 1.4), accent), [0, y0 + 0.06, 0], true);
				add(part(new THREE.BoxGeometry(0.9, 0.12, 0.9), paper), [0, y0 + 0.18, 0]);
			} else if (k === "bars") {
				const colors = (def.barColors || ["teal", "rose", "rose", "teal"]).map(C);
				const n = colors.length;
				const cols = n === 4 ? 2 : n;
				g.userData.bars = colors.map((col, b) => {
					const geo = new THREE.BoxGeometry(0.62, 1, 0.62);
					geo.translate(0, 0.5, 0);
					const bar = add(part(geo, col), [
						n === 4 ? (b % 2 ? 0.4 : -0.4) : (b - (n - 1) / 2) * 0.75,
						y0,
						n === 4 ? (b < 2 ? -0.4 : 0.4) : 0,
					], true);
					bar.scale.y = 0.02;
					bar.userData.target = 0.02;
					return bar;
				});
				void cols;
			}

			g.position.set(def.at[0], def.y || 0, def.at[1]);
			scene.add(g);

			const pill = el("div", "stg-pill");
			const dot = el("i");
			dot.style.background = token(def.color || "violet");
			const txt = el("span");
			pill.append(dot, txt);
			labelLayer.append(pill);

			const mats = [];
			g.traverse((o) => o.material && mats.push(o.material));
			mats.forEach((m) => (m.userData.base = m.opacity));
			nodes[id] = { g, def, pill, txt, mats, glowable, accent, dim: 1, dimTarget: 1, glow: 0, glowTarget: 0, bounce: 0, topY: k === "eye" ? 2.6 : k === "gate" ? 2.6 : 2.0 };
		}
		Object.entries(story.nodes).forEach(([id, def]) => makeNode(id, def));
		const relabel = () => Object.values(nodes).forEach((n) => (n.txt.textContent = pick(n.def.label)));
		relabel();

		/* ---------- flows ---------- */
		let flows = [];
		const flowGroup = new THREE.Group();
		scene.add(flowGroup);
		function arc(a, b) {
			const A = new THREE.Vector3(a.x, 0.75, a.z);
			const B = new THREE.Vector3(b.x, 0.75, b.z);
			const mid = A.clone().add(B).multiplyScalar(0.5);
			mid.y = 1.6 + A.distanceTo(B) * 0.18;
			return new THREE.QuadraticBezierCurve3(A, mid, B);
		}
		function setFlows(defs) {
			flowGroup.clear();
			flows = (defs || []).map((f, fi) => {
				const color = C(f.color || "violet");
				const curves = [];
				for (let s = 0; s < f.path.length - 1; s++) {
					const a = nodes[f.path[s]].g.position;
					const b = nodes[f.path[s + 1]].g.position;
					curves.push(arc(a, b));
				}
				curves.forEach((cv) => {
					const geo = new THREE.BufferGeometry().setFromPoints(cv.getPoints(48));
					const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.75 }));
					line.computeLineDistances();
					flowGroup.add(line);
				});
				const packets = [0, 1, 2].map((p) => {
					const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshBasicMaterial({ color }));
					const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
					halo.scale.set(0.9, 0.9, 1);
					core.add(halo);
					flowGroup.add(core);
					return { core, offset: p / 3 + fi * 0.13 };
				});
				return { f, curves, packets, last: [-1, -1, -1] };
			});
		}

		/* ---------- step ---------- */
		let paused = false;
		function setStep(s, isPaused) {
			paused = isPaused;
			const lit = s.lit || [];
			Object.entries(nodes).forEach(([id, n]) => {
				const on = !lit.length || lit.includes(id);
				n.dimTarget = on ? 1 : 0.22;
				n.glowTarget = lit.includes(id) ? 1 : 0;
				if (lit.includes(id)) n.bounce = 1;
			});
			Object.entries(s.bars || {}).forEach(([id, vals]) => {
				const bars = nodes[id]?.g.userData.bars || [];
				bars.forEach((b, k) => (b.userData.target = Math.max(0.02, (vals[k] || 0) * 0.32)));
			});
			setFlows(s.flows);
			if (reduce) tick(performance.now(), true);
		}

		/* ---------- camera: isometric, drag to orbit ---------- */
		const box = new THREE.Box3();
		Object.values(nodes).forEach((n) => box.expandByPoint(n.g.position));
		const center = box.getCenter(new THREE.Vector3());
		let az = Math.PI / 4;
		let azTarget = az;
		let drag = null;
		let aspect = 1;
		const p = new THREE.Vector3();
		// auto-frame: fit the ortho box to every node's projected footprint + label
		const placeCam = () => {
			const R = 30;
			camera.position.set(center.x + R * Math.cos(az), 22, center.z + R * Math.sin(az));
			camera.lookAt(center.x, 0.6, center.z);
			camera.updateMatrixWorld();
			let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
			Object.values(nodes).forEach((n) => {
				for (const dx of [-1.25, 1.25])
					for (const dz of [-1.25, 1.25])
						for (const dy of [0, n.topY + 0.6]) {
							p.set(n.g.position.x + dx, dy, n.g.position.z + dz).applyMatrix4(camera.matrixWorldInverse);
							x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
							y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
						}
			});
			let W = (x1 - x0) * 1.08;
			let H = (y1 - y0) * 1.1;
			if (W / H > aspect) H = W / aspect;
			else W = H * aspect;
			const cx = (x0 + x1) / 2;
			const cy = (y0 + y1) / 2;
			camera.left = cx - W / 2;
			camera.right = cx + W / 2;
			camera.top = cy + H / 2;
			camera.bottom = cy - H / 2;
			camera.updateProjectionMatrix();
		};
		const resize = () => {
			const w = view.clientWidth;
			const h = view.clientHeight;
			renderer.setSize(w, h, false);
			aspect = w / h;
			placeCam();
		};
		const ro = new ResizeObserver(resize);
		ro.observe(view);
		resize();
		view.addEventListener("pointerdown", (e) => {
			drag = { x: e.clientX, az: azTarget };
			view.setPointerCapture(e.pointerId);
		}, opt);
		view.addEventListener("pointermove", (e) => {
			if (drag) azTarget = drag.az - (e.clientX - drag.x) * 0.008;
		}, opt);
		const endDrag = () => (drag = null);
		view.addEventListener("pointerup", endDrag, opt);
		view.addEventListener("pointercancel", endDrag, opt);
		view.addEventListener("dblclick", () => (azTarget = Math.PI / 4), opt);

		/* ---------- loop ---------- */
		let visible = true;
		let last = performance.now();
		const v = new THREE.Vector3();
		function tick(now, once = false) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const t = now / 1000;
			const ease = once ? 1 : 1 - Math.pow(0.0015, dt);
			az += (azTarget - az) * ease;
			placeCam();

			Object.values(nodes).forEach((n) => {
				n.dim += (n.dimTarget - n.dim) * ease;
				n.glow += (n.glowTarget - n.glow) * ease;
				n.mats.forEach((m) => (m.opacity = m.userData.base * n.dim));
				n.glowable.forEach((m) => {
					m.emissive.copy(n.accent).multiplyScalar(n.glow * (0.35 + 0.15 * Math.sin(t * 3)));
				});
				n.bounce = Math.max(0, n.bounce - dt * 1.6);
				const sc = 1 + (reduce ? 0 : Math.sin(n.bounce * Math.PI * 3) * n.bounce * 0.08);
				n.g.scale.setScalar(sc);
				n.g.traverse((o) => {
					if (o.userData.spin && !reduce) {
						o.position.y = 0.37 + (n.def.kind === "eye" ? 1.45 : 0.8) + Math.sin(t * 1.6) * 0.08;
					}
				});
				(n.g.userData.bars || []).forEach((b) => (b.scale.y += (b.userData.target - b.scale.y) * ease * 0.8));
				// label projection
				v.set(n.g.position.x, n.topY, n.g.position.z).project(camera);
				const w = view.clientWidth;
				const h = view.clientHeight;
				n.pill.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
				n.pill.style.opacity = String(0.35 + 0.65 * n.dim);
				n.pill.classList.toggle("lit", n.glowTarget > 0);
			});

			flows.forEach((fl) => {
				const segs = fl.curves.length;
				fl.packets.forEach((p, k) => {
					const speed = 0.42 / Math.max(1, segs * 0.75);
					const u = ((paused || reduce ? 0.5 : t * speed) + p.offset) % 1;
					const pos = u * segs;
					const s = Math.min(segs - 1, Math.floor(pos));
					fl.curves[s].getPoint(pos - s, p.core.position);
					// arrival pulse on the destination node
					if (fl.last[k] !== s && fl.last[k] !== -1 && !paused) {
						const arrived = nodes[fl.f.path[fl.last[k] + 1]];
						if (arrived) arrived.bounce = Math.max(arrived.bounce, 0.45);
					}
					fl.last[k] = s;
					p.core.scale.setScalar(0.85 + Math.sin((pos - s) * Math.PI) * 0.35);
				});
			});

			renderer.render(scene, camera);
		}
		function loop(now) {
			if (dead) return;
			requestAnimationFrame(loop);
			if (!visible) return;
			tick(now);
		}
		requestAnimationFrame(loop);

		return {
			setStep,
			relabel,
			setVisible: (on) => {
				visible = on;
				last = performance.now();
			},
			destroy: () => {
				dead = true;
				off.abort();
				ro.disconnect();
				renderer.dispose();
				renderer.domElement.remove();
				Object.values(nodes).forEach((n) => n.pill.remove());
			},
		};
	}

	window.Stage = { mount };
})();
