# Vitez Vault

Deine Pokémon-Sammler-App (Web-App fürs iPhone): Kartensuche in Deutsch, Englisch und Japanisch, Scan, Sammlung, Wunschliste mit Preisalarm, Cardmarket-Preise mit Verlauf, Binder nach Farben, Pokédex, Release-Kalender, Trends und Grading-Rechner.

## Online stellen mit GitHub Pages (einmalig, ca. 10 Minuten)

1. Auf github.com kostenlos anmelden und ein neues Repository anlegen, z. B. `vitez-vault` (Public).
2. „uploading an existing file“ wählen und den **Inhalt** dieses Ordners hochladen (index.html, manifest.json, die Icons, die Ordner `data` und `scripts`). → „Commit changes“.
3. Den Ordner `.github` sieht man im Mac-Finder nicht (versteckt). Deshalb im Repository: **Add file → Create new file**, als Namen `.github/workflows/preise.yml` eintippen und den Inhalt der Datei `preise.yml` (liegt sichtbar in diesem Ordner) hineinkopieren. → „Commit changes“.
4. **Settings → Pages**: Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save. Nach 1–2 Minuten steht oben die Adresse, z. B. `https://DEINNAME.github.io/vitez-vault/`.
5. **Actions** → „Japanische Cardmarket-Preise“ → „Run workflow“. Danach läuft das jeden Morgen automatisch.
6. Adresse auf dem iPhone in Safari öffnen → Teilen → Zum Home-Bildschirm.

## Woher die Daten kommen
- Karten, Sets, Bilder und Cardmarket-Preise (DE/EN): TCGdex-API, live.
- Japanische Cardmarket-Preise: täglich per GitHub Actions aus Cardmarkets öffentlicher Preisliste (`price_guide_6.json`) und den Cardmarket-IDs aus `tcgdex/cards-database` → `data/jp-prices.json`.
- Deine Sammlung bleibt nur auf deinem Gerät (Backup-Export auf der Startseite).
