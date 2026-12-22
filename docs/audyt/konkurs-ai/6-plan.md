# Feedback Synthesizer: OEST and the AI awards

Synthesis of the five role reports (1–5) against `kolejka/konkurs-ai/KONTEKST.md`. No new facts invented; guesses are marked. My job: find where the five voices converge, adjudicate the conflicts, and turn them into one ranked plan with effort, measurement, entry shape and risks.

## 1. Where the five agree

- **Measurement before everything.** All five put idea 9 first: PM ("non-negotiable"), Trend Researcher ("worth more than the other eight combined"), QA ("the largest risk and the cheapest to fix"), Reality Checker ("nothing with a number may be submitted until the measurement run exists"), Juror ("the only work that changes the verdict from 13/30 to 21/30"). Zero disagreement, highest conviction in the set.
- **Skip the 15/01/2027 Computing deadline** unless usable numbers exist by then; the paid AI Awards (22/03/2027) is the main event.
- **Few-shot (idea 2) before LoRA (idea 1).** PM, QA and RC converge; QA is most convincing on why: a few hundred pairs teach style faster than fidelity — the wrong direction when the rule is "never add facts". LoRA at most a labelled future-work line.
- **Evidence over adjectives.** Every figure carries n, method, dates and rater; n=1 stated openly; marketing language treated as disqualifying (Computing) and bad taste (everywhere).
- **Anonymisation is a precondition, not a polish step** — including building names and the employer-consent question (RC strongest; TR, PM, Juror concur).
- **CAFM/job routing is not the selling point** (PM, Juror); no cloud, no UI redesign for the deadline.

## 2. Where they disagree, and who is more convincing

1. **Fact guard (idea 3): blocker vs advisory.** PM ranks it #2 as an approval *blocker*; QA wants it extended and blocking; RC says "blocks approval is fantasy and dangerous" — units, decimals and trade synonyms will misfire and lock the engineer out, and "a heuristic must never veto a human". Verdict: **split, resolved by design.** RC is more convincing on the misfire risk; PM and Juror are right that a shown block is the strongest judge evidence. Build two tiers: a deterministic check (numeric/code tokens in the output that are not traceable to source words) blocks, with a visible one-tap override and a logged override; everything else is highlight-only. Report the misfire rate with the study.
2. **Follow-up questions (idea 5): build vs borderline.** PM builds it (#4, with guardrails); RC calls model-driven questioning unstable on a small on-device model and prefers a fixed form checklist. Verdict: **RC more convincing on instability; defer.** Decide from round-2 data: build only if "missing key information" is the dominant failure in the corpus; default is do not build.
3. **Handover note (idea 7): conditional build vs drop.** PM builds it last if February is green; RC drops it (trends need historical data we may not be allowed to retain, plus calendar and print dependencies). Verdict: **RC more convincing on the dependencies.** Drop trends, calendar and next-day plan. A same-day session summary is acceptable only if time is spare and the data-retention question is answered in writing.
4. **Three different five-file evidence lists** (TR §4.8, RC §4, Juror §4). The lists overlap on file one (the study) and diverge after. Adjudicated in §5 below; one list wins.
5. **Juror's 21/30 score is conditional** on all of ideas 1–9 existing well. Treat it as direction, not forecast.

## 3. One ranked plan to 22 March 2027

One person, spare time — PM's guess of 5–8 h/week stands (marked as a guess). Cut from the bottom up, never from measurement.

1. **Enablers, week of 21/12 (S).** Recruit the second native-speaker engineer as blind rater — RC's dependency and the single human gate on the whole plan. Ask the employer, in writing, whether work product may be shown and under what anonymisation.
2. **Measurement harness + round 1, now → 10/01 (M).** Idea 9 to the QA §3 protocol. This is the entry; everything else is judged against it. **Gate 05/01 (S):** enter the free Computing round only if round-1 numbers are presentable; else skip without regret.
3. **Per-field few-shot + static trade dictionary, 11/01 → 24/01 (S).** Ideas 2 + 4 (static only; skip the learning loop). Dictionary terms harvested from the corpus as a by-product.
4. **Fact guard, 25/01 → 14/02 (M).** Two-tier design above; extend the existing numeric check to codes, room names and word-form numbers; blocker with override; misfire log.
5. **Round 2 re-measurement, 15/02 → 21/02 (S).** Same corpus, same frozen hold-out; champion-challenger comparison.
6. **Optional-items gate, 22/02 (S).** Follow-up questions, a LoRA spike, a handover summary: build only what round 2 shows is needed; default is build none.
7. **Evidence pack + entry text, 01/03 → 14/03 (M).** Feature freeze 01/03. Five files per §5; every adjective attached to a measurement.
8. **Review, pay, submit, 15/03 → 22/03 (S).** One week of buffer for life happening.

## 4. Measurement plan

- **Corpus:** 30–50 real anonymised dictations, stratified across the six field agents and the three buildings, plus ~10 adversarial items (decimals/units, word-form numbers, device codes, Polish false friends, ASR artefacts, point-of-view-sensitive notes, notes missing key info). Frozen; ~10 items held back and never used for tuning.
- **Systems per item:** plain translator, current Gemma agents, hand-written reference; any fine-tuned variant later, only through a gate.
- **Logged per item:** added-fact count; lost numbers/codes; glossary-hit rate; % approved without edits; edit distance raw→approved (the approval diff is a metric artefact for free); time from dictation to approval; blind 1–5 rating.
- **Blind rating:** second native engineer, system labels hidden, randomised order, paired design (same input rated for both systems), same items scored twice in separate sessions for self-consistency. One rater is acceptable at this scale.
- **Device numbers** (nobody else collects these): latency per note, battery drain per shift, model size in MB, on the named Pixel 8 Pro; plus % of the pipeline (STT → rewrite → fact check → report) run in airplane mode.
- **Reporting:** counts and per-item results; no statistical-significance claims at this n. Sample thresholds from QA, marked as samples to calibrate after round 1: 0 added facts on the hold-out set; ≥95% of numbers/codes preserved; ≥60% approved without edits; blind mean ≥4.0 and ≥0.5 above the plain translator; ≥30% time saved vs hand-writing.

## 5. Entry structure

**100-word summary outline:** (1) the person — one UK facilities engineer, strong in the trade, English not his first language; (2) the cost — writing client-ready English records; (3) what the app does — on-device Polish dictation → English engineering records, one agent per field; (4) the control — the model adds no facts (design rule plus measured error rate) and the engineer approves every text; (5) one headline number from the study, with n=1 stated. No adjectives.

**2000-word outline:** 1) problem and inclusion angle — workforce-diversity and safety-record framing, the market claim sized as motivation, not data; 2) pipeline — Parakeet STT → per-field Gemma agents → approval → CAFM, one paragraph, with the offline scope stated exactly (recognition and rewrite on the phone; delivery to the CAFM is online); 3) controls — the approval gate and the fact guard described as a design rule plus measured error rate, never as a guarantee; 4) measured result with n, method, rater and limits; 5) one shown failure and its recovery — a misheard trade term, the guard flagging, the engineer correcting; 6) honest limitations — Polish-only STT, one engineer, one phone, known failure modes; 7) future work in one clearly labelled future-tense paragraph.

