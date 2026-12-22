# Task kai05 (Grzegorz 21/12/2026, second opinion for an AI awards entry, read-only): AI Awards Juror writes docs/audyt/konkurs-ai/5-juror.md

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/konkurs-ai/KONTEKST.md`
- `kolejka/konkurs-ai/persony/juror-ai-awards.md`

## Change / create
- `docs/audyt/konkurs-ai/5-juror.md` (NEW)

## What to do
- This is an opinion task for an AI awards entry, not a code audit: write the report in the shape asked below, not as a list of code findings.
- Read `kolejka/konkurs-ai/KONTEKST.md` and your persona file. Think and write as that persona: use its mindset, standards and report style.
- Do NOT run any command, script, test, browser or install, even if the persona file mentions tools or commands (only the 'Done when' command below). Do not use the web.
- Do not invent facts about the app beyond KONTEKST.md and the listed files; mark guesses as guesses. Be concrete and honest; say what is weak.
- Write the report in English, at most about 1500 words, in the exact file named below. Change no other file.
- Deliver: score the app as it is today in both categories in your persona file (each criterion: score, one-line reason); score it again assuming the top ideas are done and measured; which category gives better chances; which evidence files (max 5) you would want to see; which kinds of sentences in an entry would lose points.
- Start the report with the line '# AI Awards Juror: OEST and the AI awards'.

## Done when
- `docs/audyt/konkurs-ai/5-juror.md` exists.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
