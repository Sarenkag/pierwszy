# Trend Researcher: OEST and the AI awards

## 0. Method and how current this is

No web access, no search, no vendor pages. Everything below is my own model knowledge plus what KONTEKST.md says. My training knowledge is solidly current to roughly early-to-mid 2025 and thin or unreliable after that; today is December 2026, so treat every product-specific claim as **up to two years stale**. I mark each block: **[High]** = widely known and stable, **[Medium]** = probably right, verify before publishing, **[Low]** = my inference, not a fact. Confidence in the *patterns* (what judges see, what the market is doing) is higher than confidence in *names*.

## 1. What already exists (competitive landscape)

**Voice-to-report for field work.** [Medium] By 2025 field-service platforms had already shipped LLM summarisation of technician notes and AI-drafted job reports — ServiceTitan's call summarisation ("Crew Call" style), Jobber and Housecall Pro AI assistants, and the smaller CAFM/FSM suites adding "summarise this job" buttons. The pattern is: cloud LLM behind the vendor's API, English-first, summarises what was typed. [High] Ambient "scribe" products (clinical scribes like Nuance/Microsoft DAX and Abridge; meeting scribes like Otter) made spoken-to-structured-document mainstream. [Low] I do not know of a mainstream FSM product that accepts a *non-English* voice input and outputs a *professionally formatted English* record.

**FM / CAFM report generation.** [Medium] The CAFM/FM vendors (Accruent, ServiceChannel, and the Vantify class of systems) were moving toward AI drafting of inspection narratives and compliance summaries. Important consequence: if Vantify itself ships voice-to-report in 2026, OEST's niche narrows to "works offline and blocks invented facts", not "writes the report". That is a substitution risk worth naming in the entry rather than hoping judges miss it.

**On-device inference — the fastest-moving cluster.** [High] Gemini Nano / Android AICore, Apple's on-device foundation models, NPU SDKs from Qualcomm and MediaTek, LiteRT-LM with small Gemma variants, quantised Whisper, and NVIDIA's Parakeet TDT ASR family. The direction of travel is clear: small multilingual speech models and 2-4B text models running on phones became usable between 2024 and 2025 and will be normal by 2027. [Medium] The remaining weak spot is *non-English ASR at small model size* — that is exactly where a Polish on-device Parakeet sits, and it is the part of OEST most exposed to being commoditised within the entry window.

**Cross-lingual writing help.** [High] Live-translate speech, Gboard-style voice typing with translation, and general chat assistants all do "Polish in, English out" for free. Judges will think of them. OEST must not look like a translation app.

## 2. What is genuinely different about OEST

Signal strength, judged honestly:

- **Offline** — [Medium] *Moderate* differentiator, decaying. Offline matters in plant rooms and basements with no signal, and it is a real constraint, but many field apps already cache offline, and by 2027 "runs on a phone" is table stakes. Use it as a *consequence* (works where the fault is, nothing leaves the device, no client data in a third-party cloud), never as the headline.
- **Native-language dictation to English record** — [High confidence this is the wedge] *Strong*. A non-native-speaking engineer producing an accurate, trade-correct English record from Polish speech, with no cloud, is a narrow combination I cannot point to a mainstream owner of. This is the one line the entry should be built on.
- **Fact guard (no invented facts)** — [Medium] *Strong, but only if it is real and shown*. Hallucinated numbers in a safety inspection narrative is the single most credible objection a judge can raise. A guard that links every number, device and location back to source words, and blocks approval otherwise, converts the biggest weakness into the strongest proof point.
- **Engineer approval of every text** — [Medium] *Supporting, not headline*. Human-in-the-loop is common; the differentiated part is that it is a *gate that blocks*, plus the diff between dictation and approved text as a measurable artefact.

**Positioning line I would use:** "the only on-device system I have seen that speaks the engineer's language, writes in the client's language, and refuses to invent anything."

## 3. What judges have almost certainly seen too often

[High] The AI Awards and the Computing awards see, year after year: a chatbot bolted onto a PDF; "AI writes the report" with no numbers; meeting transcription repackaged; photo-to-caption; RAG over a manual; "AI copilot for tradespeople" with a stock photo of a tablet; before/after "saves 3 hours a day" with no methodology; and heavy marketing language. The Computing awards explicitly disqualify marketing language and want measurable outcomes, and the 17/30 threshold punishes entries that are interesting but unevidenced.

Two specific traps for OEST:
1. **Framing it as a translator.** Then it competes with Google Translate in judges' heads and loses on novelty.
2. **Framing it as "offline AI".** Then it competes with every on-device demo in 2027, where offline is assumed.

Also [Low]: a one-person, single-engineer tool invites the "is this a product or a hobby?" question. Answer it in the entry, honestly, before being asked.

## 4. Ideas we missed

1. **The measurement plan is the entry.** Of the nine proposals in KONTEKST, #9 is worth more than the other eight combined for judging purposes. Spend effort there first: 30-50 anonymised dictations, blind 1-5 rating by a native-speaker engineer, % approved without edits, seconds from dictation to approved text. One table of real numbers beats five paragraphs of vision.
2. **Show one real failure.** A misheard trade term ("insulator" vs "isolator"), the guard blocking approval, the engineer correcting it. Demonstrated failure plus demonstrated recovery is the most credible evidence an entry can carry, and it is cheap.
3. **Device-level cost numbers.** Latency per note, battery drain per shift, model size in MB, on a named Pixel 8 Pro. These are the "measurable outcomes" this category rewards and almost nobody bothers to collect.
4. **Approval diff as a data artefact.** Store (anonymised) the diff between raw transcript and approved text. It produces two hard metrics for free: edit rate and edit type.
5. **The inclusion story.** Non-native-speaking tradespeople being excluded from quality written records is a workforce-diversity and safety-record argument, not just a convenience one. UK judges respond to social value; it also fits "Best User-Facing AI Application" better than raw technology.
6. **Regulatory tailwind, stated carefully.** [Medium] The EU AI Act's human-oversight and data-minimisation expectations, and the UK's non-statutory approach, mean "on-device, no client data leaves, human approves everything" is the design regulators will ask for anyway. Say it in one sentence; do not over-claim, and do not claim safety certification you do not have.
7. **Transferability, not scale.** The credible answer to "is this scalable" is: the pattern transfers to any language pair and any trade, and the fact-guard rule is domain-independent. Claiming a market size you cannot evidence is worse than the honest single-user story.
8. **Use the five evidence files deliberately** (1.5 MB each, jpg/png/pdf/doc): (a) the measurement table, (b) one anonymised before/after record, (c) the fact-guard rule page, (d) an in-use photo with no client data, (e) the blind rating sheet. Unused slots read as an unevidenced entry.
9. **Time-box against the wrong deadline.** Computing awards close 15 January 2027 — three weeks away. KONTEKST already says it is probably too early for a real upgrade; my view is the same. Do not rush a half-measured entry there; the 22 March deadline is the one where the measurement plan can actually land. [Low] Entering the free January round with no numbers risks a poor score that carries no benefit anyway.

## 5. Verdict

Strong signal on the language wedge, weak signal on everything else as a differentiator, high confidence that unevidenced AI-voice entries are common. If the entry is built around measured outcomes plus a shown failure and a blocked approval, it competes on something judges rarely see. If it is built around "offline AI writes reports", it is one of many.