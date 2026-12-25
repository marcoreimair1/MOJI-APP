# Der Film auf der Website

19 Sekunden, 582 Bilder, zwei Formate (`quer` für den Rechner, `hoch` fürs Handy), ohne Ton.
Nichts davon ist gestellt: `aufnahme.js` bedient die echte App in einem unsichtbaren Chrome und
schneidet sie Bild für Bild mit, `szene.py` legt diese Bilder in Blender auf ein 3D-Telefon,
MOJI hüpft auf die Stellen, die wirklich angetippt werden.

```
./film.sh alles       # alles neu, rund anderthalb Stunden auf einem M1 Pro
./film.sh aufnahme    # nur die App neu abfilmen (nach Änderungen an der Oberfläche)
./film.sh bilder      # nur 3D rechnen — fertige Bilder bleiben liegen, zum Neurechnen löschen
./film.sh schnitt     # nur zusammensetzen und nach ../website/ schreiben
```

Gebraucht werden Blender 4.x oder neuer, Google Chrome, Node, ffmpeg und Python mit Pillow, numpy und scipy.

- **Personen und Firma sind erfunden** (Mia Sommer, Café Mochi GmbH, Oktober 2027). `kopie.py` macht
  dafür eine Kopie der App ohne Cloud-Zugang. Keine echten Namen und keine Kundenfirma in den Film.
- Die Kapitel stehen als `K1, K2, K3, ENDE` in `szene.py` und `schirm.py`. Die Website braucht
  dieselben Zahlen (`KAP`, `ENDE` in `../website/index.html`), sonst laufen die Wörter daneben.
- `arbeit/` ist Zwischenablage (rund 2 GB) und liegt nicht im Repo.
