"""OEST gate (Grzegorz 15/12/2026): a queue task may not change the queue profile, the queue folder,
app/package.json or the 6 process tests. Since 16/12/2026 (Grzegorz: "Zgadzam się na wszystko") the quality gate,
CI and the language check are open to tasks that name them; PROJECT-RULES.md says they may only get stricter. Run by the queue as gate_command with the task id.
Exit 1 = the task is rejected before the model starts. Changing this list needs Grzegorz's OK."""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHRONIONE_FOLDERY = ["kolejka/"]
CHRONIONE_PLIKI = {
    "kolejka-profil.json", "app/package.json",
    "app/tests/report-template.test.cjs", "app/tests/raporty-wysylka.test.cjs", "app/tests/raporty.test.cjs",
    "app/tests/wysylka-kolejka.test.cjs", "app/tests/flush.test.cjs", "app/tests/zdjecia.test.cjs",
}
# Zgoda Grzegorza 20/12/2026 19:54, tylko ten raz: dys03 = sama sciezka folderu („Tak, tylko ścieżkę, ten raz”),
# dys06 = sama czesc o kasowaniu zdjec z Dysku („co do zdjęć to póki co tak”). Po zakonczeniu serii dys usunac ten wyjatek.
WYJATKI = {
    "dys03": {"app/tests/raporty.test.cjs", "app/tests/raporty-wysylka.test.cjs"},
    "dys06": {"app/tests/zdjecia.test.cjs"},
}

def main(tid):
    zad = sorted((ROOT / "kolejka" / "zadania").glob(f"{tid}-*.md"))
    if len(zad) != 1:
        print(f"OEST gate: task file for {tid} not found"); return 1
    t = zad[0].read_text(encoding="utf-8")
    m = re.search(r"## Change / create\n(.*?)\n## ", t, re.S)
    pliki = re.findall(r"`([^`]+)`", m.group(1) if m else "")
    zle = [p for p in pliki if p.replace("\\", "/") in CHRONIONE_PLIKI - WYJATKI.get(tid, set())
           or any(p.replace("\\", "/").startswith(f) for f in CHRONIONE_FOLDERY)]
    if zle:
        print("OEST gate: protected files in the Change list: " + ", ".join(zle)); return 1
    print("OEST gate: OK"); return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else ""))
