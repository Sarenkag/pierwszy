# AI Awards Juror: OEST and the AI awards

Second opinion for the OEST entry, written against the two criteria sets in my persona file. I score only what is
proven. Today the entry has one honest strength (the human-in-the-loop, offline, native-language pipeline) and one
fatal weakness for a judged award: **there are no numbers at all**. An entry with a strong idea and no measurement
rounds to the middle of the pack and usually loses at 15–16/30, one point under the final cut.

Scales used: 6 criteria × 5 points for "Best AI Product"; 5 criteria × 6 points for "AI-Powered Quality
Assurance"; 30 total, 17 to reach the final.

## 1. The app as it is today

### Best AI Product (30)

| Criterion | Score | Why |
|---|---|---|
| Innovation and Originality | 3/5 | On-device Polish dictation → offline English engineering records, one agent per field, engineer approves every text: a real, non-obvious combination, but nothing is measured and no competitor is named. |
| Impact and Value Proposition | 1/5 | One user, no time saved, no accuracy, no adoption, no testimonial; "good enough for daily use" is not a benefit a judge can score. |
| User Experience and Design | 2/5 | Dictate-then-approve offline fits a busy engineer in gloves, but the feature is described as unpolished and there is zero satisfaction evidence. |
| Technical Excellence and Performance | 2/5 | A working 0.6B ASR + 4B rewrite pipeline on a Pixel 8 Pro is genuine engineering; without accuracy or latency figures the criterion is unproven. |
| Ethical Considerations and Responsible AI | 3/5 | "Model must never add facts", human approval of every text, on-device processing, no client data: a strong responsible-AI story, but undocumented and untested. |
| Market Fit and Scalability | 2/5 | The UK facilities-management pain of non-native English report writing is plausible and large; there is no market research, and scalability is asserted only. |
| **Total today** | **13/30** | Below the 17 threshold. |

### AI-Powered Quality Assurance (30)

| Criterion | Score | Why |
|---|---|---|
| Impact on Quality Standards | 1/6 | No error rate, no precision, no compliance figure exists yet. |
| Innovation and Uniqueness | 3/6 | Answering a quality problem (non-native reporting) with source-faithful rewriting plus mandatory human approval is original; unproven. |
| Sustainability and Long-Term Value | 2/6 | A dictionary that learns from corrections and other languages would give real evolution; today nothing is measured and nothing evolves. |
| Operational Efficiency and Cost Reduction | 2/6 | Dictation instead of writing should save time; the saving has never been timed. |
| Customer and Stakeholder Satisfaction | 1/6 | No CAFM/client outcome data, no testimonial, single user. |
| **Total today** | **9/30** | Well below the threshold. |

Honest reading: as it stands today I would not put money on either category. The idea survives my first read; the
evidence file section of the entry would be empty.

## 2. If the top ideas are done and measured

Assumptions (my guesses, not facts): ideas 1–9 in KONTEKST are implemented well enough to run idea 9's study
(30–50 anonymised dictations, plain translator vs Gemma vs hand-written, blind 1–5 native-speaker rating, time from
dictation to approved text, % approved without edits), the fact guard (3) blocks facts absent from the dictation,
and the learning dictionary (4) and follow-up questions (5) work.

### Best AI Product

| Criterion | Score | What moves it |
|---|---|---|
| Innovation and Originality | 4/5 | Per-field agents + a code-level fact guard + photo-to-form questions is an architecture, not "translation"; still not world-first, so not 5. |
| Impact and Value Proposition | 3/5 | The study finally supplies measurable outcomes and a % approved figure; single-user adoption caps this at 3 unless more engineers use it. |
| User Experience and Design | 3/5 | Follow-up questions and photo pre-fill remove typing; satisfaction data from more than one user is still missing. |
| Technical Excellence and Performance | 4/5 | Measured accuracy, automatic fact check and time-to-approved-text are exactly the performance metrics this criterion asks for. |
| Ethical Considerations | 4/5 | A tested guard that blocks invented facts, plus on-device data and mandatory approval, is a genuine accountable-AI story. |
| Market Fit and Scalability | 3/5 | A measured baseline plus a multi-language path is a credible growth story; market research is still absent. |
| **Total** | **21/30** | Over the threshold, with room to reach the final. |

