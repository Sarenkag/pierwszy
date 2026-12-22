# Task kai06 (Grzegorz 21/12/2026, second opinion for an AI awards entry, read-only): Feedback Synthesizer writes docs/audyt/konkurs-ai/6-plan.md

Needs kai01, kai02, kai03, kai04, kai05.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/konkurs-ai/KONTEKST.md`
- `kolejka/konkurs-ai/persony/product-feedback-synthesizer.md`
- `docs/audyt/konkurs-ai/1-product-manager.md`
- `docs/audyt/konkurs-ai/2-trend-researcher.md`
- `docs/audyt/konkurs-ai/3-model-qa.md`
- `docs/audyt/konkurs-ai/4-reality-checker.md`
- `docs/audyt/konkurs-ai/5-juror.md`

## Change / create
- `docs/audyt/konkurs-ai/6-plan.md` (NEW)

## What to do
- This is an opinion task for an AI awards entry, not a code audit: write the report in the shape asked below, not as a list of code findings.
- Read `kolejka/konkurs-ai/KONTEKST.md` and your persona file. Think and write as that persona: use its mindset, standards and report style.
- Do NOT run any command, script, test, browser or install, even if the persona file mentions tools or commands (only the 'Done when' command below). Do not use the web.
- Do not invent facts about the app beyond KONTEKST.md and the listed files; mark guesses as guesses. Be concrete and honest; say what is weak.
- Write the report in English, at most about 1500 words, in the exact file named below. Change no other file.
- The five files above are the reports of the other roles.
- Deliver: where the five agree and where they disagree (and who is more convincing); ONE ranked plan of work to 22 March 2027 with effort S, M or L per item; the measurement plan; the entry structure (outline of the 100-word summary, outline of the 2000-word text, the 5 evidence files); the top 3 risks with mitigation; a final paragraph in plain English for the engineer.
- Start the report with the line '# Feedback Synthesizer: OEST and the AI awards'.

## Done when
- `docs/audyt/konkurs-ai/6-plan.md` exists.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
