# Context for all "konkurs-ai" tasks (AI awards second opinion)

## The app (OEST)
- Offline Android app (Ionic + Vue, Capacitor) used daily by one building maintenance engineer in the UK (facilities management, three buildings: Tower A, Tower B, Pavilion).
- He dictates short, loose notes in Polish. Parakeet TDT 0.6B (Polish, on-device) turns speech into text.
- Gemma 4 E4B (on-device, LiteRT-LM, Pixel 8 Pro) rewrites the notes as professional English engineering text. One "agent" per field: Summary, Description, work done, parts, inspection note, recommendation. Each agent works only on the engineer's original note, never on another agent's output.
- Rule: the model must never add facts. The engineer approves or edits every text before it is used.
- Gemma also reads photos of handwritten measurement sheets (pH, bromine, temperature) into numbers.
- Reports (Word/PDF) and job updates go to the client's CAFM system (Vantify). Job workflow (creating and routing jobs) is already done by the CAFM, so it is NOT our selling point.
- Today the text feature is "good enough for daily use", not polished. No measurements exist yet.

## Goal
Enter UK AI awards with this app:
- The AI Awards (theaiawards.co.uk). Deadline 22 March 2027. Entry = project summary (max 100 words) + text (max 2000 words) per category + up to 5 evidence files (jpg/png/pdf/doc, 1.5 MB each). Paid entry. Judged anonymously; minimum 17/30 to reach the final.
- Computing AI and Software Development Awards 2027. Deadline 15 January 2027 (probably too early for a real upgrade). Free. Categories: Best User-Facing AI Application, Innovation of the Year, Edge/IoT Software Project. Needs measurable outcomes; marketing language = disqualification.
- Neither competition asks for source code. Source code stays private.

## Main angle (decided by the engineer)
Many engineers in UK facilities management do not speak English as their first language. They are strong in the trade, but writing English reports costs them time and quality. The app turns native-language dictation into accurate English engineering records, offline, with the engineer in control. The entry must show what only AI can do, with hard numbers.

## Ideas already proposed (judge them, do not just repeat them)
1. Claude writes a few hundred example pairs "Polish dictation -> model English record"; the engineer approves or corrects them; Gemma gets a light fine-tune (LoRA) on them, so the small offline model gets closer to a large model.
2. Better per-field examples (few-shot) inside each agent prompt.
3. Fact guard in code (not in the model): numbers, devices and locations are highlighted and linked to the source words; any fact not in the dictation blocks approval.
4. Trade dictionary that learns from the engineer's corrections (e.g. "insulator" -> "isolator").
5. The AI asks follow-up questions when key information is missing ("leak - from the valve or the joint?").
6. Photo + follow-up questions -> full description (the model recognises the object type, picks the right questions from the engineer's own form, pre-fills what it can read from the photo, e.g. extinguisher label and gauge).
7. End-of-day handover note for whoever works the next day: completed inspections, problems, open jobs, plus insights across time (repeated faults in one room, trends), next-day plan, calendar reminders after approval; can be printed.
8. Same pipeline for other native languages (speech recognition is Polish-only today).
9. Measurement plan: 30-50 real anonymised dictations; compare plain translator vs Gemma vs hand-written; automatic fact check; blind 1-5 rating by a native-speaker engineer; time from dictation to approved text; % approved without edits.

## Limits
- One person builds this in spare time with AI help (Claude, local Qwen). Phone: Pixel 8 Pro. PC with local GPU (Ollama).
- No client data, job numbers or client logos may appear in the entry.
