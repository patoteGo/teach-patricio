# Resources — AI code review & LLM-as-judge

Researched 2026-11-28. Vendor numbers are vendor numbers; treat them as claims.

## Knowledge — PR review tools & trends

- [Claude Code — Code Review](https://code.claude.com/docs/en/code-review.md) — multi-agent review, verification step filters false positives, tuned via `REVIEW.md`/`CLAUDE.md`. Also documents local `/code-review`, Ultrareview, GitHub Action.
- [Claude Approvals](https://code.claude.com/docs/en/approvals.md) + [custom classifiers](https://code.claude.com/docs/en/approvals-classifiers.md) — **best primary source for the "risk classifier / auto-approve" trend.** `.claude/approvals.yml`, `mode: observe`, `seats`, ordinal risk outputs, prompt-injection warning.
- [Cursor — Building Bugbot](https://cursor.com/blog/building-bugbot) — **best single read for lesson 1**: multi-pass voting, validator model, "resolution rate" as the quality metric (52% → 70%+).
- [Anthropic — How Anthropic secures its AI-native SDLC](https://claude.com/blog/how-anthropic-secures-its-ai-native-software-development-lifecycle) — reviewers must prove findings; shadow mode for new reviewers.
- [Vercel — 58% of PRs merge without human review](https://vercel.com/blog/58-percent-of-prs-in-our-largest-monorepo-merge-without-human-review) — tune for false HIGH over false LOW; hard rules outside the LLM. *(Direct fetch 404'd; figures from search snippets — unverified.)*
- [GitHub — ReviewBench](https://github.blog/ai-and-ml/github-copilot/reviewbench-an-open-benchmark-for-ai-code-review/) and [DeepSource on benchmarks](https://deepsource.com/blog/ai-code-review-benchmarks) — why no cross-vendor benchmark is trustworthy yet.
- [Qodo — real-world code review benchmark](https://qodo.ai/blog/how-we-built-a-real-world-benchmark-for-ai-code-review) — seeded-bug method: inject bugs into merged PRs, judge "Hit" by issue + file/line.

## Knowledge — Jev (the "classifier" from YouTube)

- [TypeSafe — Introducing System One models and Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) — **primary source.** Non-generative decision model: typed questions in, calibrated probabilities out; 70–500 ms.
- [InfoQ — Jev released](https://infoq.com/news/2026/10/typesafe-ai-jev-released)
- [Tessl — Jev for verifiers](https://tessl.io/blog/jev-is-136x-faster-and-27x-cheaper-than-gpt-luna-6-for-tessl-verifiers-try-it-yourself) — 13.6× faster, 2.7× cheaper, 85.9% agreement with an LLM judge, more lenient (vendor-partner numbers).
- [arXiv 2610.17820](https://arxiv.org/abs/2610.17820) — independent: fastest judge, but 27% false flags on benign inputs.

## Knowledge — LLM-as-judge evals

- [Hamel Husain — Using LLM-as-a-Judge](https://hamel.dev/blog/posts/llm-judge/) — **best primary source for evals.** Domain expert labels pass/fail + critique; critiques become few-shot; report TPR/TNR.
- [Eugene Yan — Evaluating LLM-evaluators](https://eugeneyan.com/writing/llm-evaluators/) — binary outputs, Cohen's kappa, position/verbosity/self-preference bias.
- [Anthropic — Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) — 20–50 tasks from real failures; isolated judge per dimension; "Unknown" escape hatch.
- [Anthropic docs — Develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)

## Wisdom — communities

- [Hamel & Shreya's AI Evals course community / hamel.dev](https://hamel.dev) — practitioner-heavy eval discussion. *(Course is paid; blog is free.)*
- r/ExperiencedDevs — threads on AI review noise in real teams. *(Unverified as a recommendation; check quality before engaging.)*

## How this course teaches (learning science behind the lesson UI)

Researched 2026-11-28; drives `assets/course.js`, `stage.js`, `nav.js`.

- [Karpicke & Roediger 2008](https://pubmed.ncbi.nlm.nih.gov/18276894/) · [Dunlosky et al. 2013](https://journals.sagepub.com/doi/10.1177/1529100612453266) — practice testing + spacing are the only "high utility" techniques → every lesson has a card deck and a phrase drill.
- [Kornell & Bjork 2008](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Kornell_Bjork_2008_Memory.pdf) — dropping an item after one success hurts → missed cards re-queue; "retry missed" at the end.
- [Butler & Roediger 2008](https://pubmed.ncbi.nlm.nih.gov/18491500/) — MC without feedback teaches lures → every card explains the answer, right or wrong.
- [Cepeda et al. 2008](https://escholarship.org/uc/item/0kp5q19x) — optimal gap grows with retention target → Leitner gaps 1/3/7/21/45 days.
- [Bertsch et al. 2007](https://mcdaniel97.github.io/Publications/Bertsch%20et%20al.%202007.pdf) — generation effect → key phrases drilled as cloze cards; flip cards ask you to write before flipping.
- [Richland, Kornell & Kao 2009](https://learninglab.uchicago.edu/Pre-Testing_files/RichlandKornellKao.pdf) — failed pretests still help → "predict before you start" card atop each lesson.
- [Chi & Wylie 2014 (ICAP)](https://csi.asu.edu/wp-content/uploads/2018/01/ChiWylie2014ICAP.pdf) — constructive > active > passive → write/predict/spot-the-bug over click-next.
- [Sailer & Homner 2020](https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109056) · [Deci et al. 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/) — gamification helps on average, expected rewards can undermine motivation → no streaks/points; confetti only when a deck/drill is finished.
- [Höffler & Leutner 2007](https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis) · [Tversky et al. 2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf) — animation helps modestly, mostly when it shows change and is learner-paced → step-through 3D, no autoplay, no decorative spin.
- [WCAG 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation) — prose ≤ 80 characters → full-width page, prose capped at 72ch.
