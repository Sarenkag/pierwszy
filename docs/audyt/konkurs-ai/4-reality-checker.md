# Reality Checker: OEST and the AI awards

**Verdict: NEEDS WORK.** Nothing with a number in it may be submitted until the measurement run exists. This is not pessimism, it is the only defensible position: KONTEKST.md says "no measurements exist yet", so every outcome claim in the entry would be invented.

## 0. What I actually checked

Sources: `kolejka/konkurs-ai/KONTEKST.md` and my persona file only. I ran no commands, no tests, no browser and read no app code, because the task forbids it. So I hold zero screenshot and zero test evidence. By my own standard that alone means NEEDS WORK, not "promising direction". Everything below is a claim-versus-evidence judgement on the text of KONTEKST.md, and guesses are marked as guesses.

## 1. Claims in KONTEKST.md we cannot prove today

1. **"good enough for daily use"** — self-declared by the user, and the same file admits no measurements exist. Unfalsifiable today; unusable as an outcome.
2. **"accurate English engineering records"** — "accurate" is a measurable word and no accuracy figure exists. This is the entire value proposition of the entry, and it is currently an assertion.
3. **"the model must never add facts"** — a policy, not a verified behaviour. Idea 3 (fact guard) is a *proposal*, so nothing in the product enforces the rule today. Right now the claim means "we ask the model nicely".
4. **"the engineer approves or edits every text"** — plausible from the design, but the edit rate is unknown. No percentage exists, so we cannot say how often approval is real.
5. **"offline"** — true for speech recognition and text rewrite as described, but approved text and reports go to Vantify over the network. Any "fully offline" wording is false. Scope it: dictation and generation on device, delivery to the CAFM online.
6. **"reads photos of handwritten measurement sheets into numbers"** — no accuracy, no sample size. Handwritten-field vision is the component most likely to be wrong, and it is the one judges will ask to see.
7. **"reports and job updates go to the client's CAFM"** — the existence of this integration is not evidenced in the files I was allowed to read, and it is the most sensitive part of the pipeline (client data in transit). Flagged as unverified, not as false.
8. **"many UK facilities management engineers do not speak English as their first language"** — market claim, no source. Fine as motivation, must never be presented as a measured problem or a user-base size.
9. **Time saved / quality improved** — no baseline, no after-state. Evidence: none. This is the gap the whole entry lives or dies on.
10. **Competition facts** (deadlines, 100/2000-word limits, 17/30 threshold, category names, paid entry) — taken on trust from KONTEKST.md. I could not check them (no web). Re-verify on the official sites before submitting; a wrong deadline or category wastes the entry.

## 2. The nine ideas: fantasy versus doable for one person in three months

- **Idea 9 — measurement plan. DO IT FIRST.** It is the cheapest item and the only one that converts "good enough" into a number. Risks: n=1 user; the "% approved without edits" may come out low (that is honest, keep it anyway); the blind 1–5 rater must be a second native engineer — that is a dependency on another human, so start recruiting now.
- **Idea 2 — per-field few-shot examples. DO.** Low risk, testable, and it improves the one claim that matters.
- **Idea 4 — trade dictionary. DO the static, editable list.** The "learns from corrections" loop (capture, store, apply, review) is a feature project of its own. Skip the learning.
- **Idea 3 — fact guard. HALF.** A read-only aid (mark which output tokens are not traceable to the source note) is fair and useful. "Blocks approval" is fantasy and dangerous: units, decimals and trade synonyms will misfire and lock the engineer out of his own record. A heuristic must never veto a human.
- **Idea 5 — follow-up questions. BORDERLINE.** Model-driven questioning from a small on-device model is unstable and adds friction to a workflow that exists to remove friction. If anything, a fixed per-field checklist in the form — not the model deciding what to ask.
- **Idea 1 — LoRA fine-tune on Claude-generated pairs. FANTASY for this window.** Data generation, an approval pipeline, training, export/quantisation into LiteRT-LM on a Pixel 8 Pro, then re-validation, is a multi-week machine-learning project for one person in spare time. It also teaches style imitation, not truth, which pushes against rule 3. Do not promise it; at most one "future work" line.
- **Idea 7 — handover note, trends, calendar, print. MOSTLY FANTASY.** A summary of that day's own session is doable. "Repeated faults in one room", trends, a next-day plan and calendar reminders need historical job data we may not be allowed to retain, plus a calendar plugin and a print path. Drop all of it.
- **Idea 6 — photo plus questions to a full description, extinguisher label and gauge reading. FANTASY.** Four stacked AI steps: recognise the object, pick questions, read a label and a gauge, then generate. This is the demo most likely to fail in front of a judge, and a failed demo is worse than no demo.
- **Idea 8 — other native languages. FANTASY.** Speech recognition is Polish-only; a new language needs a new recognition model, new data and a new native validator. Claiming multi-language support with one language tested is exactly the overstatement that gets an entry marked down.

