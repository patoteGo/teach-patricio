# teach-patricio — repo rules

## Design system (every page)

Every lesson, reference page and topic follows the course design system:
`.claude/skills/course-design/SKILL.md` (Claude Code loads it as the `course-design` skill;
other agents read the file). It covers the scaffold, the teaching minimum (predict card,
3D story, card deck, key phrases), color tokens, and the check that proves a page is done:

```bash
node .claude/skills/course-design/verify.mjs <topic> --shots <scratch dir>   # must print PASS
```

## Adding a lesson (any topic)

Lessons are Astro pages. Copy the scaffold from
`src/pages/topics/_template/lessons/0001-start-here.astro` to
`src/pages/topics/<topic>/lessons/<slug>.astro` and fill it in
(`build.format: "file"` keeps URLs as `<slug>.html`). Assets stay in
`public/topics/<topic>/assets/` and are referenced with `../assets/…`.

A new lesson file is not done until it is registered everywhere it is listed:

1. Topic sidebar — append the lesson to `pages[]` in
   `public/topics/<topic>/assets/nav.js` (file, Phosphor icon, pt/en title).
2. README — add the row to the topic's lesson table in `README.md` and bump the
   `N lesson(s)` count.
3. Chain — link the new lesson from the previous lesson's footer `next-card`.

The hub home (`src/pages/index.astro`) reads lessons, icons and counts from each
topic's `nav.js` at build time; a new topic needs one entry in its `groups` list.

`verify.mjs` checks all three for every lesson.

If a lesson arrives as raw HTML (e.g. from an external tool), run
`node tools/migrate-to-astro.mjs` after dropping it in `public/`.

## Styling rules (all topics)

- **Never use emojis** in lesson or reference HTML. Use [Phosphor Icons](https://phosphoricons.com):
  `<i class="ph ph-eye"></i>` (also `ph-eye-slash`, `ph-hexagon`, `ph-chat-circle-dots`,
  `ph-arrow-left`…). Lesson pages load Phosphor through their `assets` list; the
  `Reference` layout loads it itself. Inline SVG for anything custom.
- Colors come from tokens (`--violet` primary, `--teal` secondary, …), never hex: each
  token has light and dark values.
