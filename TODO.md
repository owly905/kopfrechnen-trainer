# TODO – Kopfrechnen-Trainer ans Netz bringen

Deine Aufgaben, bis die App auf dem Pixel installiert ist.
(Erklärungen zu allen Befehlen: `DOKU.md`, Abschnitt „Deployment".)

## 0. Git-Identität setzen (einmalig, ca. 1 Minute)

Git weiß noch nicht, wer du bist — ohne das funktioniert kein Commit.
**Privacy-Tipp:** Nimm die GitHub-„noreply"-Adresse, dann steht deine echte
E-Mail in keinem öffentlichen Commit.

- [ ] Diesen Befehl ausführen (NAME durch deinen GitHub-Nutzernamen ersetzen):
      `git config --global user.name "NAME"`
- [ ] Und: `git config --global user.email "NAME@users.noreply.github.com"`
- [ ] Alternativ: mir deinen GitHub-Nutzernamen in den Chat schreiben —
      ich setze beide Zeilen und mache den ersten Commit gleich selbst.

## 1. GitHub-Repo anlegen (ca. 2 Minuten)

- [ ] github.com → rechts oben **+** → **New repository**
- [ ] Name: `kopfrechnen-trainer` (Empfehlung; Alternativen im Chat)
- [ ] Sichtbarkeit: **Public** — Pflicht für das kostenlose GitHub Pages
- [ ] Alle Haken weglassen (README, .gitignore, License) — liegt schon alles hier
- [ ] **Create repository**
- [ ] Die Repo-Adresse kopieren; sieht so aus:
      `https://github.com/DEIN-NAME/kopfrechnen-trainer.git`

## 2. Pushen (gemeinsam im Chat)

- [ ] Repo-Adresse in den Chat posten → ich erkläre dir `git remote add`
      und `git push` vorher Zeile für Zeile, dann tippst du sie selbst
      (Lernziel Git) oder ich führe sie aus.

## 3. GitHub Pages aktivieren (nach dem Push)

- [ ] Im Repo: **Settings** → links **Pages**
- [ ] Source: **Deploy from a branch** → Branch: `main`, Ordner: `/ (root)` → **Save**
- [ ] ~1 Minute warten, oben steht dann die URL:
      `https://DEIN-NAME.github.io/kopfrechnen-trainer/`

## 4. Auf dem Pixel installieren

- [ ] Die URL in Chrome auf dem Pixel öffnen
- [ ] Chrome-Menü (⋮ rechts oben) → **Zum Startbildschirm hinzufügen** → **Anlegen**
- [ ] Offline-Test: Flugmodus an → App vom Startbildschirm starten → muss laden

## 5. Verdrahten (optional, sag einfach Bescheid)

- [ ] Link zur App in `Kopfrechnen.md` eintragen (macht der Assistent)
- [ ] Tägliche 10–15 Minuten laut Trainingsvertrag einplanen
