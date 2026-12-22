# Product Manager: OEST and the AI awards

Second opinion for the UK AI awards entry (AI Awards, deadline 22/03/2027). Based only on `kolejka/konkurs-ai/KONTEKST.md` and the persona file; no code read, no app run. Guesses are marked.

## The one problem worth winning on

A skilled UK facilities engineer who is not a native English speaker can dictate loose notes in Polish on site and get accurate, client-ready English engineering records out, offline, on his own phone — with the AI as translator and the engineer as the only author of facts.

Why this one: it is the only angle where "only AI can do it" is literally true (niche trade vocabulary, speech to professional text, on device, with a hard safety rule), it is real (he uses it daily today), and it is measurable (time, edits, quality). Everything else in the app — CAFM routing, report plumbing — is infrastructure or someone else's product.

## Ranking the ideas (biggest real outcome first)

1. **Idea 9 — the measurement plan. Build first, non-negotiable.** Both competitions ask for measurable outcomes; Computing Awards disqualifies marketing language. Today the project has zero numbers ("no measurements exist yet"). Without this there is no entry, only adjectives. It is also the cheapest idea on the list: 30–50 anonymised dictations, a three-way comparison, a stopwatch. For the engineer it doubles as the improvement loop — you cannot fix what you never measured. Everything else is judged against this baseline.
2. **Idea 3 — fact guard in code. The strongest judge-facing feature and the biggest risk removal.** An invented fact in a client-facing engineering record is the one failure that kills both the product and the entry. A deterministic check — numbers, devices and locations must link to source words, anything else blocks approval — turns "the model must never add facts" from a promise into an enforcement, and it demos brilliantly as evidence: the judge sees the model try to invent and the app refuses. For the engineer it is trust: output he can send to the CAFM without re-reading every word. On-device enforcement also reinforces the "no data leaves the phone" story.
3. **Idea 2 — per-field few-shot examples. The cheapest quality lever.** Low effort, immediate daily-use benefit, and it directly improves the idea-9 numbers. Do it in the same window as the fact guard.
4. **Idea 5 — follow-up questions. The best demo moment after the fact guard.** "Leak — from the valve or the joint?" turns the app from a translator into a colleague who completes the record. Real outcome: fewer incomplete records reaching the CAFM. Guardrails: at most one question per missing key fact, always skippable, never a chat loop. The risk is annoyance, so ship it sparingly.
5. **Idea 7 — end-of-day handover note. The most "only AI can do it" feature for judges, the least urgent for the engineer.** Insights across time (repeated faults in one room, trends over three buildings) are a story no transcription app can tell. But it is a new feature on top of a pipeline that is not yet measured or polished. Build it last, only if February measurement is green. If it slips, the entry loses one exhibit, not the case.
6. **Idea 1 — LoRA fine-tune. Defer.** An attractive engineering story, but it needs data (from idea 9 plus engineer approvals), training time on the local GPU, and carries regression risk on a model that is "good enough" today. Only proceed if measurement shows a quality gap that few-shot cannot close. Revisit in February.
7. **Idea 4 — trade dictionary. Fold in, do not schedule.** Daily use will surface terms naturally ("insulator" → "isolator"). Capture them as a by-product of the measurement corpus, not as a feature project.
8. **Idea 6 — photo + questions. Scope creep.** The photo-to-numbers part (measurement sheets) already exists and is good evidence as-is. Full object recognition plus form-driven questions is a big build for one person in spare time.
9. **Idea 8 — other languages. Vision, not build.** Speech recognition is Polish-only today; a second pipeline is out of scope for the deadline. Use it as one sentence in the entry text ("the architecture is language-agnostic; the speech front end is the constraint") and nothing more.

## What NOT to build

- **CAFM / job-workflow features.** Vantify already does it; it is not the selling point. Any work here is invisible to judges.
- **Idea 8 (multi-language STT) and the full Idea 6.** Out of scope before the deadline; revisit after.
- **Idea 1 fine-tune before idea 9 says it is needed.** No hypothesis, no build.
- **UI redesign or polish for the entry.** The app is judged on outcomes and evidence files, not on pixels. Do not touch the visual language for a deadline.
- **Anything cloud.** On-device is the story; a cloud backend would weaken the strongest differentiator.
- **New agents or fields.** Six fields cover the daily job; every addition is a new measurement burden.

## Plan to 22 March 2027 (~13 weeks from 21/12/2026, one person, spare time)

Assumption, marked as a guess: spare time is roughly 5–8 h/week. The plan is deliberately thin; cut from the bottom up, never from measurement.

- **M0 — Baseline (now → 10/01).** Ship the measurement harness (idea 9): corpus of 30–50 anonymised dictations, three-way comparison (plain translator vs Gemma vs hand-written), automatic fact check, blind 1–5 rating by a native-speaker engineer, stopwatch from dictation to approved text. Produce the first real numbers.
  - **Decision gate, 05/01:** the Computing Awards deadline is 15/01 and free. Submit only if M0 numbers exist and are presentable; otherwise skip without regret — the paid AI Awards in March is the main event.
- **M1 — Trust and quality (11/01 → 07/02).** Fact guard (idea 3) into daily use, per-field few-shot (idea 2), then re-measure on the same corpus. Target: the guard catches every invented fact in the corpus; edit rate visibly down.
- **M2 — Completeness (08/02 → 28/02).** Follow-up questions (idea 5, minimal version); capture trade-dictionary by-products (idea 4); second measurement round. Decision gate: if the numbers improved, consider a one-weekend idea-1 spike on the local GPU — else drop it.
- **M3 — Evidence and freeze (01/03 → 14/03).** Feature freeze on 01/03. Handover note (idea 7) only if M2 is green and time allows; otherwise skip. Build the evidence pack: anonymised screenshots, measurement tables, a short dictation-to-record video — all free of client data, job numbers and logos. Draft the 100-word summary plus ≤2000 words per category in plain language; marketing language is a disqualifier at Computing Awards and bad taste everywhere.
- **M4 — Submit (15/03 → 22/03).** Final review, pay, submit. One week of buffer for life happening.

## The numbers we must be able to show

1. **Time from dictation to approved English record** — median, before vs after, n = 30–50 (the headline: minutes saved per record, per day, per week).
2. **% approved without edits** (plus average edits per record) — the quality proxy judges will trust.
3. **Fact-guard result: invented facts per 100 records, and how many were caught** — target: zero invented facts in approved records; every candidate fact linked to source words.
4. **Blind native-engineer rating (1–5): Gemma vs hand-written vs plain translator** — the honest comparison that proves "close to a large model" without adjectives.
5. **Offline completeness: % of the whole pipeline (STT → rewrite → fact check → report) run with the phone in airplane mode** — target 100%; the proof that no data leaves the device.

If we can show these five, the entry writes itself. If we cannot, no feature list will save it — which is why idea 9 is first.

— Alex 🧭