### AI-Powered Quality Assurance

| Criterion | Score | What moves it |
|---|---|---|
| Impact on Quality Standards | 4/6 | Blocking facts not in the dictation plus a measured comparison is a direct, quantified quality claim. |
| Innovation and Uniqueness | 4/6 | Source-linked fact checking and targeted follow-up questions are an uncommon answer to a quality problem. |
| Sustainability and Long-Term Value | 4/6 | Corrections feeding the dictionary, and cross-time insights in the handover note, are real learning loops. |
| Operational Efficiency and Cost Reduction | 4/6 | Time to approved text and % approved without edits are the efficiency metrics judges want; cost saving in £ is a guess until timed. |
| Customer and Stakeholder Satisfaction | 3/6 | Cleaner CAFM records and a next-day handover would show end-user value; still one client, so not 5. |
| **Total** | **19/30** | Over the threshold, tighter than Best AI Product. |

## 3. Which category gives better chances

**Best AI Product**, at 21 vs 19. The true assets — original architecture, ethics, offline edge use — sit in that
category's criteria. The Quality Assurance category is built on error rates, compliance rates and cost reduction,
which are the hardest numbers to produce with one user and no baseline; a weak 1/6 on "Customer and Stakeholder
Satisfaction" is very hard to hide. My guess: submit to The AI Awards (deadline 22 March 2027, paid, evidence-heavy)
and treat the Computing AI Awards categories as a second attempt only if the study produces numbers by mid-January;
the same rule applies there — those categories need measurable outcomes and disqualify marketing language.

## 4. Evidence files I would want (max 5)

1. **The measurement study (PDF, 1.5 MB):** 30–50 anonymised dictations, three-way comparison, blind 1–5
   native-speaker ratings, time from dictation to approved text, % approved without edits. This single file is the
   difference between 13 and 21.
2. **One end-to-end capture (jpg/png):** Polish dictation → per-field English record → engineer's edit, with the
   edited fields visible so the human-in-the-loop rule is proof, not a claim.
3. **The fact guard failing correctly (screenshot + short log):** a record where a number or device not present in
   the dictation blocks approval. Guards are far more convincing than rules.
4. **Photo-to-record example (jpg/png, anonymised):** handwritten pH/bromine/temperature sheet → numbers → filled
   form, showing what the model read and what the engineer corrected.
5. **A one-page statement (PDF) from the engineer** (and, if it exists, a client contact) on record quality and
   time saved, in their own words. If it does not exist, leave this slot out — a hollow testimonial reads worse
   than none.

## 5. Sentences in the entry that would lose points

- Marketing adjectives with no number: "revolutionary", "seamless", "state-of-the-art", "cutting-edge". In the
  Computing AI Awards this is disqualifying language, not just a lost point.
- "The AI writes the report for the engineer." It contradicts the approval rule, which is the best part of the
  story. Write: the model drafts, the engineer approves.
- "Highly accurate" or "significantly faster" with no figure. Every adjective must be attached to a measurement
  or removed.
- "No competitor does this." Name the alternatives you actually compared against ( translators, dictation apps,
  CAFM templates) or say nothing.
- Future tense presented as present: "will support other languages", "plans to fine-tune". Judges score today's
  product; a roadmap belongs in one clearly labelled closing paragraph.
- Claiming job creation or routing as a benefit — the CAFM already does that, and a judge with FM knowledge will
  notice.
- Any client name, site name, job number or logo. Anonymise, including the buildings.
- Vague scale claims: "used across the portfolio" when it is one engineer. One honest user with hard numbers
  beats three unnamed ones.

## 6. What I would do first

Run idea 9 before writing a single word of the 2000-word text. The entry writes itself from the study: the study
supplies the innovation, impact, technical and efficiency scores at once, and it is the only work listed in
KONTEKST that changes the verdict from 13/30 to 21/30.
