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
- **Im Film spielt nur das 3D-MOJI.** Das flache aus der App (Exportseite, Unterschrift, Blatt) blendet
  `aufnahme.js` aus, sonst wären zwei zu sehen.
- Blender hört selten einmal ohne Bild und ohne Fehler auf. Die Skripte starten dann von selbst neu und
  holen nur die fehlenden Bilder.
- `pdf_bild.js` rastert das Arbeitszeitblatt scharf auf. `sips` kann das nur grob.
- Die Kapitel stehen als `K1, K2, K3, ENDE` in `szene.py` und `schirm.py`. Die Website braucht
  dieselben Zahlen (`KAP`, `ENDE` in `../website/index.html`), sonst laufen die Wörter daneben.
- `arbeit/` ist Zwischenablage (rund 2 GB) und liegt nicht im Repo.

# Die Karten unter dem Film

Sechs Clips zu je 5 Sekunden (150 Bilder, laufen nahtlos im Kreis), dazu je ein Standbild:
`sicher`, `plan`, `urlaub`, `blatt`, `buero`, `team`. In jedem Clip verlässt genau ein Ding das Telefon.

```
./karten.sh aufnahme            # Standbilder der echten App und das Arbeitszeitblatt
./karten.sh bilder [karte…]     # 3D rechnen, rund 10 Minuten je Karte; fertige Bilder bleiben liegen
./karten.sh schnitt [karte…]    # Farbgrund, quer und hoch, nach ../website/karten/
```

- Anders als beim Film wird jedes Bild nur **einmal** gerechnet: quadratisch und freigestellt.
  `karten_setzen.py` setzt es quer nach rechts und hoch nach unten auf den Farbgrund.
- Bewegt wird in `karten.py`. Telefon und MOJI liest es aus `szene.py`, damit sie überall gleich aussehen.
  Dort die Überschriften `# ───────── Telefon`, `MOJI`, `Hilfen` und `Rendern` nicht umbenennen.
- Eine Bewegung schnell ansehen: `BILDER="0 30 60 90 120" blender -b -P karten.py -- plan /tmp/probe 6 28`.
- Das Team ist erfunden, die Profilbilder sind die aus der App (Eisbär 14, Waschbär 18, Hai 80,
  Roter Panda 82, Flamingo 98). Firmenlogos von Kunden blendet `karten-aufnahme.js` aus.
- Die Texte stehen in `../website/index.html`. Auf der Sicherheitskarte steht mit Absicht „Datenschutz nach DSGVO“
  und nicht „DSGVO-konform“ (Marco, 26.12.2026): dafür fehlen noch die Verträge zur Auftragsverarbeitung.
