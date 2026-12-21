# Model QA Specialist: OEST and the AI awards

Scope: independent opinion on OEST's on-device rewriting pipeline (Parakeet TDT 0.6B Polish dictation -> Gemma 4 E4B field agents), written the way an auditor would assess a model: control design, failure modes, and the evidence that would make quality claims auditable. Sources are limited to KONTEKST.md and moduly/model/model.js; nothing was run, and nothing below is measured.

Overall opinion: **sound control design, no evidence base.** The prompts show real QA thinking - per-field agents that each see only the engineer's original note, fidelity rules, abstention on unclear sheet values, a numeric cross-check. But KONTEKST is explicit: "No measurements exist yet." Until an evaluation exists, every quality claim is anecdote, and an entry that must show "hard numbers" has none. That is the largest risk in the entry and the cheapest to fix.

## 1. Failure modes of the Polish-to-English rewriting, and how to detect each

**Added facts - High.** The model invents causes, severity, standards or figures absent from the dictation. This is the failure that turns a helper into a liability, because the text lands in the client's CAFM record. The rule "do not add causes, opinions, assumptions or new facts" is an instruction, not enforcement. Detection: a reverse fact guard - every number, unit, code and named entity in the output must trace back to a token in the source note - plus targeted test items where the input names no cause and the output must not.

**Lost numbers and facts - High.** A reading, a room, a part code or "who did what" is dropped while the text is smoothed. The module's `missingNumbers` already compares numeric tokens between input and output - a good start, but as built it sees digit tokens only (Polish word-form numbers such as "dwa pompy" are invisible to it), it does not check codes or room names, and it warns instead of blocking. Detection: extend the guard to alphanumeric codes and glossary entities, make it an approval blocker, and log the drop rate per field.

**Wrong trade terms - Medium.** "Insulator" for "isolator"; the ASR chain even feeds the model its own errors (a code comment records "panel" arriving as "Pawet"). Wrong terms are credible-looking errors - the hardest kind to catch by eye. Detection: a glossary-hit check (every glossary term present in the input must appear in the output as the mandated English term) plus a native engineer's term spot-check per batch.

**Wrong tense, mood, point of view - Medium.** A report becomes a request ("I was asked to build X" becomes "Please build X") or past work becomes a proposal. COMMON forbids this explicitly; nothing verifies it. Detection: a point-of-view test set ("I checked", "I was asked to", "the client wants"), with imperative openings and politeness modals flagged as warnings and a reviewer confirming.

**Over-formal text - Low/Medium.** Register creep ("It is worth noting...", "furthermore...") and length inflation make the record un-engineer-like and cost reading time. Detection: blind 1-5 rating against a hand-written baseline with a register checklist; output/input length ratio as a cheap automatic proxy.

## 2. Review of the agent instructions in model.js

Controls I rate as sound:

- Per-field agents each working only on the original note, never on another agent's output: removes cross-field error propagation. High value.
- The COMMON fidelity rules: numbers, units, dates, device codes, room and product names copied character for character; point of view and who did what kept.
- Per-field contracts: summary at most 10 words on one line (re-enforced in code by taking the first line); parts "exactly as given, with quantities and codes unchanged"; recommendations only from the text.
- The voice-note agent strips ASR fillers and false starts while keeping every fact, and forces English.
- The photo agent treats the job title as "not proof of a fault"; the sheet-reading agent abstains - "never guess, calculate, round", empty string when a value is unclear. Correct abstention design for a 4B model.
- Fixed temperature 0.2, a prompt-cut marker, an output cleaner, and a glossary injected per request.

Weaknesses, rated:

