---
name: course-design
description: Design system for every page in this learning hub. Use when creating or redesigning a lesson, reference page, or topic, migrating an older topic to the new look, or adding a quiz, 3D story, key phrase, or glossary term.
---

# Course design system

Every page is an app-like **lesson**: full-width layout, collapsible icon sidebar, compact hero, step-through 3D **story**, card-**deck** quiz, **key phrases** with a spaced drill, light/dark theme. The engines live in each topic's `assets/`; the markup contract is the scaffold.

- **Scaffold** (markup source of truth): `src/pages/topics/_template/lessons/0001-start-here.astro`
- **Canonical assets**: `public/topics/_template/assets/`
- **Reference implementation**: `topics/ai-code-review` (lessons, glossary, `evalkit.js` widgets)
- **Check**: `node .claude/skills/course-design/verify.mjs <topic> [--shots <dir>] [--dist <dir>]` (`--dist` builds into its own folder when several agents build at once)

## Steps

### New topic

1. Copy `public/topics/_template/` → `public/topics/<topic>/` and `src/pages/topics/_template/` → `src/pages/topics/<topic>/`.
2. In `assets/nav.js` set `COURSE_TITLE`, `COURSE_ICON`, `pages[]`. Start `assets/glossary-data.js`. Fill the glossary page placeholders.
3. Register the topic: an entry in the `groups` list of `src/pages/index.astro` (tag, title, blurb; lessons and counts come from `nav.js`), README section.
4. Continue with **New lesson** for each lesson.

### New lesson

1. Copy the scaffold to `src/pages/topics/<topic>/lessons/<NNNN-slug>.astro`. Fill every `{placeholder}`; delete components the lesson has no use for, keeping the **teaching minimum** below.
2. Register it (AGENTS.md checklist: `nav.js` `pages[]`, README table, previous lesson's footer `next-card`).
3. Add the lesson's new terms to `glossary-data.js`.
4. Run `verify.mjs <topic> --shots <scratch dir>` until it prints `PASS`, then open the dark and light screenshots and look at the hero, story and deck.

Done when `verify.mjs` prints `PASS` and you have looked at both themes' screenshots of every page you touched.

### Migrate an older topic

1. Copy the design-system assets from `public/topics/_template/assets/` (`motion`, `stage`, `course`, `nav.js`, `glossary-data.js`) into the topic's `assets/`, replacing its old `nav.js`. Fill `nav.js` config from the old sidebar's page list; move the topic's glossary (if any) into `glossary-data.js` and give it the template glossary page.
2. Per page: replace the frontmatter `assets` list with the scaffold's (keep the topic's extra scripts), keep the content, and rewrite it into the scaffold's components: quizzes → `.ex.classify` deck, recall/answers → `<details>`, the key takeaways → `blockquote.keyphrase`, a `predict` card under the hero, the footer → `footer.lesson-foot` with `next-card`s. Add a 3D story only where the idea has moving parts (flows, pipelines, request paths).
3. Bespoke widgets (simulators, calculators, SVG diagrams) stay; swap their hex colors for tokens.
4. Run `verify.mjs <topic>` to `PASS`, then look at the shots.

## Teaching minimum (every lesson)

Grounded in learning science; sources in `public/topics/ai-code-review/RESOURCES.md` § "How this course teaches".

- **Predict** first: `<details class="predict">` right after the hero (it moves into the hero's right column).
- One **story** when the idea has moving parts: one change per step, learner-paced, ends on the whole picture. Schema in the header of `assets/stage.js`.
- 2–3 **key phrases**: `blockquote.keyphrase`, `<mark>` on the load-bearing word, `data-id="<topic>-l<N>-<slug>"` (unique across the hub). They feed the spaced phrase drill, inserted automatically.
- One **deck** of 3–6 cards: explanation on every card, options of equal length, the correct option's position varied.
- **Retrieval** over rereading: open questions go in `<details>` and become write-then-flip cards.
- Rewards come at the end: confetti fires when a deck or drill is finished; progress shows as bars.
- One bold phrase per paragraph. Prose caps itself at 72ch; stories, decks, tables and simulators take the full width.

## Styling rules

- Colors are **tokens** with light and dark values in `course.css` (names are historical): `--violet` primary yellow for text and strokes, `--primary-fill` + `--on-primary` for filled surfaces, `--teal` secondary blue (+ `--on-secondary`), `--amber` orange for warnings, `--rose` wrong/danger, `--ink`, `--ink-soft`, `--paper`, `--paper-2`, `--line`. A hex in a page breaks one of the two themes.
- Icons are Phosphor: `<i class="ph ph-<name>"></i>` (loaded by the assets list); emojis are out (AGENTS.md).
- Every learner-facing string is a `data-lang="pt"` + `data-lang="en"` pair; text built in JS re-renders on `PiI18n.on`.
- New animation goes in `motion.css` / `stage.js`, behind `prefers-reduced-motion`.

## Changing the design system itself

`public/topics/_template/assets/` is canonical; each topic carries copies so it stays portable. Edit the template file, copy it into every topic that has the layer (`grep -l "course.js" src/pages/topics/*/lessons/*.astro`), and run `verify.mjs` on each of those topics. Topic-specific config stays in `nav.js` (top block) and `glossary-data.js`.
