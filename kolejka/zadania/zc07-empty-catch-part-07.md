# Task zc07 (Grzegorz 15/12/2026: fix the code first, then switch on the empty catch check): empty catch blocks, part 7 of 11

Needs zc06.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`
- `inspekcje/i-start.js`
- `inspekcje/i-szkic.js`
- `inspekcje/i-zapis-zdjec.js`
- `inspekcje/i-zbiorcze.js`
- `inspekcje/index.html`
- `inspekcje/przywroc.js`
- `inspekcje/tytul-etap.js`

## Change / create
- `inspekcje/i-start.js`
- `inspekcje/i-szkic.js`
- `inspekcje/i-zapis-zdjec.js`
- `inspekcje/i-zbiorcze.js`
- `inspekcje/index.html`
- `inspekcje/przywroc.js`
- `inspekcje/tytul-etap.js`

## What to do
- Go through each listed file in turn: `inspekcje/i-start.js`, `inspekcje/i-szkic.js`, `inspekcje/i-zapis-zdjec.js`, `inspekcje/i-zbiorcze.js`, `inspekcje/index.html`, `inspekcje/przywroc.js`, `inspekcje/tytul-etap.js`.
- This prepares item 4 of `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`. A later task adds a check that fails on every empty `catch` with no reason, so each one in these files gets fixed or marked now.
- In the files listed, find every empty catch: `catch {}`, `catch (e) {}`, `.catch(function () {})`, `.catch(() => {})`, and `.catch(() => null)` or `.catch(() => 0)` that hide a failure.
- For each one decide:
- The person should know (a save, a send, an upload, a sync, a read that fills the screen failed): show the error the way the same file already shows errors (for example `OESTBledy`, a toast or a message the file already uses), or rethrow so the caller shows it. Keep the same Polish and English wording style as the file.
- The silence is deliberate (best-effort cleanup, an optional feature probe, a value that has a safe default): keep the behaviour and put the comment `// blad-ok: <reason in a few English words>` on the same line as the catch.
- When unsure, use `// blad-ok:` with the reason. Never change what the code does on the success path. Change nothing else in these files.
- Inside a `.vue` template or HTML attribute where a `//` comment is not possible, use `/* blad-ok: reason */`.
- At the end write in one sentence how many you fixed and how many you marked.

## Done when
- No empty catch without a `blad-ok` comment is left in the listed files.
- Run before finishing: `npm --prefix app test` (all app tests pass).
