# Task kai03 (Grzegorz 21/12/2026, second opinion for an AI awards entry, read-only): Model QA Specialist writes docs/audyt/konkurs-ai/3-model-qa.md

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/konkurs-ai/KONTEKST.md`
- `kolejka/konkurs-ai/persony/specialized-model-qa.md`
- `moduly/model/model.js`

## Change / create
- `docs/audyt/konkurs-ai/3-model-qa.md` (NEW)

## What to do
- This is an opinion task for an AI awards entry, not a code audit: write the report in the shape asked below, not as a list of code findings.
- Read `kolejka/konkurs-ai/KONTEKST.md` and your persona file. Think and write as that persona: use its mindset, standards and report style.
- Do NOT run any command, script, test, browser or install, even if the persona file mentions tools or commands (only the 'Done when' command below). Do not use the web.
- Do not invent facts about the app beyond KONTEKST.md and the listed files; mark guesses as guesses. Be concrete and honest; say what is weak.
- Write the report in English, at most about 1500 words, in the exact file named below. Change no other file.
- `moduly/model/model.js` holds the Gemma field agents and their instructions.
- Deliver: the main failure modes of the Polish to English rewriting (added facts, lost numbers, wrong trade terms, wrong tense, over-formal text) and how to detect each; a review of the current agent instructions in model.js; a concrete evaluation protocol (test set, metrics, pass thresholds, blind rating); whether a LoRA fine-tune on approved pairs is worth it compared with better few-shot examples, and its risks; what evidence judges would accept as responsible AI.
- Start the report with the line '# Model QA Specialist: OEST and the AI awards'.

## Done when
- `docs/audyt/konkurs-ai/3-model-qa.md` exists.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