- **High:** the instructions carry the whole fidelity burden with no measurement behind them. An untested prompt set is a hypothesis, not a control.
- **High:** the only fact check is numeric, one-directional and warning-level; the dangerous direction - added numbers and codes - is unguarded.
- **Medium:** rules-only prompts, no worked examples. My expectation, not measured here: a 4B on-device model follows concrete input-to-output examples more reliably than abstract rules. Few-shot examples (KONTEKST idea 2) are the cheaper lever.
- **Medium:** an internal tension - "do not leave out any information" coexists with a 10-word summary that must drop most of it. The contract should state what a summary may drop, or the guard will fire on every summary.
- **Medium:** the glossary says "always use these English terms" but nothing verifies use.
- **Low:** the 7900-character cut with marker is honest, but long notes still degrade; measure the truncation rate.
- **Info:** decoding is not deterministic across runs; log the prompt and glossary version with every evaluation run so results are reproducible.

The sheet-reading path (handwritten sheets to numbers) deserves its own evaluation - value accuracy and abstention rate - and is a gap in any text-only protocol.

## 3. Evaluation protocol

**Test set.** 40 real anonymised dictations (within the 30-50 already planned in KONTEKST), stratified across the field agents and the three buildings, plus about 10 adversarial items: decimals and units, word-form numbers, device codes, Polish false friends, ASR artefacts, multi-task notes, point-of-view-sensitive notes, and notes missing key information. Freeze the set; hold about 10 items back and never use them for prompt or example tuning. No client names, job numbers or logos.

**Systems.** The same inputs go to: a plain translator, the current Gemma agents, and a hand-written reference; a fine-tuned variant later if the gate in section 4 passes.

**Metrics, per item, logged.** Added-fact count; lost-number/code count; glossary hit rate; percentage approved without edits; edit distance to the approved text; time from dictation to approval; blind 1-5 rating.

**Blind rating.** The rating engineer sees the source note plus the output with the system label hidden; randomised order; a paired design (same input rated for both systems) is more sensitive than comparing means. One rater is acceptable at this scale, but score the same items twice in separate sessions to check self-consistency.

**Proposed pass thresholds - sample starting values, to be calibrated after the first round, not contractual:** 0 added facts on the held-out set (hard blocker); at least 95% of numbers and codes preserved; at least 60% approved without edits; blind mean at least 4.0 and at least 0.5 above the plain translator; at least 30% time saved versus hand-writing. With 30-50 samples, report counts and per-item results; do not claim statistical significance.

## 4. LoRA on approved pairs versus better few-shot examples

Verdict: **few-shot first; LoRA only if the measured failure profile justifies it.** The current weakness is process, and examples plus a guard are the cheap, reversible levers. A few hundred pairs is a small set; my expectation, from past audits of small-model fine-tunes, is that it teaches stylistic fluency faster than fidelity - exactly the wrong direction when the rule is "never add facts". Risks: overfitting to the pairs' register; washing out abstention behaviour (the sheet agent's empty-string discipline); contamination if any pair comes from the frozen test set; a retraining burden whenever prompts or the glossary change; and a new on-device model file to distribute. Decision gate: run section 3 on current versus few-shot versus LoRA on the held-out set (champion-challenger); adopt the fine-tune only if it wins on fact metrics without losing abstention. The code-level fact guard stays either way - a model change never replaces enforcement.

## 5. Evidence judges would accept as responsible AI

- The evaluation report itself: test-set size, per-item fact-check results, blind ratings, time to approval, percentage approved without edits. Numbers, not adjectives - the Computing category demands measurable outcomes and disqualifies marketing language.
- Human-in-the-loop evidence: every text is approved or edited before use; nothing auto-submits to the CAFM. An anonymised workflow screenshot of the approval step.
- On-device design: speech recognition and Gemma run on the phone; no client data leaves the device. One paragraph of architecture note.
- Guardrail design, stated plainly: fact guard as a blocker, abstention on unclear sheet values, "never invent standards or regulations" in chat, the prompt-cut marker.
- An honest limitations section: Polish ASR only, one engineer, one phone, known failure modes with mitigations. Stated limits are accepted; hidden limits disqualify.
- Reproducibility: the frozen test set and versioned prompts, so a third party could re-run the evaluation.

**Overall opinion: sound design, no evidence yet.** Run the protocol above before the 22 March 2027 deadline; the 15 January 2027 Computing deadline is probably too early for a real upgrade, as KONTEKST itself notes.
