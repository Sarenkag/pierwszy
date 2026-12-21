# Task kai04 (Grzegorz 21/12/2026, second opinion for an AI awards entry, read-only): Reality Checker writes docs/audyt/konkurs-ai/4-reality-checker.md

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/konkurs-ai/KONTEKST.md`
- `kolejka/konkurs-ai/persony/testing-reality-checker.md`

## Change / create
- `docs/audyt/konkurs-ai/4-reality-checker.md` (NEW)

## What to do
- This is an opinion task for an AI awards entry, not a code audit: write the report in the shape asked below, not as a list of code findings.
- Read `kolejka/konkurs-ai/KONTEKST.md` and your persona file. Think and write as that persona: use its mindset, standards and report style.
- Do NOT run any command, script, test, browser or install, even if the persona file mentions tools or commands (only the 'Done when' command below). Do not use the web.
- Do not invent facts about the app beyond KONTEKST.md and the listed files; mark guesses as guesses. Be concrete and honest; say what is weak.
- Write the report in English, at most about 1500 words, in the exact file named below. Change no other file.
- Deliver: your default verdict is NEEDS WORK unless proven; every claim in KONTEKST.md we cannot prove today; which ideas are fantasy for one person in 3 months; what could embarrass us in front of judges (privacy, client data, hallucination, evidence from one user only); the minimum honest entry we could submit.
- Start the report with the line '# Reality Checker: OEST and the AI awards'.

## Done when
- `docs/audyt/konkurs-ai/4-reality-checker.md` exists.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
