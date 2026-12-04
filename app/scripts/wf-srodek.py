# Środek basic form Water Feature Checks (Grzegorz 04/12/2026: „w raporcie tabela tydzień × pytania i zdjęcie kartki”): ten sam styl co grupy
# (granatowy pasek, linie, szara ramka na dole ramki), w środku tabela: kolumna Date + 7 kolumn kartki (bez Back Wash i Engineer Name), wiersz na dzień.
# Ramka = moduly/wzory/basic.docx (apka wkłada środek przy raporcie, OESTWzory.bajty('wf-basic')); dane robi OESTFlush.tabela() (inspekcje/flush.js).
# Nawiasy: {nazwa} pasek z tygodniem; {h1}…{h7} nagłówki kolumn (z app/www/ppm.js, jedno źródło nazw); {#dni}{data} {k1}…{k7}{/dni} wiersz na dzień;
# DOL_RAMKI; {#szare}{tekst}{/szare} akapity szarej ramki (podsumowanie, notatki).
# Styl TYLKO z app/scripts/wzory_styl.py. Uruchom: python3 app/scripts/wf-srodek.py   (potrzebne: python-docx)
import os, sys
from docx.shared import Pt, Cm
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wzory_styl as S

KOLUMNY = 7
DATA_CM = 2.0  # kolumna Date; reszta szerokości po równo na kolumny kartki

def build(out):
    d, add = S.srodek()
    add(S.spacer())
    t = d.add_table(rows=3, cols=KOLUMNY + 1); S.borders(t, 4, S.LINE)
    S.pasek(t, "{nazwa}")
    h = t.rows[1].cells
    for k, c in enumerate(h):
        S.shade(c, S.GRAY)
        S.run(S.par(c, WD_ALIGN_PARAGRAPH.CENTER), "Date" if k == 0 else "{h%d}" % k, 8, True)
    w = t.rows[2].cells
    S.run(S.par(w[0], WD_ALIGN_PARAGRAPH.CENTER), "{#dni}{data}", 9.5)
    for k in range(1, KOLUMNY + 1):
        S.run(S.par(w[k], WD_ALIGN_PARAGRAPH.CENTER), "{k%d}" % k + ("{/dni}" if k == KOLUMNY else ""), 10)
    t.autofit = False
    reszta = (S.SZEROKOSC - DATA_CM) / KOLUMNY
    for k, col in enumerate(t.columns):
        col.width = Cm(DATA_CM if k == 0 else reszta)
        for c in col.cells: c.width = Cm(DATA_CM if k == 0 else reszta)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    add(t._tbl)
    add(S.dol(d))  # szara ramka zawsze na dole ramki (Grzegorz 27/11/2026 21:45)
    t = S.szara(d, "{tekst}"); c = t.rows[0].cells[0]  # podsumowanie tygodnia i notatki przy pytaniach
    c.paragraphs[0]._p.addprevious(S.tag(d, "{#szare}")); c._tc.append(S.tag(d, "{/szare}"))
    add(t._tbl); add(S.spacer())
    d.core_properties.title = "Water Feature Checks – weekly table – basic form middle"
    d.save(out)

if __name__ == "__main__":
    build(os.path.join(S.WZORY, "wf-srodek.docx")); print("wf-srodek.docx")
