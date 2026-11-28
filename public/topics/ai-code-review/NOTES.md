# Teaching Notes — AI code review & LLM-as-judge

## Learner profile

- Senior full-stack (React/Node/TS, AWS serverless), AI-first, uses Claude Code daily and builds
  his own skills. Started at ClearOne 24 Aug 2026. Skip LLM basics.
- Heard about "Jev" on YouTube → identified as TypeSafe AI's Jev (Sept 2026), a non-generative
  judge/decision model.

## Stated preferences

- Goal is "stay current" — practical, try-this-week experiments over theory.
- Bilingual PT/EN lessons, no emojis (repo rule), primary sources.

## Interactive lesson contract

- Use `h2.section` per section; one recall phrase in `<strong>` per teaching paragraph.
- Quizzes: `assets/exercises.js` + `exercises.css` (`.ex.classify` blocks).
- Register every new lesson in `assets/nav.js`, README table, hub card count, previous lesson's `concept-nav`.

## Planned arc

1. The map — reviewer / gate / judge; failure modes; where Jev fits. Homework: label one PR's AI comments. (shipped)
2. Build a binary judge for review comments and calibrate it against those labels (TPR/TNR, kappa).
3. Seeded-bug recall: inject bugs into 10 merged PRs, measure what the reviewer catches.
4. (Optional) Risk classifier in shadow mode — Claude Approvals or offline over last 50 PRs.

## Session log

- Session 1 (2026-11-28): topic created, research done, lesson 1 + glossary shipped. Next: user
  reports labels from the homework → lesson 2.
- Session 2 (2026-11-28): user asked for "more graphical and interactive". Shipped lessons 2–4
  (judge calibrator with live confusion matrix, click-the-buggy-line game, risk-gate simulator)
  + shared `assets/evalkit.{js,css}`. User asked about Three.js for real 3D — offered a 3D
  PR-cloud + draggable threshold plane for lesson 4; awaiting answer. Preference: wants visual,
  hands-on widgets over text.
- Session 3 (2026-11-28): user wants "REAL wow", referenced designed-to-scale.vercel.app (step-through
  isometric 3D diagrams). Built `assets/stage.{js,css}` (Three.js r160 UMD, isometric ortho camera,
  auto-framing, packets on arcs, chips, narration, timeline, ← → R Space, `#step-N` deep links) and
  `assets/motion.{js,css}` (scroll reveal, button/answer micro-motion, KPI bumps). Every lesson opens
  with a story; static SVG diagrams removed. Preference: highly visual, animated, app-like lessons.
- Session 4 (2026-11-28): redesign per user ask (full width, collapsible icon sidebar, smaller hero,
  fun card quiz + confetti, key phrases, more interactivity) filtered through learning-science
  research (see RESOURCES "How this course teaches"). Shipped `course.{js,css}`, `glossary-data.js`,
  new `nav.js`; removed `exercises.*`. Deviations from the ask, on evidence: no streaks/points,
  confetti only at deck/drill completion. Key phrases: `<blockquote class="keyphrase" data-id>` with
  `<mark>` cloze words; predict cards: `<details class="predict">`. Next idea: roll the course layer
  out to other topics if the user wants it hub-wide.
- Session 5 (2026-11-28): light/dark mode (sun/moon in sidebar footer, `acr-theme`, follows the OS
  until chosen; head script prevents flash; 3D stages rebuild on `themechange`). Predict card moved
  into the hero's right column. Removed active-link left bar in sidebar.
- Session 6 (2026-11-28): palette — primary yellow (token `--violet` kept: dark #facc15, light text
  #a16207, fills `--primary-fill` #facc15 + `--on-primary`), secondary blue (token `--teal`: dark
  #60a5fa, light #2563eb, `--on-secondary`), amber → orange to stay distinct. Highlights = yellow marker.