## 3. What could embarrass us in front of judges

- **Client data leaking through "good evidence".** The most persuasive evidence — real reports, real photos, real job updates — is precisely what KONTEKST.md forbids: client names, Tower A/B/Pavilion, job numbers, Vantify screens, measurement sheets carrying site and room identifiers. Anonymise with a written, repeatable method, or do not submit it. Also unproven and important: whether the engineer's employment or contract lets him show work product at all. Get that in writing before anything is uploaded.
- **One hallucination in a published example.** If a judge spots an invented number, every other claim dies with it, and "never adds facts" becomes the joke. Publish only examples re-read word by word against the source dictation.
- **Numbers without a method.** "95% approved without edits" drawn from twelve dictations by one user is marketing language, and one of these competitions disqualifies marketing language. Every figure needs n, method, dates and rater attached.
- **Evidence from one user only.** Do not write "teams", "engineers", "improved productivity", "rolled out". Write: one engineer, daily use since X, measured over Y dictations. n=1 stated openly is credible; n=1 implied as a fleet is not.
- **The offline claim under questioning.** Judges will ask what leaves the device. Answer before they ask: audio, photos and text stay on the phone for recognition and rewrite; approved text and reports go to the CAFM.
- **Model and data licensing.** Gemma, Parakeet, and the use of Claude to generate training data if idea 1 ever happens — the licence chain is unverified here and must be checked before any training claim.
- **The January deadline.** 15 January 2027 is weeks away and KONTEKST.md itself says probably too early. Agreed: do not enter that competition with unmeasured claims. The March entry has time for the measurement run; use it.

## 4. The minimum honest entry we could submit

**Scope:** one competition (The AI Awards, 22 March 2027), in the one category whose published criteria the app genuinely meets — chosen from the official list, not guessed.

**Build only three things:** idea 9 (30–50 real anonymised dictations, blind 1–5 rating, time from dictation to approved text, % approved unedited), idea 2 (per-field few-shot), idea 4 (static dictionary). Nothing else ships, and nothing else is claimed.

**Evidence, five files maximum, 1.5 MB each:**
1. One page of measurement results: n, method, rater, medians, % unedited — failures included.
2. Three to five anonymised Polish dictation to English record pairs, with a short note stating how they were anonymised.
3. A short screen recording of dictation to approved English text with the phone in airplane mode, so "offline" is visible rather than asserted.
4. A one-page data-flow diagram: what stays on device, what is sent to the CAFM, where the engineer approves.
5. Only if the employer has agreed in writing: one redacted page of a real report. Otherwise leave the slot empty.

**Text, 2000 words maximum:** the problem, the pipeline, the control (human approval; no facts added by the model — described as a design rule plus the measured error rate, never as a guarantee), the measured result with its limits, and one plainly labelled "not done yet" line. No adjectives about the technology.

**Recap:** NEEDS WORK today. Submittable in March if and only if the measurement run exists and the anonymisation is documented. If the numbers come back weak — under half approved without edits, say — submit them anyway: a small measured truth beats a large unmeasured claim, and anonymous judges reading hundreds of entries reward the former.