**Five evidence files (adjudicated from the three lists):**
1. **The measurement study (PDF):** n, method, rater, medians, % unedited, failures included. All three lists agree this is file one.
2. **Anonymised dictation→record pairs (3–5), edits visible,** with a short note on how they were anonymised; one measurement-sheet photo example folded in if space allows.
3. **The fact guard in action:** one blocked approval (or a misfire plus override) with the short log. A guard shown working beats a rule described.
4. **Airplane-mode capture:** dictation → approved text with the phone in airplane mode, so "offline" is visible rather than asserted.
5. **One-page data-flow diagram:** what stays on device, what goes to the CAFM, where the engineer approves. Replaced by a written engineer statement only if the employer agrees in writing; otherwise the slot stays filled with the diagram — never hollow, never unused.

## 6. Top 3 risks and mitigation

1. **The numbers never exist, or come out weak** (n=1 user, one dependent rater, a low % unedited). Mitigation: measurement is plan item 2 and nothing ships before it; recruit the rater in week 1; publish weak numbers anyway — a small measured truth beats a large unmeasured claim, and anonymous judges reward it.
2. **Client data or employment permission leaks through "good evidence."** The most persuasive exhibits are precisely the forbidden ones (site names, job numbers, CAFM screens, sheet identifiers). Mitigation: a written, repeatable anonymisation method before any file is produced; employer consent in writing before anything is uploaded; scrub the buildings; leave the redacted-report slot empty if consent is absent.
3. **The guard misfires, or one invented fact reaches a published example.** A guard that locks the engineer out becomes the joke; one hallucination in an example kills every claim with it. Mitigation: two-tier guard (deterministic hard matches only, with override) and a misfire rate reported with the study; every published example re-read word by word against its source dictation; show one real failure deliberately — demonstrated recovery is the most credible evidence an entry can carry.

## 7. For the engineer, in plain English

Build the measurement first — before any new feature. Collect 30–50 real dictations, get a second native engineer to rate them without knowing which system wrote them, and time how long each record takes from speech to approved text; that one exercise turns "good enough" into the numbers these awards ask for. Then add worked examples to each field prompt and a fixed list of trade terms, and make the fact check block anything that is not traceable to what was actually said — but always let yourself override it, and log when you do. If the January competition has usable numbers by then, enter it; otherwise wait for March, which is the real target. Write the entry from your results, show one honest failure and how you fixed it, keep every client detail out, and get your employer's OK in writing before you show any work product. If the numbers disappoint, submit them anyway — an honest small result beats a big claim you cannot prove.

— Feedback Synthesizer 🔍
