# MOJI

**Mehr Zeit fürs Wesentliche.** · Eine App von Studio MARU 丸

Arbeitszeitaufzeichnung für **Miller Optik GmbH**. Eine einzige HTML-Datei auf GitHub Pages,
Supabase in Frankfurt als Datenspeicher, gebaut fürs Handy.

**Live:** https://moji-app.at

---

## Inhalt

**Die App**

1. [Überblick](#1--überblick)
2. [Anmelden](#2--anmelden)
3. [Rechnen](#3--rechnen)
4. [PDF-Export](#4--pdf-export)
5. [Mitgliedschaft und Stufen](#5--mitgliedschaft-und-stufen)
6. [Bedienung in Kurzform](#6--bedienung-in-kurzform)

**Technik und Betrieb**

7. [Wo die Daten liegen](#7--wo-die-daten-liegen)
8. [Veröffentlichen und Versionen](#8--veröffentlichen-und-versionen)
9. [Domain und DNS](#9--domain-und-dns)
10. [Datenschutz](#10--datenschutz)

**Einrichtung** *(einmalig, größtenteils erledigt)*

11. [Supabase-Projekt und Datenbank](#11--supabase-projekt-und-datenbank)
12. [Mailversand über Resend](#12--mailversand-über-resend-erledigt)
13. [Mailvorlagen und Code](#13--mailvorlagen-und-code-erledigt)
14. [Passkeys](#14--passkeys-erledigt)
15. [Monats-Erinnerung automatisch verschicken](#15--monats-erinnerung-automatisch-verschicken) *(läuft)*
16. [Mitarbeiter aufnehmen und Konten verwalten](#16--mitarbeiter-aufnehmen-und-konten-verwalten)

**Anhang**

17. [Dateien im Projekt](#17--dateien-im-projekt)
18. [Offene Punkte](#18--offene-punkte)
19. [Übergabe an einen anderen Rechner oder Account](#19--übergabe-an-einen-anderen-rechner-oder-account)

---

# Die App

## 1 · Überblick

MOJI ist eine reine Frontend-App: `index.html` enthält Aufbau, Gestaltung und Logik in einer
Datei, ohne Bauschritt. Wer die Datei hochlädt, hat veröffentlicht.

Die App läuft auch ohne Internet weiter — die Daten liegen zusätzlich im Browser. Ohne
Zugangsdaten im Block `CLOUD` arbeitet MOJI rein lokal, ganz ohne Konto.

Bewusst nur für Hochformat am Handy gebaut. Am Rechner erscheint immer die Website;
`?desktop=1` umgeht das für Tests.

### Website und Weiche *(25. Dezember 2026)*

Marcos Vorgabe: am Rechner immer die Website, am Handy immer die normale Anmeldung mit einem
Knopf oben links zur Website. Wenig Text, dafür ein 3D-Film, der zeigt, wie leicht es geht.

| Adresse | Was |
|---|---|
| `moji-app.at` | am Handy die App, am Rechner Weiterleitung zu `website/` |
| `moji-app.at/website/` | die Website: Film, QR-Code, Fußzeile |
| `moji-app.at/impressum/`, `/datenschutz/` | Rechtliches, von jeder Seite aus erreichbar |

**Die Weiche** (`MOJI_GERAET`) ist das erste Skript in `index.html`, noch vor dem Stil. Telefone
und Tablets bekommen immer die App, ein Gerät mit Maus immer die Website, ganz gleich wie groß das
Fenster ist (`darfRein()`). Weiter geht es mit `location.replace('website/')`, von der App ist dabei
nichts zu sehen. Aus der Adresse geht nichts mit, denn ein Anmeldelink trägt dort sein Zeichen. Die
frühere Hinweisseite mit QR-Code (`#deskgate`) ist damit entfallen, ebenso die Ausnahme für schmale
Fenster: wer die App am Rechner sehen will, hängt `?desktop=1` an.

**Die Website** besteht aus drei Bildschirmen. Oben läuft der Film im Vollbild, dazu je ein Wort:
*Tippen. Signieren. Fertig.* Wort und Balken folgen der Uhr des Films (`KAP`, `ENDE` in
`website/index.html`); ein Tipp auf einen Balken springt dorthin, daneben sitzt die Pause. Darunter
sechs Karten zum Wischen, zuletzt der QR-Code, am Handy stattdessen *MOJI öffnen*. Am Handy laufen
die hohen Fassungen von Film und Karten.

- **Die Kopfleiste** steht auf allen drei Seiten fest und geht beim Scrollen mit. Ganz oben liegt sie
  frei auf dem Film, danach bekommt sie Glas (`animation-timeline:scroll()`); Browser, die das nicht
  kennen, etwa Safari unter iOS 18, zeigen das Glas immer. Am Handy steht das Wort zum Film klein und
  mittig darunter: groß und linksbündig stieß es sich mit dem Schriftzug (Marco, 25.12.2026).
- **Die Karten** *(26. Dezember 2026)* zeigen, warum MOJI so leicht geht: Sicherheit, Plan, Urlaub, Blatt,
  Büro, Team, in dieser Reihenfolge (Marco wollte die Sicherheit ganz vorne). Jede hat einen 3D-Clip
  von 5 Sekunden, einen Satz und hinter dem Plus drei Einzelheiten. Es spielt nur die mittlere Karte,
  die nächste lädt vor; nach zwei Durchläufen geht es von selbst weiter, außer bei Pause oder offenem
  Plus. Geladen wird erst, wenn die Karten in die Nähe kommen. Versprochen wird nur, was die App kann:
  nicht „rechtssicher“, nicht „alles in der EU“ (die Post ans Büro läuft über Resend in den USA).
- **Das Logo ist das 2D-Original**, `website/moji.webp`, Byte für Byte `LOGO_MOJI` aus der App.
  Gerendert ist MOJI nur im Film und in den Karten.
- **Nur hell**, mit Absicht: der Film ist auf hellem Grund gerendert.
- **Kein fremder Dienst, keine Cookies, keine Messung.** Dieselbe Sicherheitsregel wie in der App.
- Mit *prefers-reduced-motion* starten Film und Karten nicht von selbst, das Standbild bleibt.
- **Der Film** entsteht aus der echten App, siehe [`film/LIESMICH.md`](film/LIESMICH.md). Person und
  Firma darin sind erfunden. Ändert sich die Oberfläche sichtbar, gehört er neu gerechnet.

---

## 2 · Anmelden

Seit 14. September 2026 ist der ganze Weg von der ersten Sekunde bis zum Kalender neu.
Vorher standen vor der Anmeldung fünf Musterbilder mit drei Absätzen Erklärung, danach ein
Funnel aus fünf Seiten und am Ende eine Schlussseite mit A4-Vorschau und Kartenkarussell.
Angemeldet hat das niemanden, geblättert schon. Am 25. Dezember 2026 wurde alles **nach** der
Anmeldung noch einmal neu gebaut: eine Bühne für jede Frage, und die Arbeitszeiten samt Turnus in
Alltagssprache (→ *Der Weg*, *Die Arbeitszeiten*).

### Der Einstieg

Nach dem Vorspann steht ein Bildschirm mit **einer Zeile und zwei Knöpfen**:

| Wo | Was |
|---|---|
| oben links | **Website** — führt zur Website, dort führt *Zur App* zurück |
| oben rechts | **Sonne oder Mond** — die Fassung, die gerade läuft. Ein Tipp legt sie um |
| Mitte | der Schriftzug, der sich selbst schreibt (siehe unten) |
| unten, in einer Schale | **Mit Face ID anmelden** (nur wenn das Gerät Passkeys kann) und **Anmelden oder registrieren** |

#### Der Schriftzug, der sich selbst schreibt

In der Mitte steht zuerst **nur das Männchen** — dasselbe freigestellte Bild, das beim Osterei
am Schriftzug vorbeischaut (`LOGO_MOJI`, → *Das Osterei*). Dann schieben sich die Buchstaben
einer nach dem anderen darunter hervor und das Männchen nach rechts; es wackelt, schiebt sich
wieder darüber, kurze Pause — und beim nächsten Durchgang steht dort dasselbe Wort auf
Japanisch: **文字**, gelesen *moji*, heißt Schriftzeichen. Die Schleife endet nie.

Technisch wachsen die Buchstaben aus `width:0` heraus; weil die Zeile zentriert ist, rückt das
Männchen dabei mit. Eine Überblendung von `width:0` auf `width:auto` kennt CSS nicht, also misst
`msBau()` jede Breite einmal in JS — und zwar erst nach `document.fonts.ready`, sonst stünden
dort die Maße der Ersatzschrift.

**Ein Klopfer je Buchstabe**, wie in großen Apps. Zwei Einschränkungen, beide unvermeidlich:

- **Am iPhone bleibt es still.** Safari kennt `navigator.vibrate` nicht, in keiner Version. Die
  ChatGPT-App kann das, weil sie eine native App ist — eine Webseite auf iOS kann es nicht.
  Am Android-Telefon klopft es
- **Chrome verwirft den Aufruf**, solange die Seite nicht wenigstens einmal berührt wurde.
  Beim allerersten Bildschirm ist es also still, danach nicht mehr

Geklopft wird nur in den **ersten beiden Durchgängen** (`MS_KLOPF_RUNDEN`). Die Bewegung läuft
weiter, das Klopfen nicht: ein Telefon, das auf einem offenen Bildschirm endlos weiterbrummt,
wäre keine Spielerei mehr. Im Hintergrund (`visibilitychange`) ruht die Schleife ganz, und wer
*prefers-reduced-motion* gesetzt hat, bekommt den Schriftzug einmal fertig hingestellt.

Der Fassungsschalter sitzt dort, wo in gängigen Anmeldefenstern das Schließkreuz sitzt. Er
läuft über dieselbe Routine wie der Schalter im Profilmenü und **lädt die Seite neu**
(→ [Hell und Dunkel umschalten](#hell-und-dunkel-umschalten)). Wer hier umlegt, ist noch
niemand — die Wahl liegt deshalb vorerst nur im Gerät. Sie wandert ins Profil, sobald eines da
ist: `erscheinungUmschalten()` legt sie ohne angemeldetes Profil in `sessionStorage` unter
`moji.fassung.wahl`, `erscheinungAusProfil()` holt sie beim ersten Profil heraus und verbraucht
den Vermerk. So gilt, was man gerade getroffen hat, und nicht der Stand aus einer früheren
Sitzung.

**Face ID** führt direkt in `signInWithPasskey()` — die Abfrage kommt vom Gerät, MOJI sieht
davon nur das Ergebnis. Geht es schief, steht der Grund über den Knöpfen.

### Die zwei Blätter

**Anmelden oder registrieren** legt ein Blatt über den Einstieg: das Männchen, Überschrift,
E-Mail-Feld, *Weiter*. Oben liegt ein Griff — **beide Blätter lassen sich nach unten
wegschieben**, mit derselben Mechanik wie alle Blätter der App (`wireSheetDrag()`, das dafür
jetzt auch andere Klassennamen als `.sheet-card` annimmt). Das Schließkreuz bleibt daneben.

**Wie es sich bewegt** (überarbeitet am 14. September 2026):

| | |
|---|---|
| aufziehen | die Karte kommt **ganz von unten** herauf (`translateY(100%)`, 0,46 s), nicht mehr mit einem Sprung um 52 px |
| dahinter | der Einstieg **tritt zurück**: `body.blattoffen` schrumpft ihn auf 93 % und nimmt Deckkraft — dieselbe Tiefe wie bei einer Karte über einer anderen |
| Adresse → Code | die Karte **bleibt stehen**, nur der Inhalt blättert weiter (`.weiter`). Beide Karten sind gleich gebaut, man sieht also nur den Wechsel darin — kein zweites Aufziehen |
| zurück bei einem Fehler | dasselbe in die andere Richtung (`.rueck`) |
| zugehen | **geht auch wieder** (`.raus`, 0,32 s). Vorher verschwand das Blatt einfach |

Wurde die Karte mit dem Finger hinuntergeschoben, hat sie ihren Weg schon hinter sich — dann
läuft die Schließbewegung nicht noch einmal (`blattZu(id, sofort)`). Keine zweite Option, keine Trennlinie mit „oder" — beide Wege schickten
ohnehin dieselbe Mail, und Supabase legt beim ersten Mal selbst ein Konto an.

Ein Tipp auf *Weiter* schaltet **sofort** auf das zweite Blatt, noch bevor die Mail raus ist.
Das ist Absicht: am iPhone fährt die Tastatur nur dann mit hoch, wenn der Fokus **in derselben
Geste** gesetzt wird. Wartet man erst auf die Antwort des Servers, ist die Geste verbraucht und
die Tastatur fällt zu. Geht das Senden schief, kommt man zurück aufs erste Blatt und liest dort,
warum.

Auf dem zweiten Blatt steht der Code aus der Mail. **Erneut senden ist danach 60 Sekunden
gesperrt** und zählt die Sekunden herunter; jeder Versand — auch der erste — setzt die Sperre
neu. Supabase wehrt sich gegen zu viele Anfragen von selbst, mit einem Fehler; schöner ist es,
wenn der Knopf gar nicht erst mitspielt.

**Und darunter steht der Spam-Hinweis** (seit 15. September 2026): *Nichts angekommen? Schau
bitte auch im Spam-Ordner nach.* Mails von einem neuen Absender landen dort oft beim ersten Mal,
und wer das nicht weiß, hält die Anmeldung für kaputt. Er steht **zwischen Eingabe und „erneut
senden"** — davor wäre er Beiwerk, das man überliest, danach fände ihn niemand mehr. Leiser
gesetzt als die Unterzeile, weil er eine Fußnote für den Fehlerfall ist und kein Teil der
Anweisung.

In der Mail stehen weiterhin ein Link **und** ein Code. Der Code ist der wichtigere: wer MOJI
vom iPhone-Startbildschirm öffnet, kann den Link nicht nutzen, weil er in Safari landet und eine
Startbildschirm-App auf iOS einen eigenen Speicher hat.

### Danach: bekannt oder neu

Nach dem Code entscheidet der Datensatz in der Cloud, nicht die App:

- **Datensatz da** → der Gruß *Hallo …* und der Kalender
- **kein Datensatz** → der Funnel

### Der Weg — eine Bühne, eine Frage je Bild *(25. Dezember 2026)*

Neu gebaut, weil viele beim ersten Eintragen der Dienstzeiten falsch lagen, vor allem beim
Turnus. Vorher waren es vier Schritte mit Schaltern, danach ein eigener Assistent mit
Sprechblase; die einmaligen Nachfragen hatten zwei weitere Bauformen. Jetzt steht alles auf
**derselben Bühne** (`.view.fn`): MOJI, eine Frage, eine Antwort, unten höchstens zwei Knöpfe.

Oben rollt die grüne Kugel aus MOJIs Gesicht den Weg entlang zu einem Bubble Tea, in den Perle
um Perle fällt. Vorwärts rollt sie nie zurück, auch wenn der Weg länger wird, weil jemand
Wechselwochen gewählt hat (`fnWegMalen()`). Eine Zahl *Schritt n von 4* gibt es nicht mehr.

| Schritt | Frage | Antwort |
|---|---|---|
| `hallo` | Hi, ich bin MOJI! | *Los geht’s* |
| `name` | Wie heißt du? (wird zu *Hi Anna!*) | zwei Felder |
| `geb` | Wann hast du Geburtstag? | drei Felder; vollständig geht es von selbst weiter, und MOJI trägt einen Partyhut |
| `mail` | Soll ich dich erinnern? | *Ja, gern* / *Nein, danke* |
| `face` | Nächstes Mal mit Face ID? | *Einrichten* / *Später* |
| `plan` | Jetzt deine Arbeitszeiten | *Los geht’s* / *Später* |
| … | die Arbeitszeiten, siehe unten | |
| `fertig` | Fertig, Anna! | *Zum Kalender* |

Was das Gerät oder das Konto nicht hergibt, wird nicht gefragt (`fnListe()`): ohne Konto keine
Erinnerung, ohne Passkey-Unterstützung kein Face ID.

**Die Erinnerung ist eine echte Frage.** Vom 27. September bis 25. Dezember 2026 war sie für neue
Konten vorab eingeschaltet. Jetzt ist `OB.mailOk` so lange `null`, bis jemand antwortet; erst
eine Antwort setzt `mailGefragt`, auch ein Nein. Wer nicht geantwortet hat, bekommt später
`#v-erinask`.

***Später* bei den Arbeitszeiten** heißt: es gilt die Vorgabe (Montag bis Freitag 08:00–12:00 und
13:00–17:00, Samstag 08:00–12:00). Die Willkommensnachricht im Postfach sagt das dazu und nennt
den Ort, an dem man es ändert (`OB.planSpaeter`).

**Hell oder dunkel bleibt.** Ein neues Profil übernimmt die Fassung, in der der Weg gerade stand.
Vorher wurde es am Ende hell, auch wenn das Gerät dunkel war.

**MOJI** ist hier gezeichnet (`mjBild()`), nicht als Bild eingesetzt: es blinzelt, atmet, schaut zu
dem, was man antippt (`mjSchau()`), und hält je Frage etwas Passendes (`data-pose`: Brief, Schlüssel,
Kalender, Uhr, Tee, Hut, Schlafen, Jubel). Mit *Bewegung reduzieren* steht alles still da.

### Die Arbeitszeiten — so, wie man es erzählt

Bis 25. Dezember 2026 fragte der Assistent jeden Tag einzeln ab, mit Vormittag und Nachmittag,
Schaltern und vier Rädern, und das für jede Woche des Turnus. Jetzt fragt MOJI, wie Leute reden:
*Montag bis Freitag, acht bis fünf, eine Stunde Mittag.* **Gerechnet und gespeichert wird nichts
anders**, am Ende steht dieselbe `sched`-Struktur (`zaCfg()` übersetzt, `zaUebernehmen()` schreibt).

| Schritt | Was passiert |
|---|---|
| `gleich` | *Ist jede Woche gleich?* Zwei Karten mit gezeichneten Wochen. Das Wort Turnus kommt nicht vor |
| `takt` | nur bei *Nein, wechselt*: 2, 3 oder 4 Wochen |
| `tage:w` | sechs runde Tage zum Antippen, dazu *Mo – Fr* und *Mo – Sa*. Bei Wechselwochen auch *Da hab ich frei* für eine ganze Woche |
| `zeit:w:w` | *Von wann bis wann?* zwei Räder für alle Tage unter der Woche; der Balken darüber zeigt den Tag, MOJIs Uhr geht mit |
| `pause:w:w` | *Und deine Pause?* oder *Keine Pause*. Bis fünf Stunden wird nicht gefragt |
| `zeit:w:s` | der Samstag bekommt seine eigene Frage, weil er im Handel fast immer kürzer ist |
| `check:w` | *Passt das so?* Die Woche als Balken. Ein Tag ist anders? Antippen, dann öffnet `tag:w:d` nur diesen Tag |
| `folge` | nur bei Wechselwochen, siehe unten |

**Der Turnus mit echtem Datum.** Die Wochen heißen nicht *Woche 1* und *Woche 2*, sondern **Diese
Woche** und **Nächste Woche**, mit Datum darunter und derselben Farbe wie im Kalender. Am
Wochenende beginnt die Zählung mit dem kommenden Montag (`zaBezugMontag()`). Zum Schluss stehen
die nächsten Wochen untereinander, und MOJI fragt *Stimmt die Reihenfolge?* Ist sie verdreht,
genügt **ein Tipp auf *Wochen tauschen*** (bei drei oder vier: *Um eine Woche verschieben*). Das
ändert nur `ZA.dreh` und damit den Versatz, nicht die Wochen selbst.

Jede weitere Woche fängt mit den Uhrzeiten der Woche davor an: meistens wechseln die Tage, nicht
die Zeiten. Wer zurückgeht, findet seine eigenen Antworten vor.

Eine Pause ist nie erfunden: MOJI schlägt sie am Rad vor, eingetragen wird sie erst mit *Weiter*.
Fehlt sie bei mehr als sechs Stunden, steht auf der Übersicht ein Hinweis, gesperrt wird nichts.
Ein langer Tag ohne Pause wird bei 12 Uhr in zwei Abschnitte geteilt, damit sich später ein halber
Urlaubstag eintragen lässt; an den Stunden ändert das keine Minute.

**Die Räder** sind dieselben wie im Profilmenü (`radBau()`), im Viertelstundentakt von 04:00 bis
23:45. Zwei Dinge daran waren einmal am echten Gerät kaputt: ohne `touch-action:pan-y` rutschte der
Finger seitlich weg, und solange das Rad sich selbst einstellt, darf es nicht zuhören, sonst
schrieb es 04:00 in den Plan.

**Aussteigen** geht über das Kreuz oben rechts, das es nur bei den Arbeitszeiten gibt. Gefragt wird
trotzdem. Wer bestätigt, landet auf demselben Weg wie bei *Später*.

### Tastatur und iPhone

- Fährt die Tastatur hoch, nimmt die Bühne genau die Höhe darüber (`fnHoehe()`, `--fn-h`), der
  Knopf steht also immer sichtbar über der Tastatur. Auf kleinen Geräten rücken die Felder zusammen
  (`body.eng`).
- **Safari verschiebt beim Antippen eines Felds nicht die Seite, sondern den sichtbaren Ausschnitt**
  (am iPhone 16 Pro um 31 Punkte). `scrollTo(0, 0)` hilft dagegen nicht, der Kopf blieb
  angeschnitten. Darum geht die Bühne mit (`fnHoch()`, `--fn-o` aus `visualViewport.pageTop`).
- Safari verteilt eine Überschrift mit `text-wrap:balance` falsch, solange die einzeln
  hereinkommenden Wörter noch keine Breite haben. `fnAusgleich()` stößt es danach neu an.

### Dienstzeiten später bearbeiten

Im Profilmenü unter **Dienstzeiten bearbeiten**, seit 25. Dezember 2026 in der gemeinsamen Form der
[Unterseiten](#einstellungen-eine-form-für-alle-unterseiten-25-dezember-2026):

- **Oben die Woche in einer Zahl** (`malHrOben()`): *44 h pro Woche*, bei mehreren Wochen *h im
  Schnitt*, darunter ein Satz (`hrSatz()`), daneben MOJI mit der Uhr. Die Zahl zieht beim Verstellen mit.
- **Je Tag eine Zeile mit Zeitstrahl**: Vormittag und Nachmittag als Balken, alle Tage und Wochen im
  selben Maßstab (`hrSkala()`), darunter die Uhrzeiten, rechts die Stunden. Bei einer Woche violett,
  sonst in der Farbe der Woche (`WOCHENFARBE`).
- **Aufgeschlagen ist die laufende Woche.** *Woche 1 / Woche 2* lässt sich auch verschlossen umschalten.
- **Angetippt klappt der Tag auf** und zeigt die Räder aus dem Funnel. Nur einer ist offen; die Zeile
  darüber, Reiter und *Diese Woche* ziehen mit, ohne dass die Liste neu gebaut wird. Sonst spränge das
  Rad unter dem Finger weg.

**Sie fängt verschlossen an**, aber in voller Farbe: Wer nachsieht, was eingetragen ist, soll es lesen
können (bis 25. Dezember 2026 lag alles auf 46 % Deckkraft). Die Pille *Bearbeiten* rechts im Kopf
sperrt auf. Erst dann falten sich *Rhythmus*, *Diese Woche* und *Ganze Woche übernehmen* auf (`.unur`),
und unten stehen *Verwerfen* und *Speichern*. Ein Tipp ins Gesperrte läuft nicht ins Leere: Die Pille
wackelt kurz und zeigt so, wo es weitergeht.

**Aufgesperrt weicht die Leiste unten.** Seit 20. September 2026 steht die Leiste (Kalender,
Export, Profil) auf jeder Seite — auch hier. Sie liegt auf z-index 46, die Leiste mit *Speichern*
und *Verwerfen* auf 20: bis 2. November 2026 lag die eine genau über der anderen, und Speichern
war nicht zu treffen, auch ganz nach unten gescrollt nicht (gemeldet von Marco, der einen
Wochendreher korrigieren wollte). Jetzt setzt `hrSchloss()` beim Aufsperren `body.hrmodus`, und
die Leiste blendet aus wie beim Zeitraum und beim Unterschreiben; `go()` nimmt die Klasse beim
Verlassen wieder ab. Verschlossen steht die Leiste da, und die Seite hält unten Platz für sie
frei — vorher lag der Verlauf *Frühere Dienstzeiten* halb darunter.

**Geändert und wieder zugesperrt** bleibt es bei *Speichern* und *Verwerfen*: `hrSchloss()` blendet
die beiden erst aus, wenn der Entwurf dem gespeicherten Plan gleicht (`schedGleich`). Sonst kam
die Leiste unten zurück, und ein Tipp auf *Kalender* oder *Export* ließ die Änderung still fallen.
Hinaus geht es dann nur über *Speichern*, *Verwerfen* oder *Zurück* — und *Zurück* fragt nach.

**Nur die Woche getauscht?** Dann fragt MOJI beim Speichern nicht nach den Zeiten,
sondern *Seit wann ist die Woche so?* (`sabNurWoche()`). *Schon immer* stellt den
Rhythmus auch rückwirkend richtig, *Ab einem Datum* schlägt den Montag dieser Woche vor statt
des nächsten Monatsersten — die Karte *Diese Woche* hat ja nach ihr gefragt.

Die zwei **alten** Schlösser (`schlossHtml()`, je eines für Wochenintervall und laufende Woche)
sind damit nicht zurück: sie saßen an einzelnen Feldern und verwechselten eine Sperre mit einer
Feinjustierung. Das neue ist eines für die ganze Seite.

**Hinauswischen** geht wie im Profilmenü: nach rechts ziehen führt zurück (`wireWischRaus()`).
Wer dabei etwas geändert hat, wird gefragt — *Änderungen verwerfen?* mit *Behalten* und
*Verwerfen* —, denn ein Wisch darf keine Arbeit wegwerfen. Die Räder sind von der Geste
ausgenommen, die ziehen selbst. Wird gefragt, federt die Seite zurück, statt ganz hinauszugleiten
und einen Augenblick später wieder dazustehen (`hrGeaendert()` als drittes Argument).

> **Vom Bildschirmrand ging es nicht, behoben am 26. Dezember 2026.** *Dienstzeiten* begann 14 px
> neben dem Rand, *Meine Firma* 20 px. Wer wie am iPhone üblich ganz außen ansetzt, traf den
> leeren Streifen daneben (`.wrap`), und nichts geschah. In Chrome mit Fingerbedienung brach der
> Browser den Zug auf beiden Seiten überall ab, weil `touch-action:pan-y` fehlte. Jetzt reichen
> beide bis an den Rand und halten den Abstand **innen**. Neue Seiten außerhalb des Menüs, die
> `wireWischRaus()` benutzen, brauchen beides.

Was der gemeinsame Baustein ist: `zeitBlock(cfg, aendert)` baut einen ganzen Tag (zwei
Abschnitte plus Summe) und hängt an nichts außer dem übergebenen `cfg`. Funnel und Profilmenü
benutzen ihn beide; `renderSched()`, `openTime()` und das Zeit-Popover sind ersatzlos entfallen.

> **Sonntag kommt nicht vor.** Die Tage sind sechs, nicht sieben: `WORKDAYS` ist `[1…6]`, und
> Sonntag gilt in der ganzen App als frei — in `dayPlan()`, in `qTouched()` und auf der A4-Seite.
> Sonntagsarbeit wäre ein eigener Umbau quer durch die Rechnung, nicht eine Taste mehr.

Zum Schluss kommt das **Profilbild**, das MOJI gerade zugeteilt hat: ein grüner Punkt springt auf
und öffnet sich zum Bild, zwei feine Wellen gehen davon aus (seit 25. Dezember 2026, siehe
*Alles kommt aus einem Punkt*). Das Bild bleibt dabei das **weiche Viereck**, das es überall in
der App ist — bis 15. September 2026 wurde es hier rund (`border-radius:50%`) und war damit das
einzige runde Profilbild der App. Darüber steht *Hi Anna!* und darunter
*Willkommen bei MOJI.* Dahinter baut sich der Kalender auf und fährt herein, sobald der Gruß
sich auflöst.

> Eine erste Fassung deckte das Bild mit einem gezeichneten Haken zu — dann sah man das
> zugeteilte Motiv gar nicht, obwohl genau das der Moment dafür ist. Das Bild leitet sich aus
> Name und Geburtsdatum ab (`avZufall()`), ist also auf jedem Gerät dasselbe und lässt sich im
> Profilmenü tauschen.

**Was ersatzlos entfallen ist:** die Seite *Arbeitsort* (er steht fest und war eine Seite zum
Wegklicken), die Schlussseite mit A4-Vorschau und Kartenkarussell, und damit auch die Karte
*Aufs Handy legen*. Der Weg auf den Home-Bildschirm steht seit dem 25. Dezember 2026 im
Profilmenü unter **MOJI als App** (→ „MOJI als App" beim Profilmenü).

Die einmaligen Nachfragen `#v-pkask` und `#v-erinask` gibt es weiterhin — sie gelten
**bestehenden** Profilen, die den Funnel nie gesehen haben (→ Abschnitt 15.7). Neue Profile
beantworten beides unterwegs.

Vor dem Funnel steht seit 25. Dezember 2026 einmal `#v-zugang`: der **Einladungscode** des Teams
(→ [Abschnitt 16](#16--mitarbeiter-aufnehmen-und-konten-verwalten)). Gefragt werden nur neue
Konten. Auch ein auf dem Gerät angelegtes Profil wandert erst nach dem Code in die Cloud. Lässt
sich der Zugang gerade nicht prüfen, wartet MOJI (`#v-wait`), statt etwas anzulegen.

`#v-pkask` trägt seit 14. September 2026 dieselbe Bauform wie der Einstieg: die ganze Fläche
ohne Kopfleiste, in der Mitte Zeichen, Überschrift **Face ID jetzt einrichten** und eine Zeile,
unten der Kasten mit *Einrichten* und *Später*. Vorher standen dort Augenbraue, Fließtext, zwei
Merkzeilen in einer Karte und ein Textlink — und das Wort *Passkey*, das am Gerät niemand liest:
dort heißt es Face ID.

Seit 25. Dezember 2026 stehen **alle Einzelfragen auf derselben Bühne wie der Weg**: `#v-zugang`
(Einladungscode, acht Zellen statt eines Felds), `#v-lokal` (*Ist das dein Profil?*), `#v-pkask`,
`#v-erinask` und `#v-wait` (*Gerade keine Verbindung*, MOJI schläft). Auch die zwei Blätter der
Anmeldung tragen dieselbe MOJI-Figur.

**Passkey.** Im Profilmenü steht dafür **eine** Zeile: das Schlüsselsymbol in Normalgröße,
darunter der Zustand in Farbe.

| Farbe | Text | Ein Tipp fragt |
|---|---|---|
| grün | Anmelden ohne Code aktiv | *Passkey deaktivieren?* → Deaktivieren / Behalten |
| orange | Anmelden ohne Code – noch nicht aktiviert | *Passkey aktivieren?* → Aktivieren / Später |
| rot | Anmelden ohne Code – Problem | *Passkey neu einrichten?* → Neu versuchen / Abbrechen |

Gefragt wird in einem kleinen Balken am unteren Rand; ein Tipp daneben oder Escape schließt
ihn. Rot heißt: veraltet (Umzug), nicht abrufbar oder der letzte Versuch ist schiefgegangen —
der Grund steht im Balken. Ein Aussetzer beim Abruf lässt einen bekannten Passkey grün.
Ein Passkey gilt immer nur für **ein Gerät** und **eine Adresse**.

---

## 3 · Rechnen

- Zeiten in **15-Minuten-Schritten**, Stunden auf **0,25 h** gerundet
- **Pause** = Lücke zwischen Ende Vormittag und Beginn Nachmittag, automatisch erkannt
- **Dienstzeiten** Montag bis Samstag, Vormittag und Nachmittag einzeln abschaltbar
- **1 bis 4 Wochenintervalle.** Jede Woche hat eine eigene Farbe und einen eigenen Abschnitt,
  damit niemand versehentlich viermal Woche 1 ausfüllt. Wochenintervall und die Frage
  *welche Woche läuft gerade* sind je mit einem Schloss gesichert — zugesperrt sind die
  Knöpfe grau, offen leuchtet das Schloss gelb
- **Feiertage Österreich** werden inklusive Ostertermin selbst berechnet und überschreiben
  einen Urlaubseintrag am selben Tag
- **Getrennte Summen**: Arbeitszeit, Urlaub, Krankenstand, Feiertag, Sonstige, Gesamt
- Bei *Eigener Text* lässt sich festlegen, ob die Stunden als Arbeitszeit zählen (Schulung)
  oder nicht

### Farben, Schrift und Erscheinungsbild

MOJI trägt seit 13. September 2026 **Violett** statt Nachtblau und Gold. Die Marke ist
`#C643FE` — gemessen aus dem App-Symbol, nicht geschätzt.

**Hell ist die Vorgabe.** Für jeden, immer — nicht die Systemeinstellung. Wer im Profilmenü
unter *Erscheinungsbild* umschaltet, bekommt seine Wahl als `erscheinung` ins Profil
geschrieben und damit auf alle Geräte. Zusätzlich liegt sie unter `moji.erscheinung` im
Gerätespeicher, damit die Fassung schon beim ersten Anstrich steht — das Profil kommt erst
aus der Cloud, der Gerätespeicher ist sofort da.

**Jede Kategoriefarbe hat drei Werte**, weil sie drei Aufgaben erfüllt:

| Rolle | Token | Beispiel Urlaub hell |
|---|---|---|
| Fläche — luftig | `--c-urlaub-rgb-f` | `#F6D9AE` |
| Tinte — leuchtend | `--c-urlaub-rgb` | `#E1A01D` |
| Text — tief | `--c-urlaub-tx` | `#B07400` |

Ein dunkles Bernstein bei 13 % Deckkraft auf Weiß ergibt Schlamm, ein leuchtendes bei 34 px
Schrift nur 2,0:1 Kontrast. Deshalb drei Werte statt einem.

| Kategorie | Farbton | Dunkel | Hell |
|---|---|---|---|
| Arbeitszeit | 285° | `#A3A4AD` | `#7F7F8C` |
| Urlaub | 78° | `#F7C980` | `#E1A01D` |
| Krankenstand | 22° | `#F4A19E` | `#E54B52` |
| Feiertag | 215° | `#7ADFF7` | `#00A7CB` |
| Eigener Text | 148° | `#81C08A` | `#4EB864` |
| Zeitausgleich | 268° | `#9AB5FB` | `#4163E4` |
| **Heute** | 313° | `#C861FA` | `#9912CB` |

Gerechnet in **OKLCH**, nicht HSL: Dort heißt gleiche Helligkeit auch fürs Auge gleiche
Helligkeit. Geprüft ist dreierlei — Kontrast gegen den Untergrund, Abstand der Kategorien
untereinander (kleinster Wert 11) und Abstand zur Marke (alle ≥ 21).

Der **aktuelle Tag** trägt die Marke als atmenden Ring, 3 px bis 5 px über 6,5 Sekunden.
Er ist keine Kategorie, sondern ein Ort — *du bist hier*.

**Schriften:** `Bricolage Grotesque` für Überschriften, `Plus Jakarta Sans` für die Bedienung,
`Caveat` für die Unterschriftsleisten. Alle drei liegen als **`.woff2` im Repo**, nicht beim
Google-CDN — MOJI soll offline laufen, und es geht keine IP der Mitarbeiter an Google. Alle
sind OFL-lizenziert, Selbsthosten ist erlaubt.

Je Familie gibt es `latin` und `latin-ext`, gesteuert über `unicode-range`: Der Browser lädt
nur, was der Text wirklich braucht. Beim Aufruf der Anmeldeseite sind das drei Dateien,
nicht acht. Zusammen 313 KB, einmalig.

| Datei | Wofür |
|---|---|
| `moji-bricolage.woff2`, `-ext` | Überschriften, 300–800 variabel |
| `moji-jakarta.woff2`, `-ext`, `-italic`, `-italic-ext` | Bedienung |
| `moji-caveat.woff2`, `-ext` | Unterschriftsleisten |

Drei weitere Paare stehen als Regeln bereit — Schibsted Grotesk, Gabarito, Funnel — erreichbar
über `data-font="b"` bis `"d"` am `<html>`. **Ihre Dateien liegen nicht im Repo:** Wer
umschaltet, bekommt die Systemschrift, bis die betreffende `.woff2` dazukommt.

**Vorspann, Gruß und Geburtstagskarte** teilen sich eine Fläche: `.aurahg`
malt dieselben fünf Farbwolken wie der App-Hintergrund, aber als **ein** Element statt fünf —
fünf radiale Verläufe, die über `background-position` wandern. Die Töne kommen aus `--aura-1`
bis `-5` und wechseln damit von selbst mit Hell und Dunkel.

Im Vorspann läuft die Bewegung mit 5 Sekunden statt 26 — das Fenster ist nur wenige
Sekunden lang, langsamer nimmt man die Farbwanderung gar nicht wahr. Das Wolkenvideo
`wolken.mp4` ist dafür entfallen; die Kachel im Vorspann zeigt jetzt das App-Symbol selbst,
die Wortmarke steht darunter.

### Der Vorspann

Auf dem Schirm steht **nur MOJI mit seiner grünen Kugel.** Wortmarke und Slogan sind am
14. September 2026 gegangen, Ladebalken, Glanz und Lichtschein am 25. Dezember 2026.

**Der Ablauf:**

1. **Ein Punkt springt auf**, in der Mitte des Schirms (`LOGO_AB`, 80 ms).
2. **MOJI wächst aus ihm heraus**, der Punkt rollt als Kugel an seinen Platz, MOJI macht die
   Augen auf. Das steht im CSS unter `.mark-wrap.da`.
3. **Die Kugel zieht eine Runde um ihn** (`spUmlauf()`), hinter dem Kopf vorbei und vorn unter dem
   Mund zurück, und er schaut ihr nach. **Das ist die Ladeanzeige:** lädt es länger, zieht sie
   weiter ihre Runden, bis eine Ansicht wirklich steht.
4. **Der Übergang.** Angemeldet zieht sich MOJI in den Punkt zurück (`introSammeln()`), und der
   öffnet sich zum Profilbild. Sonst gleitet er an seinen Platz auf der nächsten Seite
   (`introFlug()`): in die Zeile der Anmeldung oder über die erste Frage der Registrierung.

Angemeldet sind das **2,2 s**, ohne Anmeldung ebenso lang plus 0,64 s Flug — so lange, dass
genau eine Runde hineinpasst. Bis zum 14. September 2026 waren es 4,4 und 5,4 — das las sich
nicht als Vorspann, sondern als Hänger.

**Und der Vorspann hat keinen eigenen Hintergrund mehr.** Er ist durchsichtig und lässt die
Farbwolken der App durch — also genau die Fläche, auf der gleich die Anmeldeseite steht. Vorher
lagen dort ein dunkler Schleier, eine eigene Farbfläche (`.aurahg`), schwebende Lichtpunkte auf
einem Canvas (`startParticles()`, rund 70 Zeilen) und ein weißer Blitz (`.bloom`). Zusammen war
das ein anderer Ort als der, auf den es gleich weitergeht — und der Übergang dorthin ein
Wechsel statt einer Fortsetzung. Alles vier ist ersatzlos entfallen.

Er läuft **der Reihe nach**, nicht übereinander: erst das Zeichen, dann erst der Gruß mit dem
Profilbild. Vorher lagen beide übereinander und endeten gemeinsam — vom Zeichen blieb dabei oft
nur das Profilbild darüber zu sehen.

Gezeichnet wird MOJI aus denselben Formen wie die Figur in der Registrierung (`mjBild()`,
`spFigur()`), aber in Lagen: Leib, Gesicht und Kugel bewegen sich jede für sich. Dekodiert werden
muss dafür nichts mehr. `LOGO_MOJI`, das freigestellte Bild, bleibt für Osterei und Profilmenü. Es ist base64 im
Quelltext: als Datei geladen käme es regelmäßig zu spät.

**In voller Auflösung seit 14. September 2026: 385 × 315 statt 120 × 98.** Das alte Bild war für
26 px im Menüband gemacht; im Vorspann auf 240 px gezogen war es matschig. Dieselbe Rechnung
noch einmal auf `icon-512.png`: den Verlauf der Kachel aus vier randnahen Streifen als
quadratische Fläche schätzen, abziehen, und was weit genug abweicht, ist das Männchen. Der
Schlagschatten fällt heraus, weil er **dunkler und nicht gesättigter** ist; Augen und Mund sehen
genauso aus, liegen aber mitten im Körper und kommen beim Löcherfüllen zurück. An der weichen
Kante wird die Kachelfarbe herausgerechnet, sonst hätte der weiße Umriss einen lavendelfarbenen
Saum.

Als **WebP** statt PNG: 10,5 KB gegen 118 KB — bei dreifacher Kantenlänge also *kleiner* als das
alte Bild. Safari kann WebP seit Version 14. Das Bild wird an mehreren Stellen gebraucht (bis 25. Dezember 2026 auch im Vorspann,
beide Blätter der Anmeldung, Schriftzug-Schleife, Osterei), es gibt es deshalb nur einmal.

**Über das Männchen wandert ein Glanz wie über eine Metallkarte**, von links oben nach rechts
unten. Gebaut ist er als senkrechter Streifen, um 45 Grad gedreht; `translateX` läuft danach in
der **gedrehten** Achse, also nach rechts unten. Schmaler Kern, weiche Flanken — eine breite
Aufhellung der halben Fläche liest sich nicht als Streiflicht.

Solange das Bild in einer Kachel saß, schnitt die das Band ab. Freigestellt muss das Bild selbst
schneiden: die Hülle `.mark-glanz` trägt das Männchen als **Maske**, das Band liegt darin. Die
Maske kommt als `--moji-maske` aus `playIntro()`, weil das Bild als Datenzeile im Skript steht
und nicht als Datei. Kennt ein Browser keine Masken, bleibt das Band ganz weg (`@supports`) —
als Rechteck über dem leeren Platz daneben wäre es schlimmer als gar keins.

**Der Balken kündigt nichts an und will nicht auffallen.** Er ist da, damit niemand meint, die
App hänge. Darum 2 px hoch, höchstens 132 px breit — und **ohne eigene Farbe**: Spur und Füllung
kommen aus `--tx-rgb`, also im Hellen ein Grau und im Dunkeln ein leises Weiß.

Er zeigt weiterhin den **echten Start, keine Uhr**. `balkenZug(stufe, ms, auf)` kennt vier Stufen,
und **keine nimmt eine spätere zurück**. Das ist nötig, weil der echte Start jederzeit
dazwischenfunken darf: meldet sich eine Ansicht schon nach einer halben Sekunde, läuft der letzte
Zug sofort — der Zug auf 86 %, der per Uhr noch aussteht, dürfte ihn danach nicht wieder
zurückholen. Ein unterbrochener CSS-Übergang läuft von der gerade erreichten Breite weiter, man
sieht also keinen Sprung.

`introSchliessen()` entscheidet wie gehabt, wann Schluss ist, und merkt sich den Endzeitpunkt in
`window.__introEnde`. Die Standzeiten sind unverändert.

> **Zwischenstand vom selben Tag:** Der Balken war zwischendurch ganz entfernt — ein Zeichen
> allein auf dem Schirm war ruhiger. Ohne ihn stand es aber 4,4 bis 5,4 Sekunden still da, und
> genau das liest sich wie ein Hänger. Er ist deshalb zurück, nur leiser als vorher: dünner,
> schmaler und ohne Markenfarbe.

Wie lange der Vorspann steht, hängt daran, wer da ist:Wie lange der Vorspann steht, hängt daran, wer da ist:

| | Standzeit | warum |
|---|---|---|
| angemeldet | `INTRO_MIN` 4,4 s | danach kommt der Gruß, es geht weiter |
| nicht angemeldet | `INTRO_LANG` 5,4 s | es folgt nichts mehr, also keine Eile |
| Start hängt | `INTRO_MAX` 9,0 s | Notbremse, damit es nicht ewig steht |

`nachIntro(fn)` stellt etwas in eine Schlange. `zeigeGruss()` geht diesen Weg — deshalb kommt
das Profilbild nie über das Symbol.

**Der Gruß ist ein Vorhang, keine Zierde.** Er deckt den Wechsel, statt ihm hinterherzulaufen.
Bis 13. September 2026 stand beim Anmelden `enterApp(); if(frisch) zeigeHallo();` — also:
Kalender aufbauen und ihn dann zudecken. Zwei Folgen hatte das. Man sah den Kalender kurz
aufblitzen, bevor der Gruß sich darüberlegte. Und der Anlauf der Kopfleiste, der in `enterApp()`
startet, sah einen **freien** Schirm — der Gruß kam ja erst danach —, lief also hinter dem
Profilbild ab und war weg, bevor man ihn sehen konnte.

`zeigeGruss(art, wennOben)` nimmt jetzt entgegen, was unter ihm passieren soll; `wennOben` läuft
nach `GRUSS_REIN` (620 ms, passend zu `.hallo.on{animation:halloRein .62s}`). `appBetreten()`
nutzt das: beim Anmelden erst aufblenden, dann darunter die Ansicht tauschen. **Ausnahme:**
läuft noch der Vorspann, bleibt die alte Reihenfolge — der deckt ohnehin alles, und `go()` muss
ihm melden, dass der Start durch ist, sonst stünde er bis zur Notbremse.

Beim **Abmelden** dasselbe Problem von der anderen Seite: der Kommentar sagte, das Abmelden
dauere länger als das Aufblenden. Bei schneller Verbindung — oder ohne Cloud — war die
Anmeldeseite nach Millisekunden da und schien durch den halbdurchsichtigen Gruß. Jetzt läuft
`wait(GRUSS_REIN)` nebenher, und der sichtbare Teil wartet darauf.

**`wennFrei(fn)` ist die zweite Schlange:** sie wartet, bis *weder* Vorspann *noch* Gruß den
Schirm verdecken. Beide melden ihr Abtreten über `schirmPruefen()`. Daran hängt der Anlauf der
Kopfleiste — das Tier rutscht im Rahmen nach unten und die rote Zahl poppt auf, 0,62 s, die
man gesehen haben muss. Vorher stand dort stur *4,5 s nach dem Betreten*: gerechnet auf den
alten Vorspann, der nach 3,9 s endete und den Gruß gleich mitnahm. Seit der Vorspann länger
steht und der Gruß erst danach kommt, lief die Bewegung genau hinter dem Profilbild ab. Nach
dem freien Schirm folgt noch `ZAEHLER_ATEM` (700 ms), damit sie als etwas Neues auffällt und
nicht schon dagewesen wirkt.

**`endIntro()` endet auf zwei Arten.** Wartet nichts in der Schlange, blendet der Vorspann aus
und gibt die App frei. Wartet ein Gruß, wird **übergeben**: der Vorspann bleibt stehen und der
Gruß blendet darüber auf. Beide tragen dieselbe Farbfläche, es wechselt also nichts am
Hintergrund. Erst wenn der Gruß deckt (`UEBERGABE`, 700 ms), wird der Vorspann still
abgeräumt.

Das Symbol sitzt fast genau dort, wo gleich das Profilbild steht — nachgemessen 195 px an
y 254 gegen 212 px an y 255. Deshalb blendet `.mark-wrap` über dieselben 0,62 s ab, über die
der Gruß aufblendet: was das eine verliert, gewinnt das andere. Wortmarke, Unterzeile und
Balken räumen schneller (0,3 s), sonst lägen sie über *Hallo <Name>* — nur 13 px daneben.

Vorher blendete der Vorspann erst ganz aus, gab dabei den Kalender frei, und der Gruß legte
sich danach wieder darüber: drei Bewegungen für einen Übergang.

**Die App kommt erst hoch, wenn der Gruß deckt** *(26. September 2026)*. Der Vorspann ist
durchsichtig, er zeigt die Farbwolken der App. `endIntro()` setzte aber sofort `#app.on` und
nahm `body.locked` weg — während der Gruß noch 0,62 s aufblendete. In dieser Zeit schienen
Kalender und Leiste durch das halb sichtbare Profilbild. Bei der Übergabe passiert beides jetzt
erst nach `UEBERGABE`; die Prüfung *Die App wartet, bis der Gruß deckt* hält das fest.

### Jahresrückblick *(27. September 2026)*

**Seit 25. Dezember 2026 vorerst aus der App genommen** (Marco). `JR_AN = false` in `index.html`:
kein Banner, der Link `?jahr` aus der Mail führt nur zur Exportseite. Code, Prüfungen und Daten
bleiben; mit `true` ist er wieder da. Ansehen geht weiter mit `?rueckblick`. **Die Hinweis-Mail am
1. November ist davon nicht berührt** (15.2d): bleibt er aus, muss sie vorher abgeschaltet werden.

Wie Spotify Wrapped, in MOJIs Handschrift. Vom **1. November bis 31. Jänner** (bis 06.10.2026: ab 1. Dezember) steht auf der
Exportseite über „Export als PDF" ein Banner in der Farbe der eigenen Stufe (`malJrBanner()`,
gemalt aus `go('v-export')`); im Jänner gilt er dem Vorjahr (`jrJahr()`). Ein Tipp öffnet die
Story (`jrAuf()`). Zum Ansehen vor November: **moji-app.at/?rueckblick** in Safari — gilt für den
laufenden Tab.

**Kapitel** (nur die mit Inhalt): Eröffnung („Dein Jahr 2026") · Stunden mit rollender Zahl,
Vergleich und zwölf Säulen · Stufe: erst alle erreichten Stufen mit grünem Haken (zwei Spalten),
dann die aktuelle als Holo-Karte, darunter ein Spruch je Stufe (`JR_STUFE_SPRUCH`) ·
Bubble-Tea-Buddy mit kollegialem Spruch nach Anzahl (`jrTeeSpruch()`) · Abzeichen · Abschluss:
die **Teilkarte im Format 4:5** — Stufe, Stunden, sechs Kacheln (`jrKacheln()`), bester
Tee-Freund oder das stärkste Abzeichen. `jrBild()` zeichnet genau diese Karte in 1080 × 1350
als JPEG (als PNG waren es durch das Korn 3,3 MB).

Zwei Fallen, die dabei aufgefallen sind: Das Profilbild (3:4) streckte in der Flex-Spalte seinen
Rahmen mit `aspect-ratio` auf die Bildhöhe und wurde zur runden Pille — daher feste Höhe. Und die
Holo-Folie mit `color-dodge` wusch die Teilkarte aus; dort mischt sie jetzt mit `soft-light`. Bedienung wie Stories: rechts weiter, links zurück, halten
pausiert, das letzte Kapitel läuft nicht von selbst weiter.

**Gestaltung:** jedes Kapitel ein lebender Verlauf in **festen Farben aus der MOJI-Palette**
(`JR_STIMMUNG`): Violett für Eröffnung, Stunden, Stufe und Abschluss, Limette/Mint für Buddy und
Abzeichen. Bis 27.09. hing der Hintergrund an der Stufenfarbe — Marco wollte das MOJI-Violett.
Nur die Stufenkarten tragen weiter ihre Stufenfarbe, die Teilkarte ist fest violett mit der
Stufe als farbigem Punkt. Das Stufen-Kapitel ist eine **Fahrt**: alle Karten bis zur aktuellen
wischen langsam vorbei (`jrStufenFahrt()`, Stellung je Bild, nur `scale` mit Übergang), jede
erreichte bekommt im Vorbeifahren ihren Haken, die aktuelle wird zur Holo-Karte. Die
**Abzeichen** sind Münzen: eine große dreht sich herein, die kleinen fliegen aus ihr heraus
(`jrMuenzenFlug()` misst den Weg). Feines Korn darüber, Kapitel öffnen sich als Kreis vom
Finger (`jrBlende()`), Zahlen rollen Ziffer für Ziffer mit Metallglanz, jede Ziffernspalte so
breit wie ihre Zielziffer. Alle Klassen tragen `jr-`.

**Gerechnet** (`jrDaten(y, heute)`): Stunden bis heute aus `monthRows`/`monthSums`, stärkster
Monat, Urlaubstage, längster Urlaub am Stück (freie Tage dazwischen zählen mit), Brückentage
(Urlaub neben einem Feiertag), abgegeben und pünktlich (bis zum 5. des Folgemonats), frühester
Dienstbeginn, Samstage, gesammelter Zeitausgleich, Aufstiege im Jahr aus den `ME.exp`-Zeitstempeln,
Monate mit MOJI, längste Tagesserie (`ME.serie.best[jahr]`, seit 27.09. gemerkt).
**Krankentage kommen bewusst nicht vor.**

**Bubble Teas:** neue Tabelle `tee_log` (Migration `20260927090000_tee_protokoll.sql`) — jeder
gezählte Becher mit Tag, geschrieben nur in `tee_senden()`, lesbar nur für Beteiligte. Für Jahre
vor `TEE_LOG_AB` (2026-09-27) zählt die Summe je Paar; Bubble Tea gibt es erst seit 15.09.2026.
Geladen wird erst beim Öffnen (`jrTeeLaden()`); sind die Daten da, kommen Buddy und Abzeichen
dazu. Prüfungen: `tests/test-jahr.js`.

### Die Kugel schreibt das Blatt — beim Export *(25. Dezember 2026)*

Marco: „der ist veraltet". Der Export spricht jetzt dieselbe Sprache wie Start und Gruß
(→ *Alles kommt aus einem Punkt*): MOJIs grüne Kugel trägt den ganzen Ablauf.

| Moment | Was passiert |
|---|---|
| **Unterschreiben** | Das Papier kommt vom Knopf herauf, die Kugel zieht die Linie und wartet hüpfend am Ende. Mit dem ersten Strich ist sie weg |
| **Papier** | *Signieren* faltet das Blatt in den Punkt (`sigFalten()`), der springt in die Mitte und öffnet sich zum Dokument |
| **Schreiben** | MOJI schaut über die Kante. Die Kugel rollt wie auf einer Kugelbahn über acht Zeilen, abwechselnd nach rechts und links (`exBahn()`), und wo sie war, steht etwas. MOJI schaut ihr nach |
| **Fertig** | Sie zieht die eigene Unterschrift nach, hüpft auf die Ecke und wird zum Siegel. Mehrere Monate fächern dahinter auf |
| **Senden** | → *Post ans Büro* |

**Warum es nicht mehr ruckelt:** Vorher zeichnete ein `requestAnimationFrame` Zeilen, Lichtspur und
Prozentzahl — im selben Faden, in dem jsPDF die Seiten setzt. Jetzt rechnet `exOverlay(list, von)`
die Abläufe am Anfang einmal aus und übergibt sie als fertige `element.animate()`-Animationen, nur
aus `transform` und `opacity`. Zeilen und Unterschrift gehen über zwei gegenläufige Verschiebungen
auf (die Hülle fährt herein, der Inhalt ihr entgegen), nicht über `clip-path`. Endzustände stehen
immer im CSS; ohne `element.animate` oder mit weniger Bewegung steht einfach das fertige Bild da.

`EX_SCHREIBT` (rund 3,2 s) ist die Länge der Bahn und zugleich das Mindestmaß. Dauert das PDF länger,
hüpft die Kugel am Anfang der Unterschrift weiter.

Weg sind Prozentzahl, Lichtspur, Welle, Glanz, Unschärfe und das bewegte Bild `moji-leben.webp`
(MOJI ist jetzt die gezeichnete Figur). Die Datei liegt noch da, weil ältere Fassungen auf den
Geräten sie bis zum nächsten Start noch anfragen. Die Meldung *Stufenaufstieg!* wartet, bis die
Bühne weg ist — sie lag auf kleinen Handys über den Knöpfen.

### Post ans Büro *(25. Dezember 2026)*

Nach dem Export steht groß **An … senden**: MOJI schickt die Aufzeichnung direkt an die Assistenz im
Büro. MOJI schreibt den Brief Wort für Wort, darunter rollt die Kugel einen Balken voll
(`EX_FRIST`, 5 s). Dann geht er in einen Umschlag, die Kugel siegelt ihn, und er fliegt davon — aber
erst, wenn der Server ihn angenommen hat. Klappt es nicht, liegt das Blatt wieder da, mit dem Grund
und mit *Teilen* als Ausweg.

- **Ohne Bestätigen** (Marco, 25.12.2026): Am ersten Tag fragte MOJI *Passt das so?* und wartete auf
  *Abschicken*. Am Text lässt sich aber nichts ändern, also gibt es nichts zu bestätigen. Dafür hält
  **Abbrechen** alles auf, solange der Balken läuft; vorher geht nichts an den Server.
- **Der Balken zählt in Bildern, nicht mit einem Wecker:** Liegt MOJI im Hintergrund, steht er und
  läuft danach weiter. Gesendet wird nur, was man auch sieht. Die ersten 300 ms gilt *Abbrechen*
  nicht, sonst bräche ein Doppeltipp auf *An … senden* gleich wieder ab.

- **Wer die Post bekommt, steht nur in der Datenbank:** Tabelle `firmen`, Spalten `buero_name` und
  `buero_mail`. Dieses Repo ist öffentlich, deshalb steht hier keines von beiden. Sind sie leer, gibt
  es den Knopf nicht. Die App erfährt über `buero_name()` nur den Vornamen, die Adresse nie.
- **Verschickt wird auf dem Server** (`buero-post.ts`, Edge Function). Vom Gerät kommen nur PDF,
  Monate und eine Kennung; Empfänger, Name und Text bestimmt der Server. Sonst ließe sich über unsere
  Adresse Beliebiges an Beliebige schicken. Antworten gehen an die Mail der Person (`reply_to`).
- **Text:** `bueroText()` und `bueroMonate()` stehen in `index.html` und in `buero-post.ts`;
  `tests/test-buero.js` vergleicht sie. Immer beide ändern.
- **Bremse:** zehn Sendungen je Person und Tag, fünf Versuche je Sendung (`buero_post_anmelden()`).
  Das Buch `buero_post` merkt sich nur wer und wann und vergisst nach 30 Tagen.
- **Nicht doppelt:** eine Kennung je Export. Nochmal tippen heißt dieselbe Kennung, und die geht auch
  als `Idempotency-Key` an Resend.
- **`navigator.onLine` wird nicht gefragt:** Safari meldete im Simulator „offline" bei stehender
  Verbindung. Fehlt das Netz, scheitert der Aufruf sofort von selbst.
- **Datenschutz:** Die Aufzeichnung kann Krankenstände enthalten. Sie liegt bei uns nirgends, aber
  Resend (USA) bewahrt verschickte Mails samt Anhang 30 Tage auf. Das steht in `datenschutz/`.
- Im Verlauf steht danach *· im Büro* (`ME.buero`).

**Einschalten, in dieser Reihenfolge:** `npx supabase db push` (Migration
`20261225230000_buero_post.sql`), `./buero-post-deploy.sh`, dann im Table Editor in `firmen` Name und
Adresse eintragen. Zum Ausprobieren zuerst die eigene Adresse nehmen.

### Das PDF kommt über das Teilen-Blatt *(27. September 2026)*

Nach dem Export stand in Safari **„WebKitBlobResource-Fehler 1"**. Ursache: `doc.save()` öffnet
das PDF als `blob:`-Adresse im selben Tab. Die lebt nur, solange die Seite lebt, die sie gemacht
hat, und jsPDF gibt sie nach 40 s selbst frei. Lädt Safari die PDF-Seite neu (nach einem Wechsel
in eine andere App, beim Vor- und Zurückblättern), ist die Datei weg.

Jetzt verlässt das PDF die App nicht mehr, wo das Gerät Dateien teilen kann (iPhone, Android):
`pdfDatei()` baut aus `doc.output('blob')` eine `File`, und am Ende der Bühne stehen zwei Knöpfe,
**PDF teilen** und **Fertig**. Das Teilen-Blatt zeigt eine Vorschau und bietet Sichern in
Dateien, Mail, Nachrichten und Drucken. Ein Knopf statt eines Automatismus, weil iOS
`navigator.share()` nur direkt nach einem Tipp erlaubt — nach fünf Sekunden Animation wäre das
vorbei. **Das Blatt selbst ist dann auch ein Knopf** (`.tippbar`): darunter steht *Tipp aufs Blatt
zum Ansehen*, und es gibt beim Drücken nach, solange der Finger liegt (`scale` über `:active` —
Safari setzt `:active` nur mit einem `touchstart`-Horcher). Ist ein Büro eingetragen, tritt *Teilen*
neben *Fertig* zurück (→ *Post ans Büro*).

**Ein Tipp aufs Blatt öffnet das PDF in einem neuen Tab** (`pdfImTab()`), mit dem PDF-Viewer
des Browsers. Der MOJI-Tab bleibt dahinter stehen, nichts lädt neu. Die blob-Adresse dafür
(`pdfAdresse()`) wird erst beim nächsten Export freigegeben, nicht nach 40 s wie bei jsPDF.
`window.open` steht dabei direkt im Tipp, ohne `await` davor — sonst hält Safari den Tab für
ein Popup. Teilen oder „Fertig" schließt die Bühne; bricht man das Teilen-Blatt ab, bleibt sie stehen.

**Als App vom Homebildschirm zeigt MOJI das PDF selbst** (seit 25. Dezember 2026, `pdfAnsehen()`).
Dort gibt es keine Tabs, und ein neues Fenster läuft außerhalb der App und erreicht die Datei nicht
(`alsHomeApp()`). Bis dahin kam deshalb das Teilen-Blatt, und der Tipp aufs Blatt machte dasselbe
wie der Knopf darunter (Marco). Jetzt geht dieselbe Ansicht auf wie auf Android
(`pdfZeigen()`, nächster Abschnitt), ebenso, wenn der Browser den Tab blockt. Am iPhone steht darin
nur *Teilen*: ein Download verließe die App, und *In Dateien sichern* steht im Teilen-Blatt.
Kann das Gerät keine Dateien teilen, bleibt es beim Öffnen mit `doc.save()` samt dem Vermerk
darunter.

### Android: MOJI zeigt das PDF selbst *(14. Oktober 2026)*

Eine Nutzerin mit Android-Handy konnte das PDF nach dem Export nicht ansehen. Der Tipp aufs
fertige Blatt öffnet das PDF als blob-Adresse in einem neuen Tab — Safari am iPhone zeigt das,
Chrome auf Android nicht zuverlässig (leerer Tab oder Fehler). Auf Android (`istAndroid()`) wird
das PDF jetzt über einen Download-Link mit Dateinamen gespeichert (`pdfSpeichern()`); Android
meldet „Heruntergeladen · Öffnen" und zeigt es im PDF-Programm des Geräts, danach eine Meldung, wo
die Datei liegt. *PDF teilen* (Mail, WhatsApp,
Drive) war nicht betroffen. Safari und der Rechner bleiben beim neuen Tab (`pdfImTab()`).

**Zweiter Anlauf, am selben Tag:** Am Handy der Nutzerin ging auch das Speichern nicht (kein
Hinweis auf eine neue Fassung, sie hatte also den Stand mit dem Speichern). Je nach Browser —
etwa wenn MOJI aus WhatsApp oder Facebook heraus offen ist — schluckt Android einen Download
stumm. Seitdem zeigt MOJI das PDF auf Android **selbst** (`pdfZeigen()`): eine eigene Ansicht,
die von der Stelle des Tipps aufgeht, oben Schließen und eine Lupe (doppelte Breite zum
Wischen; seit 25.12.2026 auch per Tipp auf die Seite, `pdfvLupe()` hält die Stelle unter dem Finger),
unten *Speichern* und — wo das Gerät teilen kann — *Teilen*. Die Seiten zeichnet
pdf.js 3.11.174 aus `bibliothek/`, geladen, sobald ein PDF fertig ist (`pdfjsHolen()`); ohne Verbindung
sagt die Ansicht das und verweist auf *Speichern*. Die Zurück-Taste am Handy schließt die
Ansicht (`history.pushState` / `popstate`). Auf Android führt der Export immer über diese Wahl,
auch wenn das Gerät keine Dateien teilen kann; dann fällt *PDF teilen* weg.

Dazu steht im Profilmenü unter „Eine App von Studio MARU" die laufende Fassung
(„Version 14.10.2026 · 15:00", aus `APP_STAND`) — damit sich „hatte sie schon die neue?" sofort
klären lässt.

Geprüft in `tests/test-export.js` (Android-Kennung, Homebildschirm, gespieltes pdf.js) und im Browser mit
nachgestelltem Android und echtem pdf.js. Am 25.12.2026 hat Marco bestätigt, dass es auf Android
wieder geht — diesen Weg (`pdfZeigen()`, `pdfSpeichern()`) nicht ohne Not anfassen.

### Zurück vom PDF ohne Vorspann *(27. September 2026)*

Auf dem iPhone öffnet sich das PDF in derselben Ansicht. Wer es ansah und zurückging, bekam die
App frisch geladen — mit Vorspann und Gruß. Jetzt ruft `buildPdf()` direkt vor `doc.save()`
`pdfVermerken()` auf: ein Zeitstempel unter `moji.pdf.zurueck` in `localStorage` (nicht
`sessionStorage` — iOS setzt beim Zurückgehen nicht sicher dieselbe Sitzung fort).

Beim Start liest `ZURUECK_VOM_PDF` den Vermerk einmal und löscht ihn. Ist er jünger als zehn
Minuten (`PDF_GILT`), läuft derselbe Weg wie nach einem Fassungswechsel: `vorspannUeberspringen()`,
kein Gruß (`afterLogin(session, false)`), und `enterApp()` geht beim ersten Mal auf `v-export`
statt auf den Kalender. Lädt die Seite gar nicht neu (das PDF lag nur darüber), räumt ein
`visibilitychange` den Vermerk beim Wiedersehen weg, spätestens nach zehn Minuten ein Zeitgeber —
so bekommt ein späterer echter Start wieder seinen Vorspann. `test-export.js` startet dafür zwei
zusätzliche Instanzen, eine mit frischem und eine mit altem Vermerk.

### Die Karte dreht sich auf *(26. Dezember 2026)*

Tippt man im Profilmenü auf **Karten**, hebt der Ausweis selbst ab, dreht sich einmal und liegt als
Sammelkarte in der Mitte. *Zurück* geht denselben Weg rückwärts, und zwar mitten im Flug ebenso wie
danach. Das macht `kartenFlug(auf, fertig)` mit zwei Seiten einer Karte: vorne ein Abbild des Ausweises
aus dem Menü, hinten ein Abbild der aktuellen Karte (`KF_AUF` 860 ms, `KF_ZU` 540 ms).

- **Eine Bewegung statt elf.** Bis dahin wischten zuerst alle Karten bis zur eigenen vorbei (`ktFahrt()`,
  bis zu 6 Sekunden). Beim zweiten Mal war das nur noch Warten.
- **Die Seiten wechseln genau an der Kante** (90°), per Deckkraft. `backface-visibility` allein ließ die
  Rückseite durchscheinen.
- **Der Grund ist die Stufenfarbe**, deckend (`.mkv-grund`), der Kopf derselbe wie auf jeder Unterseite.
- **Das Menü bleibt dahinter stehen.** Beim Schließen baute `zurueckInsMenu()` es bisher neu auf, samt
  Einlauf der Zeilen: Das sah aus, als würde die Seite neu laden. Steht es noch, wird es jetzt nicht mehr
  angefasst. Das gilt auch für den Weg aus dem Postfach.
- Mit *Bewegung reduzieren* blendet die Ansicht nur über.
- Texte auf der Karte rechnen mit ihrer Breite (`--kb`), damit am 320er Schirm nichts abgeschnitten ist.

### Mehrere Tage eintragen *(27. September 2026, früher „Zeitraum eintragen")*

Über dem Kalender stand eine graue Pille **„Zeitraum eintragen"**. Viele erkannten nicht, was
dahinter steckt: das Wort sagt nicht, dass hier Urlaub und Krankenstand hineingehören, und die
Pille sah aus wie ein Suchfeld. Neu gebaut:

- **Die Leiste sagt, was sie tut.** Links die drei Arten als Zeichen (Sonne, Kreuz, Stift,
  leicht übereinander, `.zrk-arten`, gefüllt aus `ICONS` über `data-zi`), daneben
  *Urlaub, Krankenstand & mehr*. Seit 26. Dezember 2026 eine Zeile auf einem leichten Verlauf ohne
  Rahmen. Alle neun Sekunden wandert ein Glanz darüber, dabei dreht sich die Sonne, das Kreuz
  pocht und der Stift kritzelt (`zkSonne`, `zkPuls`, `zkStift`).
- **Die Wahl erklärt jede Art.** Ein Tipp klappt darunter ein Blatt auf (`.zrk-wahl`), das sich
  über den Kalender legt statt ihn zu schieben und aus der Kachel herauswächst: *Urlaub* (mit den
  offenen Tagen), *Krankenstand* (ohne Abzug vom Urlaub), *Eigener Vermerk* (z. B. Schulung).
  Darunter die drei Schritte. Dahinter wird es dunkler; ein Tipp daneben oder Escape
  schließt.
- **Der Kalender zeigt, dass er jetzt die Auswahl ist.** Beim Einstieg läuft eine Welle schräg
  über die wählbaren Tage (`zrWelle()`). Unter dem Monat steht der nächste Schritt:
  *Urlaub: ersten Tag antippen* → *Urlaub: letzten Tag antippen* → *Urlaub: 11 Arbeitstage*
  (`zrSchritt()`). Beim Urlaub steht unten bei der Summe, was offen ist, und nach der Wahl, was
  danach noch bleibt (`zrStand()`).
- **Ein Tipp daneben schließt nur** *(26. Dezember 2026)*. Ist die Wahl offen, liegt dahinter eine
  Fläche über dem ganzen Bildschirm (`#zrk-grund`), so dunkel wie bei den Pop-ups. Vorher ging die
  Wahl schon beim Aufsetzen des Fingers zu (`pointerdown`), und der Rest desselben Tipps öffnete den
  Kalendertag darunter oder wechselte zum Export. Jetzt schließt erst der fertige Tipp (`click`);
  ein Wisch daneben schließt auch und blättert den Monat nicht um. Die Leiste unten liegt in einer
  eigenen Ebene, sie lässt Tipps so lange durch (`body.zrkoffen`).
- **Von und Bis wie in einem Buchungskalender** (`.zrp-spann`): das gefragte Feld leuchtet in
  der Farbe der Art. Ein Tipp auf ein ausgefülltes Feld nimmt den Tag wieder heraus — Von fängt
  neu an, Bis fragt nur das Ende. Darunter die Zahl der Arbeitstage und wie viele davon schon
  belegt sind und ersetzt werden.
- **Ein Band statt einzelner Kästen.** Die gewählten Tage liegen auf einem durchgehenden Band je
  Kalenderwoche (`zrBand()`, an den Zellen gemessen, bei jeder Größenänderung neu). Wird das Ende
  gesetzt, wischt es vom ersten zum letzten Tag (`clip-path`), Woche für Woche.
- **Der Knopf nennt die Zahl:** *1 Tag eintragen*, *11 Tage eintragen*. Er bleibt aus, bis ein Tag
  gewählt ist. Daneben heißt es jetzt *Abbrechen* statt *Eintrag verwerfen*.
- **Umfang als Umschalter** mit Schieber in der Farbe der Art: *Ganzer Tag | Vormittag |
  Nachmittag* — vorher brach *Nur Nachmittag* am Handy auf zwei Zeilen um.
- Schrift in der Farbe der Art ist im Hellen dunkler gemischt (`--zrf-tx`), sonst wäre das Gelb
  des Urlaubs kaum lesbar.

Das Rechnen ist unverändert: Sonntage, Feiertage und dienstfreie Tage werden übersprungen, alle
Tage bekommen eine gemeinsame Serien-Kennung. Geprüft in `tests/test-zeitraum.js`.

### Pop-ups: eine Form für alle *(26. Dezember 2026)*

Alles, was sich über die App legt, hatte bis dahin sein eigenes Gesicht: Blätter klebten am unteren
Rand, Rückfragen waren schmale Leisten mit 11 px kleinem Text, die neue Version stand mitten im Bild
und dahinter verschwamm die App. Vier davon verschwanden beim Schließen ohne Bewegung, und jede
Meldung trug einen Haken — auch „Speichern nicht möglich“.

Jetzt gibt es eine schwebende Karte (34 px Rundung, Abstand zum Rand), dahinter wird es nur dunkler,
nie unscharf. Am Tablet steht sie in der Mitte. Zwei Bauarten:

| Bauart | Teile | Wofür |
|---|---|---|
| Blatt (`.sheet`) | Griff, Kopf mit rundem Kreuz (`.shead`, `.pop-zu`), ein Teil, der rollt (`.sroll`), ein Fuß, der immer zu sehen ist (`.sfuss`) | Tag, Postfach, Verlauf, Getränkekarte |
| Rückfrage (`.pkbar`) | MOJI schaut über die Kante (`.pkbar-moji`), darunter eine Frage, ein Satz, zwei gleich große Knöpfe | Verwerfen, Später eintragen, Passkey, Serie, Dienstzeiten, neue Version |

- **Links bleibt alles, rechts passiert etwas** — rot, wenn danach etwas weg ist (`.rot`). Führen
  beide Knöpfe weiter, kommt oben rechts ein Kreuz dazu.
- **Ein Weg auf, ein Weg zu:** `popAuf(el)` und `popZu(el)`. Beim Schließen trägt das Pop-up
  `POP_DAUER` ms lang `.zu` und nimmt keine Tipps mehr an; mit dem Finger hinausgeworfen oder bei
  abgestellter Bewegung ist es sofort weg. `popOffen(el)` sagt, ob es wirklich offen ist.
- **Über der Tastatur:** Ein Blatt steht unten am Schirm, also dort, wo die Tastatur aufgeht. Bei
  neueren Symbolen am Homebildschirm lag sie über *Speichern*. `blattHoch()` misst, wie weit sie
  hineinreicht, und schiebt das Blatt darüber (`--tast-u`) — höchstens so weit, dass das Feld, in das
  man schreibt, im Bild bleibt.
- **Die Karte wächst mit:** `popHoehe(karte, tu)` misst vorher und nachher und bewegt die Höhe.
- **Escape** schließt nur das Oberste (`popEscape()`), zuerst die Frage, dann das Blatt darunter.
  Die neue Version lässt sich nicht wegdrücken.
- **Meldungen:** `toast(msg, bleib, art)` mit `gut` (Haken, Vorgabe), `tipp` (Hinweis) oder `nein`
  (ging nicht). Eine Prüfung achtet darauf, dass kein „nicht möglich“ einen Haken bekommt.
- **Weg sind** das Blatt mit der Stufenliste (seit dem Kartenstapel nicht mehr zu öffnen), die
  Halteschicht hinter dem Menü und die Reste des alten Zeitraum-Blatts.

Geprüft in `tests/test-popups.js`.

### Das Tagesblatt *(27. September 2026, neu 26. Dezember 2026)*

Das Blatt, das ein Tipp auf einen Tag öffnet, spricht jetzt dieselbe Sprache wie *Mehrere Tage
eintragen*:

- **Kopf:** ein Kalenderblatt mit Monat und Tag (`.shblatt`), daneben groß der Wochentag (Jahr
  nur, wenn nicht das laufende) und der Dienstplan. Vorher stand das Datum zweimal da und brach um.
  Ist eine Art gewählt, nimmt das Kalenderblatt ihre Farbe an und federt kurz nach.
- **Die vier Arten als Kacheln zwei und zwei** (`.sho`): Zeichen, Name, ein Satz, was sie
  bewirkt (*Vom Urlaub abgezogen*, *Ohne Abzug vom Urlaub* …). Ist eine gewählt, rücken sie zu
  einer Reihe zusammen (`shUmbau()`) und machen Platz für das, was diese Art braucht — vorher schob
  der Rest den Knopf zum Eintragen aus dem Bild. Umentscheiden ist weiter ein Tipp.
- **Farbe am Blatt:** `shFarbe()` legt `--zrf…` aus den Farbmarken der Fassung auf `#sheet`;
  Umschalter und Knopf lesen sie von dort.
- **Ein Umschalter für beides** (`.pseg`): Umfang und Einlösen/Sammeln, mit Schieber.
- **Knöpfe** stehen im Fuß und nur, wenn es etwas zu tun gibt: *Eintragen* nach der Wahl, bei
  bestehendem Eintrag *Speichern* und daneben *Zurücksetzen*. Hinaus führen Kreuz, Griff und ein
  Tipp daneben.
- **Bewegung:** beim Öffnen steigen Kopf, Kacheln und Knöpfe gestaffelt herauf (`#sheet.frisch`),
  Schließen gleitet nach unten weg (`popZu()`; nach einem Wurf mit dem Finger sofort),
  und der eingetragene Tag blitzt im Kalender auf (`tagBlitz()`). Die Meldung nennt die Art.

**„Stunden als Arbeitszeit zählen"** beim eigenen Vermerk geht nur, wo laut Dienstplan
gearbeitet würde, und zwar im gewählten Umfang (`shAwStunden()`). An einem freien Tag, am
Feiertag (dort gilt der Feiertag, nicht der Vermerk) oder für eine Tageshälfte ohne Dienst ist der
Schalter gesperrt und sagt, warum (*An diesem Tag hast du keinen Dienst*, *Am Nachmittag hast du
keinen Dienst* …). Sonst steht dabei, wie viele Stunden zählen würden. Gespeichert wird `aw` nur,
wo es Stunden gibt.

Geprüft in `tests/test-tag.js`.

### Alle Rechnungen geprüft *(2. Oktober 2026)*

Marco: *„Das muss 100 % passen, der ganze Kalender basiert darauf."* Geprüft wurde jede Rechnung —
Tag, Monat, Konten, Zeitraum, Tagesblatt, Dienstplan, PDF und Rückblick — gegen das
österreichische Recht. Recherche und Prüfung liefen als Workflow (ein Prüfer je Bereich, jeder
Befund zweimal gegengeprüft); bestätigt wurden die unten genannten Fehler, behoben in fünf
Schritten mit eigenen Tests.

**Die Rechtslage, auf der MOJI rechnet**

| Thema | Regel | Quelle |
|---|---|---|
| Feiertage | genau 13: 1.1., 6.1., Ostermontag, 1.5., Christi Himmelfahrt, Pfingstmontag, Fronleichnam, 15.8., 26.10., 1.11., 8.12., 25.12., 26.12. — kein Karfreitag, nicht 24./31.12. | § 7 Abs 2 ARG |
| Urlaubsanspruch | 5 Wochen im Jahr (ab dem 26. Dienstjahr 6), unabhängig von Lage und Ausmaß der Arbeitszeit | § 2 UrlG |
| Ein Urlaubstag | kostet je *Diensttag* einen Tag, egal wie lang die Schicht ist | OGH 9 ObA 78/24x |
| Urlaub in Stunden | erlaubt, wenn vereinbart und **wertneutral**: Anspruch = Wochen × Wochenstunden, Abzug = Planstunden des Tages | OGH 9 ObA 78/24x |
| Planwechsel | die Zahl der **Wochen** bleibt, Tage bzw. Stunden rechnen sich um | OGH 8 ObA 35/12y, 9 ObA 20/14b |
| wechselnde Wochen | der Schnitt über den Rhythmus | OGH 9 ObA 54/20m |
| Arbeit am Feiertag | wird bezahlt (Feiertagsentgelt + Arbeit); MOJI bucht sie — so entschieden — 1 : 1 aufs Zeitausgleich-Konto | § 9 ARG |
| Pause | über 6 h Arbeit am Tag mindestens 30 min | § 11 AZG |

**Schritt 1 · Die Tagesrechnung** (`evalDay`, `dayPlan`, `monthSums`; `tests/test-rechnung.js`)
- Nur echte Eintragsarten (`ARTEN`: urlaub, krank, eigen, zeit). Ein gespeicherter Eintrag
  `feier` löschte die Planstunden eines normalen Tages; ein unbekannter Umfang zählte als
  Nachmittag. `normalize()` wirft so etwas hinaus, `evalDay` übergeht es.
- Überlappende Blöcke (08–13 und 12–17) zählten doppelt: `tagBloecke()` zählt den Nachmittag
  erst ab dem Ende des Vormittags.
- Am Feiertag: gesammelter Zeitausgleich höchstens 24 h; ein Vermerk steht in der Zeile
  („Mariä Empfängnis · Inventur"), ändert aber keine Stunden.
- Zeitausgleich: Einlösen an einem Tag ohne Dienst gibt 0 (kein −0) und sagt es in der Zeile;
  Sammeln höchstens bis 24 h am Tag.
- Vermerk *als Arbeitszeit* behält Uhrzeiten und Pause des Plans.
- „Freier" Tag im Zeitraum folgt dem Plan: bekam er später Dienst, zählt er als Urlaubstag.
- Ein Feiertag mit Arbeit ist im Monat ein ganzer Feiertag (vorher fiel er aus der Zählung);
  dazu `feierArbeit`, `zaPlus`, `zaMinus`.
- Die Kalenderzelle zeigt eingelösten Zeitausgleich mit — wie Bilanz und Monatssumme.

**Schritt 2 · Das Urlaubskonto, wertneutral in Urlaubswochen**
- Entschieden (Marco): *„in Stunden als wertneutral … standard als Stunden, weil wir haben ja auch
  Teilzeitkräfte, Geringfügige"*; später soll **MOJI-PRO** (Filialleiter-Werkzeug) je Mitarbeiter
  zwischen Stunden und Tagen umschalten.
- Darum führt das Konto **Wochen** (`konten.topfW`). `konten.modus` = `'stunden'` (Vorgabe) oder
  `'tage'`:
  - *stunden:* ein Urlaubstag kostet Planstunden ÷ Wochenstunden — ein Samstag mit 4 h also 4 h;
  - *tage:* ein Diensttag kostet 1 ÷ Diensttage pro Woche, ein halber 0,5 ÷ … — ein Samstag ist ein
    ganzer Urlaubstag.
  Eine ganze Woche Urlaub kostet in beiden genau eine Woche.
- `planWoche(sched)` = Wochenstunden und Diensttage, gemittelt über den Rhythmus; `urlaubAnteil()`
  rechnet jeden Urlaubstag mit dem Plan, der an jenem Tag galt. Angezeigt wird mit dem heute
  geltenden Plan (`urlaubText()`: die Einheit des Kontos vorn, die andere ungefähr dahinter).
- Gutgeschrieben wird jeden 1. Jänner der Anspruch (in Tagen oder Stunden eingegeben), umgerechnet
  mit dem Plan vom 1. Jänner (`anspruchWochen()`, Zähler `gutJahrW`). `topf`, `topfStd` und
  `gutJahr` werden für ältere App-Fassungen mitgeführt.
- **Umstellung** in `normalize()`, einmal: die bisherigen Tage bleiben Tage
  (`topfW = Tage ÷ Diensttage pro Woche`; aus der Fassung vom 28.09. `topfStd ÷ tagLaengeAlt()`).
  Wertneutral heißt beim Standardplan (Mo–Fr 8 h, Sa 4 h = 44 h an 6 Tagen): 5 Wochen sind
  220 h; die 200 h der Fassung vom 28.09. waren nur 4,55 Wochen.
- **Der Anspruch in Wochen** (`konten.anspruchW`, Vorgabe **5 Wochen** — das gesetzliche
  Minimum, passt zu jedem Dienstplan: Mo–Fr 25 Tage, Mo–Sa 30, drei Tage 15). Eingeben lässt er
  sich in Wochen, Tagen oder Stunden (drei Knöpfe; der Wechsel nimmt denselben Anspruch über die
  Wochen mit). Ins alte Feld `anspruchEinheit` kommt nie `'wochen'`: ältere Fassungen lesen
  `anspruch` und bekommen ihn in Tagen gespiegelt — sonst läsen sie „5 Tage".
- **Die alte Vorgabe „25 Tage" war als 5 Wochen gemeint.** Nachgezählt (02.10.2026, nur
  gezählt): 20 von 21 Konten hatten sie nie geändert, 11 davon mit 5½ oder 6 Diensttagen — für
  sie waren 25 Tage zu wenig. Bei der Umstellung wird sie zu 5 Wochen; ein Topf, der nur aus
  dieser Vorgabe gutgeschrieben wurde (nie am Rad gedreht: `topf = 25 × Jahre`), ebenso. Wirkung:
  Mo–Fr bleibt alles; Mo–Sa 25 → 30 Tage (220 h); 5½ Tage 25 → 27,5; ein 4¼-Tage-Plan
  25 → 21,25 (das gesetzliche Maß). Ein gedrehter Topf und ein eigener Anspruch bleiben, wie sie sind.
- Der Hinweis beim Anspruch nennt Wochen, Tage und Stunden — und, wenn es weniger als 5 Wochen
  sind, das gesetzliche Minimum (bei 6 Diensttagen 30 Tage, Standardplan 220 h).
- Das Rad dreht im Stundenkonto in Viertelstunden, im Tagekonto in halben Tagen; gebucht wird nur
  die Differenz in Wochen. `kBaldSichern()` fehlte seit einem Umbau (jede Drehung warf einen Fehler).
- Zeitraum: Urlaubstage stehen nur im Tagekonto dabei; was ins nächste Jahr fällt, „geht ab
  1. Jänner ab".

Geprüft in `tests/test-rechnung.js`, `tests/test-tag.js` (11c), `tests/test-menue.js`,
`tests/test-zeitraum.js`.

**Schritt 3 · Zeitraum, Serien und Tagesblatt**
- *Serien:* Zeitausgleich ist nie eine Serie (zwei Tage nebeneinander, +2 h und −3 h, ließen sich
  mit „Alle 2 Tage" gemeinsam löschen). Die Suche ohne Kennung (Altbestand) läuft nicht mehr in eine
  Serie mit Kennung hinein; mit Kennung zählt nur dieselbe Art. Ein Serientag, im Tagesblatt
  unverändert gespeichert, behält seine Kennung (`SH._ser`); wird er eine andere Art, gehört er
  nicht mehr dazu.
- *Freie Tage:* Ein freier Tag eines früheren Zeitraums wird beim neuen Zeitraum mit überschrieben
  (vorher blieb ein Urlaubs-Sonntag mitten im Krankenstand). `freiAufraeumen()` entfernt freie
  Tage, die nicht mehr zwischen Arbeitstagen ihrer Serie liegen — nach Eintragen, Löschen und
  Speichern. Gezählt werden sie nirgends: Rückfrage und Meldung nennen dieselbe Zahl wie beim
  Eintragen (`serieTageZahl()`, „12 Tage", nicht 13).
- *Zeitraum über Jahresgrenzen:* die Zeile sagt, was erst am 1. Jänner abgeht und was vor dem
  Beginn des Kontos liegt (in der Einheit des Kontos).
- *Zeitausgleich im Tagesblatt:* Eine gespeicherte Einlösung an einem Tag ohne Dienst oder am
  Feiertag wurde beim Öffnen still zu „Sammeln" — Speichern buchte dann +4 h statt 0. Jetzt bleibt
  sie Einlösung, der Hinweis sagt „zählt 0 h", Speichern ist aus, bis man bewusst *Sammeln* wählt
  (dann ab 1 h) oder zurücksetzt. Ohne gültige Menge steht 0 da statt still 1 h. Die Korrekturen
  laufen vor der Konto-Zeile, damit Zeile und Bilanz denselben Eintrag rechnen.
- *Sammeln* höchstens, was der Tag hergibt: 24 h − Plan − Pause (`zaOben()`, gleich in `evalDay`),
  am Feiertag 24 h. Über 12 h Arbeit warnt die Bilanz (§ 9 AZG), sperrt aber nicht.
- *Einlösen* an einem Tag mit zwei ungleichen Blöcken bietet *Vormittag* und *Nachmittag* aus dem
  Dienstplan an — wie beim Urlaub.
- *„Bisher gezählt":* Zählt ein gespeicherter Eintrag anders, als Speichern ihn schriebe (etwa ein
  alter „Nachmittag" am Samstag) oder wechselt man die Art, steht der bisherige Stand in der Bilanz.
- *Vermerk am Feiertag:* steht in der PDF-Zeile („Mariä Empfängnis · Inventur") und als Punkt in der
  Kalenderzelle; die Bilanz sagt, dass er keine Stunden zählt.
- Das Zeitausgleich-Rad läuft um den Stand herum (vorher sprang ein Stand über 100 h auf 100).

Geprüft in `tests/test-serie.js` (6b), `tests/test-tag.js` (13), `tests/test-zeitraum.js`.

**Schritt 4 · Dienstplan und Pause**
- *Welche Woche läuft?* Bei 2 bis 4 Wochen fragte der Assistent „Nehmen wir an, es ist Woche 1" —
  welche Woche wirklich läuft, nie. Der Kalender lag damit oft eine Woche daneben. Jetzt sind die
  Wochen des Assistenten echte Wochen: Woche 1 ist diese (am Wochenende die nächste, mit KW und
  Datum), Woche 2 die darauf; `zaUebernehmen()` setzt den Versatz danach (`zaBezugMontag()`; bis
  25.12.2026 hieß die Funktion `zaFertig()`).
  Bestehende Konten mit 2 bis 4 Wochen (am 02.10.2026: 11 von 21, nur gezählt) werden **einmal**
  gefragt (`#rotbar`, `rotFrageNoetig()`): „Für diese Woche rechnet MOJI mit Woche 2 — stimmt das?",
  je Woche ein Knopf mit ihren Stunden. Antwort oder Wegtippen setzt `sched.rotOk`; die Karte
  „Diese Woche" im Profilmenü setzt es ebenso.
- **Gestrichen am 26.10.2026:** die einmalige Frage beim Öffnen („Welche deiner Wochen läuft
  gerade? — Woche 1 / Woche 2", `#rotbar`). Sie verwirrte die meisten, und viele tippten die
  falsche Woche, ohne es zu merken (Marco). Vier Konten hatten sie bis dahin beantwortet oder
  weggetippt. Statt einer Frage gibt es eine verständliche Wahl in den Dienstzeiten unter
  **„Diese Woche"**: das Datum dieser Woche („Von Montag, 26. Oktober bis Samstag, 31. Oktober:
  Wie arbeitest du da?") und je Rhythmuswoche ein Knopf mit ihren Tagen und Stunden („Mo–Sa ·
  44,00 h · Woche 1", `wocheTageKurz()`), mit dem Farbstreifen der Woche. Sehen zwei Wochen gleich
  aus (beide „Mo–Fr"), nennt `wocheErkennbar()` ihre kürzeren Tage: „Mo–Fr · Fr 4 h" gegen
  „Mo–Fr · Di 4 h". Ebenso im Datumsschritt
  beim Planwechsel. `sched.rotOk` wird nicht mehr gebraucht.
- *Planwechsel ab einem Datum* mit 2 bis 4 Wochen fragt nach der Woche **am Stichtag** (vorher galt
  die Karte für heute, wo noch der alte Plan läuft), vorgewählt mit dem bisherigen Versatz
  (`sabRotMalen()`); das Datum wird in Ortszeit gelesen.
- *Prüfung der Blöcke* (`zeitFehler()`, `schedFehler()`): ein Block, der vor seinem Beginn endet, oder
  ein Nachmittag, der vor dem Ende des Vormittags beginnt (auch vertauscht), sperrt *Weiter* im
  Assistenten und *Speichern* im Profilmenü — der Tag geht auf, die Meldung nennt ihn. Altdaten
  rechnet `tagBloecke()` weiter mit einmal gezählter Überschneidung; Editor, Wochensumme
  (`weekTotal`) und Zeile (`hrTagH`) rechnen jetzt genauso.
- *Pause* (§ 11 Abs 1 AZG): über 6 h Arbeit mit weniger als 30 Minuten Lücke zeigt der Editor einen
  Hinweis (`pauseFehlt()`, in echten Minuten), sperrt aber nicht — die Pause darf auch geteilt im
  Block liegen.
- *Zwei Wechsel ab demselben Tag* ersetzen die Fassung, statt eine abzulegen, die nie gegolten hat
  (der Verlauf zeigte „01.10. bis 30.09.").
- Der Kommentar zur einmaligen Umrechnung des Versatzes sagt jetzt, was wirklich geschah: bei
  3-Wochen-Plänen zeigt MOJI ganz 2025 eine Rhythmuswoche anders als die alte App (die alte Zählung
  brach an fast jedem Jahreswechsel); abgegebene Blätter bleiben, wie sie sind.

Geprüft in `tests/test-dienstzeiten.js` (12) und `tests/test-einstieg.js` (11d, 11e).

**Schritt 5 · PDF und Jahresrückblick**
- *Ein halber Tag zählt 0,5* (`monthSums`), egal wie lang der Block ist — die andere Hälfte ist
  Arbeit. Vorher zählte er seinen Stundenanteil (bei 5 + 3 h ein Vormittag 0,625, zwei davon im PDF
  „1,5 Tage"). Damit sind Urlaubstage im PDF und im Rückblick Diensttage, wie im Gesetz: ein
  Samstag mit 4 h ist ein Urlaubstag. Zeitausgleich zählt weiter seinen Stundenanteil.
- *Kacheln:* Tage auf 0,1, verteilt nach dem größten Rest (`pdfZehntel()`), so ergeben die Teile
  genau „Gesamt" (vorher „1,00 h · keine Tage" und 26 + 0,5 neben 26). Unter einem Zehntel steht
  „unter 0,1 Tag".
- *Vermerk-Spalte einzeilig:* erst kleiner (bis 5,8 pt), dann gekürzt mit „…" — der Stundenteil
  bleibt immer ganz. Vorher brach der Text um und schrieb in die nächste Tageszeile.
- *Feiertag mit Arbeit:* „Mariä Empfängnis · ZA +6,00 h", rechts die 8,00 h des Feiertags, statt zweier unbenannter 8,00 h.
- *Zeitausgleich:* Wird genau ein (eindeutiger) Block eingelöst, fällt er weg wie beim halben
  Urlaub, ohne Pause. Sonst bleiben die Plan-Zeiten, und die Zeile sagt „Zeiten laut Plan" (bzw.
  „Zeiten nicht erfasst" an einem Tag ohne Plan) — MOJI erfindet keine Uhrzeiten. Unter den Kacheln
  eine Zeile „Zeitausgleich: gesammelt x h (davon y h an Feiertagen), in der Arbeitszeit enthalten ·
  eingelöst z h" (`pdfZaZeile()`); die Unterschrift rechnet ihre Höhe ab der letzten Zeile.
- *Rückblick:* „Abgegeben" und „pünktlich" nach dem **ersten** Export je Monat (`expErst`; vorher
  machte ein späteres Jahres-PDF jeden Monat „verspätet", und Aufstiege rutschten ins neue Jahr).
  Monate vor dem Beitritt zählen nur, wenn sie abgegeben wurden. Ein Monat ist erst nach seiner
  Frist (5. des Folgemonats) offen — im Dezember fehlte sonst „Lückenlos". Brückentag nur neben
  einem Feiertag, der ein freier Diensttag war. Der längste Urlaub läuft nicht über einen
  gearbeiteten Feiertag und wird von einem mitgewählten Sonntag am Rand nicht verlängert; er endet
  am Jahreswechsel (Absicht). „Volle Wochen" teilt durch die mittlere Woche der Pläne des Jahres.

Geprüft in `tests/test-rechnung.js` (8b), `tests/test-export.js` (7), `tests/test-jahr.js` (2b).

**Gegenprüfung vor dem Ausrollen.** Fünf Prüfer (Konto, Tagesrechnung, Tagesblatt/Zeitraum,
Dienstplan, PDF/Rückblick) haben den Diff `c731ae3..679af4e` gelesen und jeden Verdacht mit dem
echten Code nachgestellt; je Bereich hat ein zweiter Prüfer versucht, die Befunde zu widerlegen.
10 gemeldet, 9 bestätigt, alle behoben und mit Tests festgehalten:
- Assistent: ein über „Zurück" abgewählter Tag blieb mit seinen Zeiten im Plan (`zaFertig` schaltet
  nicht gewählte Tage aus).
- Umstellung des Kontos rechnete mit `p.sched`, auch wenn der erst künftig gilt — jetzt mit dem
  heute geltenden Plan (`schedFuer(p, heute)`); `anspruchWochen()` ohne Jahr ebenso (der Wechsel
  der Einheit war nach einem Planwechsel nicht wertneutral); `tagLaengeAlt()` rechnet wie der alte
  Faktor mit rohen Blöcken.
- Datumsschritt beim Planwechsel: die gewählte Woche wirkte auch auf „Nur korrigieren" — sie gilt
  nur noch für „Ab einem Datum" (`SAB_ALT`).
- `freiAufraeumen()` urteilt wie `evalDay` nach dem Plan des Tages und löscht keinen zählenden
  Urlaubstag mehr.
- Arbeit an einem Feiertag ohne Planstunden zählt als Feiertagsarbeit; das PDF schreibt dort kein
  „0,00 h"; die Monatsübersicht zeigt die Kachel Arbeit auch ohne Arbeitstage.

Bewusst nicht geändert: `segH` rundet krumme Minuten aus Altdaten je Block (solche Daten entstehen
nicht mehr, und abgegebene Monate behalten ihre Stunden); Krankenstand im Urlaub (Marco: wie
bisher); Arbeit am Feiertag geht 1 : 1 aufs Zeitausgleich-Konto (Marco: wie jetzt).

### Ganze und halbe Tage — nachgerechnet *(27. September 2026)*

Gerechnet wird jeder Tag in `evalDay()`: *Ganzer Tag* nimmt alle geplanten Stunden, *Vormittag*
nur die des Vormittags (der Nachmittag bleibt Arbeit), *Nachmittag* umgekehrt. Das Urlaubskonto
zählt anteilig: Urlaubsstunden durch alle Stunden des Tages (`monthSums().dUrlaub`). Mit echten
Fällen nachgerechnet (Mo–Fr 4 + 4 h, Sa nur 08–12):

| Fall | vorher | jetzt |
|---|---|---|
| Mo *Vormittag* Urlaub | 4 h Urlaub, 4 h Arbeit, ½ Urlaubstag | gleich — richtig |
| Sa *Vormittag* Urlaub | ein **ganzer** Urlaubstag, obwohl „halb" gewählt | am Samstag gibt es nur *Ganzer Tag*; Hinweis „nur ein Dienstblock (08:00–12:00)" |
| Sa *Nachmittag* Urlaub | Eintrag im Kalender, zählt **nichts** | nicht wählbar |
| So Urlaub / Krankenstand | Eintrag, zählt nichts | Kachel gesperrt: „Kein Dienst an diesem Tag" |
| Feiertag, jeder Eintrag | vom Feiertag überdeckt, zählt nichts | nur *Eigener Vermerk* wählbar, Bilanz sagt es |
| Mo Zeitausgleich −10 h | angezeigt −10, abgezogen 8 | Einlösen höchstens bis zu den geplanten Stunden |
| So Zeitausgleich einlösen | Meldung erst beim Speichern | *Einlösen* gesperrt, *Sammeln* geht |
| Mehrere Tage mit *Vormittag* | jeder Samstag darin wie oben falsch | **mehrere Tage sind immer ganze Tage** |

- **Halbe Tage** nur, wo es zwei Dienstblöcke gibt (`shHalbGeht()`); gesperrte Arten über
  `shGesperrt()`.
- **Live mitgerechnet:** Im Tagesblatt steht unter den Einstellungen *So zählt der Tag* — Summe,
  ein Balken und die Teile (Arbeit, Urlaub, Krankenstand, Vermerk, Zeitausgleich, Feiertag),
  gerechnet von `evalDay` auf einer Kopie (`tagMit()`), also genau wie Kalender, Monatsübersicht
  und PDF. Dazu, was auf das Zeitausgleich-Konto geht. Beim Zeitraum nennt die Zeile unter Von–Bis
  die Stunden und beim Urlaub die Urlaubstage (`zrZaehlen()`; ein Samstag mit 4 h ist ein ganzer).
- **Entschieden am 28.09.2026** (Marco): *Vormittag* ist der Block bis zur Mittagspause,
  *Nachmittag* der ab Dienstbeginn danach — genau die Zeiten aus den Dienstzeiten. Und das
  **Urlaubskonto rechnet in Stunden**, auf die Viertelstunde *(seit 02.10.2026 ersetzt durch das
  wertneutrale Konto in Urlaubswochen, siehe „Alle Rechnungen geprüft")*:
  - Gutgeschrieben wird der Anspruch in Stunden (`konten.topfStd`, `anspruchStd()`); genommen
    werden die Urlaubsstunden aus `evalDay` (`monthSums().urlaub`). Ein Vormittag 07–12 sind 5 h,
    ein Samstag mit 4 h sind 4 h.
  - **Tage sind nur Anzeige:** Stunden geteilt durch den *üblichen* Diensttag (`tagFaktor()`,
    die häufigste Tageslänge im Plan, bei Gleichstand die längere) — bei Mo–Fr 8 h, Sa 4 h also
    8 h: 25 Tage sind 200 h, ein Samstag ist ein halber Tag. Nicht der Durchschnitt (7,33 h), sonst
    stünden elf Arbeitstage als „11,5 Urlaubstage" da. Angezeigt mit einer Nachkommastelle
    (`fmtUT()`), daneben die Stunden.
  - Man kann weiter in Tagen einstellen (Rad in halben Tagen, Anspruch in Tagen oder Stunden);
    gespeichert wird in Stunden.
  - **Umstellung** in `normalize()`, einmal: `topfStd = topf × tagFaktor`. Wer den Anspruch in
    Stunden führte, dessen Tage kamen aus dem alten Durchschnitt — zurück mit demselben
    (`tagSchnittAlt()`), sonst wären es rund 10 % zu viel. `konten.topf` wird für ältere
    App-Fassungen in Tagen mitgeführt.
  - Wirkung auf die echten Konten (28.09.2026, nur gezählt): 5 Urlaubs-Samstage zählen jetzt je
    einen halben statt einen ganzen Tag; ein Konto führt den Anspruch in Stunden.
- **Arbeit am Feiertag** (Marco: im Handel hat man an manchen Feiertagen offen): *Zeitausgleich
  sammeln* geht am Feiertag. Der Feiertag bleibt, die Stunden kommen als Arbeit dazu und aufs
  Konto (`evalDay`, Zeile im PDF „Mariä Empfängnis · 6,00 h gesammelt"). Einlösen geht dort nicht.
- **Freie Tage im Zeitraum:** Sonntage und dienstfreie Tage zwischen Von und Bis bekommen einen
  Eintrag mit `frei: true` — gleiche Farbe, gestrichelt, zählt nichts, im PDF „Urlaub · kein
  Dienst". Antippen sagt: „Teil deines Urlaubs vom … bis …. Weil du an diesem Tag keinen Dienst
  hast, wird er nicht vom Urlaubskonto abgezogen." Feiertage bleiben Feiertage, und was an einem
  freien Tag schon steht (etwa gesammelter Zeitausgleich), wird nicht überschrieben. Die
  Meldung zählt nur die Arbeitstage; im Rückblick sind solche Tage keine Brückentage.

Geprüft in `tests/test-tag.js` und `tests/test-zeitraum.js`.

### Die Kalenderseite *(26. Dezember 2026)*

Marco: „sehr wenig Freiräume … alles so ins Maximum ausgeschöpft", und zugleich: Die Seite soll
immer ganz auf den Bildschirm passen, auch auf kleinen Geräten. Drei Entwürfe, dieser ist es:

- **Der Monat ist die Überschrift.** Er steht in der Kopfleiste (`#kopf-cal`), die hier keine Fläche
  hat (`body.kal`), rechts die Pfeile. *Heute* erscheint nur in einem anderen Monat. Beim Blättern
  gleitet der Titel in die Richtung, in die man geht. Logo, Spruch und *Kalender von …* sind weg.
- **Ein Tag hat keinen Kasten.** Zahl und Stunden, kurz geschrieben (`kurzH()`: *8 h*, *7,5 h*). Farbe
  gibt es nur, wo etwas ist: ein weiches Feld je Art. Gleiche Tage nebeneinander wachsen zusammen
  (`vr`, `vl`), nicht über die Woche hinaus und nicht beim Zeitausgleich, der je Tag für sich steht.
  Dienstfreie Tage treten zurück (`ruht`). Ein Punkt steht für einen Vermerk.
- **Heute ist ein volles Feld in der Marke**, dieselbe Form wie die anderen und 3 px kleiner. So
  bleibt die Farbe des Tages rundum sichtbar. Kein Kreis, kein Puls.
- **Die Monatsübersicht spricht dieselbe Sprache** (`malBalken()`): *200 Stunden 27 Tage*, darunter
  dieselben weichen Felder, so breit wie ihr Anteil (`--teil`), eines je Art, die vorkommt
  (`MB_ARTEN`). Mehr als vier Arten stehen zu dritt nebeneinander (`.viele`), nichts zum Wischen.
  Gibt es nur Arbeit, bleiben die Felder weg (`.nur`), sie sagten dasselbe wie die Zeile darüber.
- **Farben an einer Stelle:** `[data-t=…]` und `[data-a=…]` setzen `--kf`, `--kal-deck` die Kraft.
- **Vorgelesen** sagt jeder Tag, was er ist: *10. Februar, Urlaub, 8 Stunden*.

**Warum sie immer passt: `kalPasst()`.** Läuft in `fitScreen()`, bevor die Seite ihre Mindesthöhe
bekommt. Es misst, was neben den Tagen gebraucht wird, und teilt den Rest auf die Reihen auf:

| Marke | Was |
|---|---|
| `--zh` | Höhe eines Tages, mindestens 24 px, höchstens das 1,22-Fache seiner Breite |
| `--luft` | was übrig bleibt, wird Leerraum über und unter der Leiste und über der Monatsübersicht, höchstens 14 px je Stelle |
| `--unten` | die Leiste unten, gemessen statt geschätzt |

Im Zeitraum-Modus wird darum erst das Feld mit Von und Bis gefüllt und danach gemessen
(`zrMalen()` vor `renderCal()`), und das Band wird erst nach dem Messen gelegt (`zrBand()`).
Nachgemessen auf 16 Größen von 320 × 568 bis zum Tablet, im Browser und vom Homebildschirm, in
allen Monaten, mit allen Arten und beim Eintragen: nichts rollt, nichts ist abgeschnitten.

**Auch nach der Tastatur** (Marco, 26.12.2026, behoben): Wer einen Vermerk schrieb und bei offener
Tastatur speicherte, sah danach einen zusammengeschobenen Kalender, und er blieb so. Mit offener
Tastatur meldet das iPhone vom Homebildschirm ein Fenster von 559 statt 874 px, `kalPasst()` maß
genau dann, und wenn die Tastatur geht, kommt kein `resize` am Fenster. Seither fragt alles, was
misst, `fensterHoch()`: Es merkt sich die Höhe je Breite und glaubt keinem Fenster, das plötzlich
um mehr als 120 px niedriger ist. Und `visualViewport` meldet, wann neu gemessen wird.

### Weihnachtszeit *(seit 1. Dezember 2026)*

Jedes Jahr trägt die App ein wenig Weihnachten — auf Marcos Wunsch. Seit 25. Dezember 2026 in
zwei Teilen, die verschieden lang dauern:

| | von | bis | Schalter |
|---|---|---|---|
| **Schmuck:** Wintermütze und Lichterkette am Ladebildschirm | 1. Dezember | 23. Dezember, aus **um Mitternacht zum 24.** | `SCHMUCK_BIS`, `weihnachtszeit()`, `body.weihnacht` |
| **Schnee** im Kalender | 1. Dezember | 7. Jänner, einschließlich | `SCHNEE_BIS`, `schneezeit()`, `body.schneit` |

Davor galt beides bis zu den Heiligen Drei Königen. Entschieden wird nach der Uhr des Geräts. Wer
MOJI über Mitternacht offen hat, bekommt den Wechsel beim nächsten Zurückkommen mit
(`visibilitychange`). Zum Prüfen: `?weihnacht=1` schaltet beides ein, `?weihnacht=schnee` nur den
Schnee, `?weihnacht=0` beides aus.

- **Am Ladebildschirm trägt das Männchen eine Wintermütze** — rote Bommelmütze mit weißem
  Strickrand, leicht schräg. Sie liegt als SVG (`.mark-muetze`) im selben Maß wie das Bild
  (578 × 473) über dem Männchen, fällt kurz nach ihm herab und setzt mit einem kleinen
  Nachfedern auf. Sie geht mit, wenn MOJI der Kugel nachschaut oder bei der Übergabe an den
  Gruß kleiner wird.
- **Oben hängt eine Lichterkette** (`#sp-lichter`, gebaut in `lichterkette()`): ein Draht in
  Bögen, etwa alle 150 px einer, je drei Birnen daran in fünf Farben. Sie gehen beim Start von
  links nach rechts an und funkeln danach jede in ihrem eigenen Takt.
- **Im Kalender schneit es leise** (`#schnee`, `schneeAn()`): eine Leinwand über der App,
  unter Leiste, Menü und Blättern, etwa eine Flocke je 11 000 px² (am Handy um die 28).
  Größere Flocken fallen schneller, alle pendeln leicht. Im Dunkeln sind sie weiß, im Hellen
  lavendel mit weißem Schimmer — Weiß allein verschwand dort (`--schnee`, `--schnee-hof`, in
  allen drei Fassungsblöcken). Es schneit nur, solange der Kalender zu sehen ist, die Seite
  vorn liegt und der Vorspann weg ist (`body.locked #schnee{opacity:0}` — der Vorspann ist
  durchsichtig, sonst schaute der Schnee durch).
- **Weniger Bewegung** (*prefers-reduced-motion*): Mütze und Kette stehen still da, die
  Birnen leuchten ohne Funkeln, Schnee gibt es keinen.

Nicht dabei, bewusst: der Einstieg, die Website und der Gruß — Marco wollte die Mütze
am Ladebildschirm.

### Alles kommt aus einem Punkt *(25. Dezember 2026)*

Marco: *„die schauen so veraltet aus … hochwertige, minimalistische App-Ladeanimationen"*. Vorher
hatte jeder Moment eigene Zutaten: Linie, Glanz, Lichtschein, Reif, Schweben. Jetzt gibt es
**eine einzige Geste**, und sie trägt alle Momente: MOJIs grüne Kugel.

| Moment | Was geschieht |
|---|---|
| **Start** | Punkt → MOJI wächst heraus → die Kugel kreist, solange geladen wird |
| **Gruß** | MOJI zieht sich in den Punkt zurück, der Punkt öffnet sich zum Profilbild, der Name steigt aus einer Kante herauf, das Bild fliegt in die Leiste |
| **Anmeldeseite** | MOJI gleitet in die Zeile, dort schieben sich die Buchstaben heraus, die Schale mit den Knöpfen kommt herauf |
| **Registrierung** | MOJI gleitet über die erste Frage; die Figur dort hält still, bis er gelandet ist (`body.mojiflug`) |
| **Abschied** | rückwärts: das Bild schließt sich zum Punkt, der fällt an MOJIs Platz auf der Anmeldeseite, und dort wächst er wieder heraus (`abschiedZiel()`) |

- **Bewegt werden nur `transform` und `opacity`**, jede Lage für sich — das läuft auch dann glatt,
  wenn die App im Hintergrund rechnet. Nichts wird weichgezeichnet.
- **Die Federkurve** `--feder` ist eine `linear()`-Kurve mit Ersatz für ältere Browser.
- **Die Bahn der Kugel** rechnet `spBahn()` vor: zwei Elemente, eines vor und eines hinter MOJI,
  immer nur eines zu sehen. Gewechselt wird, wo sie ihn nicht berührt.
- **Falle:** von einer gerechneten Matrix zu `scale(0)` kann der Browser nicht gleiten, er springt
  auf halbem Weg um. Darum endet `introSammeln()` bei `scale(.02)`.
- **Der Grund deckt** jetzt nach 0,46 s; `GRUSS_REIN` (480 ms) muss länger sein, weil das Abmelden
  dahinter die Seite wechselt.
- **Weniger Bewegung:** MOJI und das Profilbild stehen einfach da, ohne Runde und ohne Flug.

Weg sind Ladebalken (`.sp-lade`, `balkenZug()`), `.mark-glanz`, `.mark-licht`, `.hallo-ring`,
`.hallo-licht` und das Schweben. `halloBild`, `halloGlanz`, `lichtAuf` und `lichtAtmen` gehören nur
noch dem Blatt beim Export. Was die drei Abschnitte darunter über Linie, Reif, Licht und Zeiten
sagen, ist damit überholt; geblieben sind Medaillon, Grund, Flug und Anflug.

Geprüft in `tests/test-vorspann.js` und `tests/test-einstieg.js`.

### Profil löschen und der Abschied *(26. Dezember 2026)*

Marco: *„das schaut auch irgendwie verbuggt aus und funktioniert nicht wirklich"*. Drei Fehler
steckten darin, alle drei erst am bewegten Bild zu sehen:

| Was störte | Woran es lag | Jetzt |
|---|---|---|
| Das Schweinchen kam ständig | es hing an `dlZu()`, und das rufen auch der Pfeil, der Wisch und Escape; dann lag 4,7 s eine unscharfe Fläche über dem Menü | **ganz weg.** Pfeil, Wisch und Escape schließen sofort; nur bei **Behalten** hüpft MOJI kurz (`dlBehalten()`) |
| Beim Abmelden blitzte der Kalender auf | der Tipp klappte das Menü zu, während der Abschied erst aufblendete | das Menü bleibt stehen, bis er deckt (`abschiedAuf()`) |
| Am iPhone wurde der grüne Punkt zur großen Kugel | Safari vergisst ein fertiges `transform`, solange auf **demselben Element** noch eine Animation auf `scale` wartet | Zumachen, Halten und Verschwinden in **einer** Bewegung (`bildZu`) |

**Die Seite** hat die Form der anderen Unterseiten: Karte mit MOJI, Zeilen, *Vorher als PDF sichern*
(führt zum Export), Regler, *Behalten*. `--fort` (0 bis 1) an `#dlbox` sagt, wie weit gezogen ist;
daraus rechnet das CSS, wie klein MOJI wird und welche Zeile schon verblasst. `dlLaune()` gibt ihm
das Gesicht dazu: ab 10 % `bang`, ab 60 % `weint`, die Augen folgen dem Griff. Lässt man früher los,
kommt alles zurück. Während gelöscht wird, dreht sich ein Ring, und die Seite lässt sich nicht
schließen. Geht es schief, steht es im Satz der Karte, nicht in einer Meldung mit Haken.

**Nach dem Löschen** verabschiedet sich MOJI auf derselben Bühne wie beim Abmelden (`GRUSS.aus`,
„Mach's gut"), statt ohne Übergang zur Anmeldeseite zu springen.

**Der Abschied wartet** auf die Anmeldeseite (`_abWartet`, `abschiedFrei()`): Dauert das Abmelden bei
schwachem Netz länger als der Gruß, gab er sonst den Blick auf den Kalender frei. Und „Deine Zeiten
sind gesichert" steht nur noch da, wenn das auch stimmt.

Im Menü steht *Abmelden* jetzt ganz unten, *Profil löschen* eins darüber.

Geprüft in `tests/test-menue.js`, `tests/test-geraet.js` und `tests/test-einstieg.js`.

### Vorspann, Gruß und Abschied neu gezeichnet *(11. November 2026)*

Marco: *„schaut nicht sauber aus"* — Start, Anmelden, Abmelden, überall wo das Profilbild dabei
ist. Am Bild nachgesehen (Vorschau im Handy-Format, Animationen an festen Zeitpunkten
angehalten), lagen vier Dinge übereinander:

| Was störte | Woran es lag | Jetzt |
|---|---|---|
| Das Profilbild war weich | 212 px breit gezeigt, die Motive sind **192 px** breit — am Handy mehr als dreifach hochgezogen | ein **Medaillon** mit höchstens 124 px (`clamp(104px,31vw,124px)`) |
| Verwischte Flecken | Männchen, Profilbild und Buchstaben kamen aus 18 px Unschärfe und gingen in 14 px Unschärfe; bei der Übergabe lagen zwei unscharfe Formen eine halbe Sekunde ineinander | **kein Weichzeichner mehr** auf dieser Bühne — alles steigt herauf (`translateY` + `scale`), scharf von Anfang an |
| Der Schirm wechselte die Farbe | der Grund des Grußes (`.aurahg`) war dichter gefärbt als die Wolken hinter der App | **derselbe Grund**: Grundfarbe plus eine zweite Ausgabe der fünf Farbwolken (`.hallo-grund > .bg`); `halloWolken()` stellt sie auf den Stand der echten, damit beim Blenden keine Wolke springt |
| Zu viel Licht auf einmal | Lichtstreif (stand als heller Stummel am Rand), Lichthof, Glanz, breiter Schatten | **ein Zeichen: der Reif.** Der Lichtstreif (`.hallo-komet`) ist weg |

**Der Reif** (`.hallo-ring`, bisher nur am Ende der Registrierung) gehört jetzt zu jedem Gruß:
beim Anmelden schließt er sich einmal um das Bild (0,95 s), beim Abmelden steht er geschlossen
da und geht zum Schluss in derselben Richtung wieder auf (`ringAuf`). Er wartet unsichtbar —
sonst schaut das runde Strichende schon in der Wartezeit als Punkt heraus.

**Das Medaillon** trägt denselben hellen Rand wie das Profilbild in der Leiste unten (ein
Schatten ohne Weichzeichnung, 6 px bei 124 px — im Flug schrumpft er mit und kommt als die
2,3 px an, die das Bild dort trägt) und dahinter das Pastell des Motivs (`--hallo-bg`).

**Der Vorspann:** Das Männchen kommt **zuerst** (`LOGO_AB` 140 ms), die Linie wächst danach
darunter aus der Mitte (`BALKEN_AB` 620 ms, bis zur Hälfte in `BALKEN_HALB`). Vorher stand fast
eine Sekunde lang nur ein Strich auf dem Schirm. Die Linie ist schlicht: satt in der
Markenfarbe, ohne Schweif, Funke und Aufblitzen (`.voll` ist entfallen). Beim Ende ohne Gruß
blendet der Schirm nur ab, das Männchen geht selbst ein Stück hinauf (`markRaus`) — kein
Vergrößern, keine Unschärfe über den ganzen Schirm.

**Die Übergabe** an den Gruß ist ein Wechsel in zwei Zügen statt einer Überblendung: das
Männchen zieht sich in 0,34 s zusammen, erst dann steigt das Profilbild herauf. Dafür trägt der
Gruß nach dem Vorspann die Klasse `.nachspann` (gesetzt in `endIntro()`), die seine Uhr um drei
Zehntel verschiebt (`--bild-start`, `--hz-start`, `--zeile-start`, `--ring-start`).

Unverändert: die Zeiten (`INTRO_MIN`, `GRUSS.*.dauer`, `GRUSS_REIN`, `UEBERGABE`), der Flug in
die Leiste und der Anflug beim Abschied, Glanz und leises Licht hinter dem Bild, Konfetti und
Wellen bei der Registrierung. `halloBild`, `funkePuls` und `funkeBlitz` gibt es weiter — sie
gehören jetzt nur noch dem Blatt beim Export (`.exblatt`, `.exspur`), das nicht Teil dieses
Umbaus war. Was die Abschnitte vom 26. und 27. September unten über Lichtstreif, Lichtspur und
Unschärfe sagen, ist damit überholt.

### Der Vorspann in der Handschrift des Grußes *(27. September 2026)*

Der Vorspann spricht jetzt dieselbe Sprache wie Gruß, Abschied und Registrierung:

- **Das Männchen kommt aus der Unschärfe** (`markRein`) — von leicht unten, etwas kleiner,
  ohne Überschwingen, dieselbe Bewegung wie das Profilbild im Gruß. Vorher wuchs es nur und
  blendete auf.
- **Dahinter derselbe leise Schimmer** (`.mark-licht`, `--licht-a`, `lichtAuf`/`lichtAtmen`),
  und steht es, schwebt es fünf Pixel (`markSchweben`, über `translate`).
- **Der Glanz** wandert weiter einmal über die Silhouette, jetzt erst, wenn sie scharf ist (0,7 s).
- **Der Ladebalken ist eine Lichtspur** wie der Lichtstreif um das Profilbild: ein Schweif in
  der Markenfarbe, der nach hinten ausläuft, ein weißer Funke mit violettem Hof als Kopf
  (`.sp-lade i::after`, pulsiert leise), und ein Glanz, der durch die Spur wandert
  (`spurGlanz`). Kommt er bei 100 % an, leuchtet der Funke einmal auf — `balkenZug()` setzt
  dafür `.voll`, nach `transitionend` oder spätestens nach der Zugdauer. Die Schiene darunter
  bleibt in der Textfarbe der Fassung. Was er anzeigt, ist unverändert der echte Start.

### Der Auftritt des Grußes *(26. September 2026)*

Vorher federte das Profilbild mit einer Drehung herein, der Text blendete auf, und nach 2,35 s
blendete alles gemeinsam aus. Jetzt läuft es in dieser Reihenfolge ab:

| ab | was geschieht |
|---|---|
| 0 s | Das Männchen des Vorspanns verschwimmt und wird kleiner (`uebergabeMark`), darüber blendet der Gruß auf |
| 0,1 s | Hinter dem Bild geht ein leiser Schimmer in der Markenfarbe auf (`.hallo-licht`) und atmet danach mit |
| 0,12 s | Das Profilbild kommt aus der Unschärfe, von leicht unten und etwas kleiner, **ohne Überschwingen** |
| 0,5 s | Der Name setzt sich Zeichen für Zeichen zusammen, jedes 34 ms nach dem vorigen, aus der Unschärfe |
| 0,75 s | Ein Lichtstreif läuft einmal um das Bild (`.hallo-komet`) |
| 1,05 s | Ein Glanz wandert über das Bild, der Satz darunter zieht sich zusammen wie ein Blick, der scharf stellt |
| 1,4 s | Das Bild schwebt fünf Pixel auf und ab, bis es weitergeht |
| 2,75 s | **Der Flug**: das Bild holt kurz Luft, hebt leicht ab und zieht in einem Bogen hinunter auf das Profilbild in der Leiste |

**Der Flug** (`halloFlug()`) ist das, was den Gruß mit der App verbindet: man sieht, wo das Bild
hingehört. Die Bahn ist eine quadratische Kurve mit dem Kontrollpunkt etwas rechts über dem
Start, die Zeit läuft über `kurve(.5, 0, .14, 1)` — ruhiger Abflug, zügige Mitte, lange weiche
Landung. Web Animations bekommt 49 fertig gerechnete Bilder und läuft linear; so bleibt die
Bahn eine Kurve, statt zwischen wenigen Stützpunkten zu knicken. Nebenbei nimmt das Bild die
Ecken des kleinen an (30 % → 17 von 48 px) und neigt sich in der Mitte um fünf Grad.

Währenddessen blenden Farbfläche, Text und Licht aus. **Der Kalender darunter bewegt sich
nicht.** Eine erste Fassung ließ ihn über `body.halloflug #v-cal` aus der Unschärfe auftauchen.
Das ersetzte `viewIn` auf `section.view.on`, und als die Klasse bei der Landung ging, lief
`viewIn` von vorn: der Kalender sprang 14 px hinunter und glitt wieder hoch. Dasselbe tat
seit Längerem `body.kalrein` am Ende des Funnels. Darum gilt: **keine Klasse gibt `#v-cal`
eine Animation** — `kalenderRein()` läuft über Web Animations, und nur, wenn nicht geflogen wird.

**Der Grund ist die Fläche der Hauptseite, sonst nichts.** Zwei Zwischenstände flogen wieder
raus: ein Lichtstaub aus kleinen violetten Punkten (passte nicht zur Fläche) und drei große
violette Lichtkegel darüber (zu kräftig, *„schaut etwas billig aus"*). Der Schimmer hinter dem
Bild steht auf `--licht-a` .22 dunkel und .13 hell, vorher .5 und .34. Das Profilbild in der Leiste und seine violette
Zahl sind so lange leer (`body.halloflug`); gelandet, kommt das echte Bild unter dem fliegenden
hervor, federt einmal nach, und die Zahl springt auf.

Damit das Bild bleiben kann, während alles andere geht, trägt der Gruß seine Farbfläche als
**eigene Lage** (`.hallo-grund.aurahg`), nicht mehr als Hintergrund der Bühne. Beim Abflug
steht das Farbwandern mit in der Animationsliste — ohne es sprang der Verlauf mitten im
Ausblenden auf Anfang.

**Abschied und Registrierung** *(26. September 2026)* tragen dieselbe Handschrift:

- **Abmelden** ist die Anmeldung rückwärts. `halloAnflug()` lässt das Bild aus der Leiste in
  einem Bogen in die Mitte fliegen, über dieselbe Bahn wie `halloFlug()`, nur rückwärts
  durchlaufen. Die Bühne blendet dafür nicht als Ganzes auf (`.hallo.kommt`), nur ihr Grund,
  in denselben 0,62 s — sonst käme das Bild halb durchsichtig an, und das Abmelden wartet
  weiter auf `GRUSS_REIN`. Name und Satz setzen später ein (`--hz-start`, `--zeile-start`).
  Zum Schluss **schläft das Bild ein** (`halloEinschlafen`: unscharf, etwas kleiner, sinkt),
  und erst danach geht die Fläche (`halloAbWeg`, 1 s, darum `GRUSS_WEG` = 1000).
- **Dabei behoben:** Der Zuhörer für `SIGNED_OUT` rief `loginScreen()`, sobald `signOut()`
  durch war — nachgemessen nach 8 ms, noch während der Abschied aufblendete. Die Anmeldeseite
  schien durch. Solange `doLogout()` läuft (`_meldetAb`), räumt jetzt nur es selbst ab: 667 ms.
- **Registrierung:** Der Lichtstreif zeichnet den Reif. Beide liegen auf derselben Form
  (`inset:-6%`), laufen über dieselbe Zeit und Kurve, und das Ende des Reifs sitzt am Ende
  des Schweifs. Ist der Reif zu, gehen zwei Lichtwellen in seiner Form vom Bild aus
  (`.hallo-welle`), das Bild atmet einmal auf (`halloPuls`) und das Licht dahinter blitzt
  (`lichtBlitz`). Konfetti und Haken sind raus. Das erste Bild der Wellen ist unsichtbar:
  mit `both` stand es sonst schon während der Wartezeit als dicker Rahmen da.

**Nach Ab- und Wiederanmelden fehlte das Profilbild** *(behoben 27. September 2026)*.
`doLogout()` versteckt `#avwrap`; zurück holte es `go()` mit `ME ? 'grid' : 'none'`. Diese
Zeile ging am 21. September beim Umzug in die Leiste verloren. Wer sich ohne Neuladen wieder
anmeldete, hatte kein Profilbild — und der Gruß kein Ziel, er blendete also wie früher aus.
Die Prüfung *Wieder angemeldet ist es zurück* in `test-kalender.js` spielt den Weg nach und
schlägt ohne die Zeile an (gegengeprüft).

**Kein Flug**, wenn die Leiste nicht zu sehen ist (`halloZiel()` gibt dann `null`): beim
Abmelden, unter einem Blatt, oder bei *weniger Bewegung*. Dann blendet alles gemeinsam aus
wie bisher. Ein Tippen auf den Gruß startet den Flug sofort (`grussEnde()` → `halloAbtreten()`).

### Überblendungen und die Kurve dafür

`--ease-out` ist `cubic-bezier(.16,1,.3,1)`, also Expo: nach einem Sechstel der Zeit ist fast
alles passiert. Für **Bewegung** ist das richtig — etwas kommt an und legt sich hin. Für
**Deckkraft** ist es falsch: das Bild ist sofort halb weg und zieht dann lange nach, was als
Zucken gelesen wird. Überblendungen nehmen deshalb `--ease-blend`, `cubic-bezier(.4,0,.6,1)` —
symmetrisch, in der Mitte am schnellsten.

**Und eine Falle, die beim Umbranden zugeschnappt ist.** Vier Flächen blenden auf und ab:
Vorspann, Gruß, Geburtstagskarte und das Schweinchen. Ihre `.on`/`.weg`-Regeln stehen weiter
oben in der Datei als `.aurahg`. `animation` ist ein **Kurzschreiben** — wer dort nur das
Wandern der Farben hineinschreibt, löscht damit das Auf- und Abblenden. Dazu schlägt
`#hallo.aurahg` (eine ID) die Regel `.hallo.on` (zwei Klassen). Nachgemessen war das Ergebnis:

| Fläche | war | ist |
|---|---|---|
| Vorspann aus | `splashOut` über **5 s** — die Dauer kam aus `#splash.aurahg`, gleich stark und weiter unten; abgeräumt wurde nach 1,15 s, also mitten im Bild | `splashOut` 1,1 s |
| Gruß ein/aus | gar keine Überblendung, er sprang | `halloRein` 0,62 s / `halloWeg` 0,9 s |
| Geburtstagskarte | gar keine, sie sprang | `qdoneIn` 0,3 s, hinaus `popGrundRaus` 0,3 s |
| Schweinchen (bis 26.12.2026) | gar keine, es sprang | `bleibRein` 0,3 s / `bleibRaus` 0,5 s |

Die Flächen tragen jetzt **beide** Animationen nebeneinander:
`animation:var(--aura-anim), halloRein …`. `--aura-anim` hält das Wandern an einer Stelle,
damit es nicht viermal dasteht.

**Das Profilmenü ist Vollbild** und nach Themen gegliedert — Konto, Arbeitszeit, Einstellungen,
Sitzung. Das Menü blieb dabei dasselbe DOM: Alle Klick-Handler hängen delegiert an `#menu`, und
die Untermenüs liegen als Flächen darin. Kopiert man die Knöpfe woandershin, ist nichts mehr
verdrahtet.

**Nach rechts wischen heißt zurück** — aus einem Untermenü ins Menü, aus dem Menü in den
Kalender. Nur nach rechts: das ist die Richtung, in die der Pfeil oben links zeigt, und
dieselbe, die das Betriebssystem für *zurück* benutzt. Die Fläche hängt am Finger, ein Viertel
der Breite oder ein schneller Stups lösen aus, alles darunter federt zurück. Senkrecht bleibt
dem Rollen überlassen. Dasselbe Muster wie beim Monatsblättern im Kalender.

> **Zwei Fehler, behoben am 25. Dezember 2026.** In *Persönliche Daten* schloss der Wisch gleich
> das ganze Menü: die Seite fehlte in `lage()`, der Liste der offenen Flächen. Der Pfeil führt
> dieselbe Liste noch einmal; eine Prüfung vergleicht jetzt beide. Und in Chrome mit
> Fingerbedienung brach der Wisch auf **jeder** Menüseite ab (`pointercancel`), weil den Flächen
> `touch-action:pan-y` fehlte. In jsdom fällt das nicht auf, dort gibt es keinen Browser, der den
> Zug für sich nimmt: solche Gesten mit echten Fingerereignissen nachstellen.

Ausgenommen ist der **Löschen-Griff** (`.dlz`) — der wird selbst nach rechts gezogen. Startet
der Wisch dort, passiert nichts; startet er daneben, geht das Löschen-Fenster zu. Das ist die
sichere Richtung: ein danebengegriffener Zug bricht die Löschung ab, statt sie auszulösen.

Drei Zeilen tragen einen **Schieberegler** statt eines Pfeils: Erscheinungsbild,
Monats-Erinnerung und Passkey. Der Stand steht in `aria-pressed` an der Zeile — das treibt das
Aussehen und ist zugleich die Auskunft für Vorleseprogramme. `aria-busy` hält ihn still,
solange gerechnet oder gefragt wird. **Kein Pfeil neben einem Regler:** der Regler ist die
Handlung, ein Pfeil daneben verspricht eine zweite Ebene, die es nicht gibt.

### MOJI als App: der Weg auf den Home-Bildschirm

Unter *Einstellungen* steht die Zeile **MOJI als App**. Sie öffnet eine Seite (`#hbbox`), auf der
MOJI zwischen drei leeren Kacheln landet, darunter der Weg — und zwar nur der, der auf diesem
Gerät stimmt (`hbWeg(ua, mehrfinger)`):

| Gerät | Weg | woher |
|---|---|---|
| Android und andere, wenn der Browser es anbietet | ein Knopf *Zum Home-Bildschirm* (`beforeinstallprompt`) | Chrome am Mac, als Handy nachgestellt: das Angebot kommt; am echten Android noch offen |
| Android und andere, sonst | Menü des Browsers → Installieren → Bestätigen | Anleitung von Chrome |
| iPhone bis iOS 18 | Teilen → Zum Home-Bildschirm → Hinzufügen | Simulator, 18.6 |
| iPhone, iOS 26 | drei Punkte neben der Adresse → Teilen → … | Handbuch von Apple |
| iPhone ab iOS 27 | Seitenmenü neben der Adresse → Teilen → … | Simulator, 27.3, bis zum fertigen Symbol |
| iPad, Chrome am iPhone | Teilen → … | nicht nachgegangen |

- **Die Fassung steht in `Version/27.3`, nicht in `iPhone OS`.** Safari 27.3 meldet sich im
  Simulator als `iPhone OS 18_7`; wer dort nachsieht, zeigt den falschen Weg.
- **Läuft MOJI schon als App** (`alsHomeApp()`), ist die Zeile weg.
- **„Danach dort einmal neu anmelden"** steht dabei, weil die App vom Home-Bildschirm am iPhone
  einen eigenen Speicher hat.
- Die Liste sieht aus wie eine `.mgruppe`, heißt aber nicht so: Gruppen ohne Menüzeile blendet
  das Menü als leer aus, und die Schritte waren beim ersten Versuch unsichtbar.

### Was beim Umbau auf Vollbild liegen blieb

Fünf Sachen stammten aus der Zeit, als das Menü ein kleines Fenster war, das rechts oben
aufklappte. Sie standen alle noch drin und sind am 13. September 2026 nachgezogen worden:

| war | warum das im Vollbild schiefging |
|---|---|
| `.menu-card{animation:pop}`, `transform-origin:100% 0` | Die ganze Seite fuhr aus der rechten oberen Ecke auf 94 % herein. Schlimmer: solange ein `transform` an der Karte liegt, richten sich alle `position:fixed`-Kinder nach *ihr* statt nach dem Fenster |
| `miIn{translateX(9px)}` an jeder Zeile | 9 px Überstand nach rechts beim Öffnen. `overflow-y:auto` rechnet `overflow-x:visible` zu `auto` um — die Seite war also seitlich scrollbar, und einmal geschoben blieb sie geschoben |
| Untermenüs `position:absolute` in `.mbody`, teils `inset:-4px -6px` | Sie begannen 201 px weit unten, waren so hoch wie der ganze Menüinhalt (806 px bei 812 px Schirm) und standen seitlich 6 px über |
| `.zurueckbtn` mit `left:7px;top:6px` | Sass im Nichts und scrollte weg |
| `zurueckInsMenu()` mit 170 ms Halteschicht | Die Pause sollte den unscharfen Hintergrund halten, bis das kleine Fenster wieder aufgeht. Bei einer deckenden Seite sah man in diesen 170 ms schlicht den Kalender — der kleine Sprung beim Zurückgehen |

Dazu zwei Fallen, die nichts mit dem Umbranden zu tun haben:

- **Der Schließen-Knopf ging oft nicht.** Der Handler prüfte `e.target.dataset.close`. Der Knopf
  trägt aber ein SVG, das ihn fast ganz ausfüllt — getroffen wurde also meist das `<path>` darin,
  und dessen `dataset.close` ist leer. Jetzt `e.target.closest('[data-close="menu"]')`.
- **Ein `z-index` wirkt nur im eigenen Stapel.** Die Untermenüs liegen in `.mbody`, und `.mbody`
  bekommt durch seine Einblendung (eine Animation auf `opacity`) einen eigenen Stapel. Ihr
  `z-index:6` zählte nur dort drin — die Fußzeile *Eine App von Studio MARU* steht im Quelltext
  nach `.mbody` und lag damit obenauf: sie schien mitten durch das Löschen-Fenster. Solange eine
  Fläche offen ist, hebt sich deshalb `.mbody` als Ganzes.

Und einer im Profilbild: der Rahmen lag als `border` am Kasten. Ein `border` schiebt den
Inhaltsbereich um seine Breite nach innen — das Bild füllte also nur 82 von 84 px, und
dazwischen blitzte der weiße Grund als 1-px-Ring durch. Im Dunkeln ging der im hellen Rand
unter, im Hellen stand eine weiße Linie im dunklen Rand. Der Rahmen liegt jetzt als `::after`
über dem Bild.

**Beim Umfärben zu beachten:** Farben, die doppelt gedeutet wurden, fallen auseinander. Das alte
Gold war Marke *und* Urlaubsfarbe, ein Fast-Weiß war Schriftfarbe *und* Fläche, ein Blau war
Arbeitszeit *und* Zeitausgleich. Alle drei sind jetzt getrennt benannt. Und: `!important` schlägt
jede Animation — eine so übersteuerte Eigenschaft friert ein.

### Nochmal auf den Kalender tippen

Steht man schon auf dem Kalender und tippt den Tab unten erneut, kommt der **laufende Monat**
zurück und lädt sich sichtbar neu — dieselbe Geste wie in jeder Tab-Leiste. Der Heute-Knopf
oben rechts ruft dieselbe Funktion, `kalenderFrisch()`; zwei Wege, ein Verhalten.

Drei Dinge, die dabei zählen:

- **Nur wenn man schon darauf steht.** Wer vom Export kommt, will die Ansicht wechseln und den
  Monat wiederfinden, in dem er war. Gemerkt wird das *vor* `go()`.
- **Nicht im Zeitraum-Modus und nicht mitten im Blättern.** Dort ist der Kalender die
  Auswahlfläche; ein Monatssprung wäre ein Verlust.
- **Das Datum wird frisch geholt**, nicht aus `NOW`. `NOW` steht seit dem Laden fest; wer MOJI
  als Symbol am Bildschirm hat, lässt die App über Wochen offen und landete sonst im falschen
  Monat. `renderCal()` rechnet den heutigen Tag ohnehin frisch aus.

Die Bewegung nimmt `--ease-blend`, nicht `--ease-out` — siehe *Überblendungen und die Kurve
dafür*. Mit Expo war das Gitter nach 150 von 500 ms schon bei 90 % Deckkraft und das Neuladen
las sich als Blinzeln. Jetzt: 0,15 / 0,27 / 0,57 / 0,88 / 1,00 über 550 ms.

### Hell und Dunkel umschalten

**Den Schalter gibt es an zwei Stellen:** im Profilmenü und — als Sonne beziehungsweise Mond —
oben rechts am Einstiegsbildschirm. Beide laufen über dieselbe Routine.

**Der Schalter lädt die Seite neu.** Zwei Gründe:

1. Die **Statusleiste des Betriebssystems** übernimmt `theme-color` nur beim Laden. Ändert man
   das Meta später, bleibt sie am Startbildschirm in der alten Farbe stehen.
2. Der Wechsel wird dadurch ein Schnitt statt eines Umspringens von hundert Einzelteilen.

Damit das nicht wie ein Absturz aussieht, läuft es in dieser Reihenfolge: Fassung anlegen (der
Schalter bewegt sich, die App färbt um) → Wahl sichern → ein Deckel in der **neuen** Farbe
blendet auf → neu laden. Ein Vermerk in `sessionStorage` (`moji.fassung`) sorgt dafür, dass
danach **weder Vorspann noch Gruß** kommen — acht Sekunden für eine Schalterumlegung wären
absurd. `FASSUNG_NEU` liest ihn beim Start einmal und löscht ihn sofort.

Vor dem Neuladen wird noch **hochgeladen**, falls etwas offen ist: die Sammelroutine sendet
verzögert, sonst fände ein zweites Gerät die alte Fassung vor. Hängt die Verbindung, geht es
nach 1,4 s trotzdem weiter — die Wahl liegt ja schon im Gerätespeicher und im Profil.

**Nach dem Neuladen deckt ein Deckel die Lücke.** Bis `go()` die erste Ansicht setzt, vergeht
Zeit — dazwischen liegt das Laden der Cloud-Bibliothek, also das Netz. In dieser Lücke stand die
**Kopfleiste über einer leeren Seite**: die Anmeldeseite braucht sie nicht, sie war nur da, weil
`go()` noch nicht gelaufen war. Am Handy las sich das, als blitze kurz der Kalender auf — und
zwar *oft, aber nicht immer*, je nach Verbindung. `vorspannUeberspringen()` legt deshalb den
Deckel des Wechsels gleich wieder an, in der **neuen** Farbe; `go()` nimmt ihn weg, sobald etwas
dasteht. Eine Notbremse nach vier Sekunden sorgt dafür, dass er nie liegen bleibt.

**Milchglas braucht eine gleichmäßige Tönung.** Die Kopfleiste hatte einen Verlauf im Grund —
am Handy von 66 auf 26 Prozent hinunter — bei überall gleich starkem Weichzeichner. Unten sah
man dadurch durch eine fast ungetönte, aber kräftig verwaschene Schicht, und direkt darunter war
der Inhalt wieder gestochen scharf. Das las sich als **Schliere quer über den Kopf**, und was
dort sitzt — ein Zurück-Knopf etwa — stand zur Hälfte darin. Seit 20. September 2026 ist die
Tönung flach (`.78`, am Handy `.72`), der Weichzeichner bleibt. Eine Scheibe, kein Schmierer.

Die beiden Leisten, die **absichtlich auslaufen** — die Fußzeile mit *Kalender/Export* und die
klebende Knopfzeile im Funnel —, tragen dafür **gar keinen Weichzeichner mehr**. Ihr Verlauf
beginnt bei null; ein gleich starker Weichzeichner darüber erzeugte oben dieselbe Schliere. Der
Verlauf allein reicht, er endet ohnehin bei 94 Prozent.

**Wer vor der Anmeldung umlegt, dessen Wahl wandert mit.** Am Einstieg ist noch kein Profil da,
die Wahl liegt also nur im Gerät. `erscheinungUmschalten()` legt sie in diesem Fall zusätzlich
unter `moji.fassung.wahl` in den `sessionStorage`; `erscheinungAusProfil()` holt sie beim ersten
Profil heraus, schreibt sie hinein und löscht den Vermerk. Umgekehrt gilt weiterhin das Profil:
ohne Vermerk zieht die App den Stand aus `ME.erscheinung`.

**Die Fassung steht jetzt vor dem ersten Anstrich.** Ein kleines Skript im `<head>`, noch vor
dem Stilblock, liest `moji.erscheinung` und setzt `data-theme` *und* `theme-color`. Bisher tat
das ein Skript ganz am Ende der Seite — bis dahin war schon hell gezeichnet, und wer dunkel
eingestellt hat, sah bei **jedem** Start ein weißes Aufblitzen. Beim Umschalten, das die Seite
absichtlich neu lädt, wäre das der auffälligste Moment überhaupt gewesen.

> **Offen:** `apple-mobile-web-app-status-bar-style` steht fest auf `black-translucent`. Das
> heißt: am Startbildschirm läuft der Inhalt unter die Statusleiste und deren Schrift ist
> weiß — in der hellen Fassung also weiß auf hell. Ein Umstellen auf `default` würde das lösen,
> ändert aber das Layout (`env(safe-area-inset-top)` fällt auf 0) und ließ sich hier nicht am
> echten Gerät prüfen.

### Das Osterei

Ein Tipp auf den **MOJI-Schriftzug** oben: der macht Platz nach rechts, das Maskottchen kommt
von links heraus, wackelt kurz und verschwindet wieder. Kein Hinweis darauf, keine Beschriftung
— es soll gefunden werden, nicht angeboten. 2,5 Sekunden, danach steht alles wie vorher.

**Es kommt auch von selbst vorbei.** Seit 14. September 2026: das erste Mal nach **1 bis 2½
Minuten**, danach irgendwann zwischen **4 und 9 Minuten**, jedes Mal neu gewürfelt. Ein fester
Takt wäre ein Uhrwerk, und ein Uhrwerk überrascht niemanden. Die meisten Besuche sind kurz —
darum kommt das erste früh, damit es überhaupt jemand zu sehen bekommt.

Von selbst aber nur, wenn der Schriftzug wirklich dasteht (`eiFrei()`): nicht während des
Vorspanns oder des Grußes, nicht auf den Seiten ohne Kopfleiste (Einstieg, Funnel, Assistent,
Dienstzeiten), nicht hinter einem offenen Blatt oder Menü, nicht im Zeitraum-Modus, nicht bei
ruhender Seite und nicht, wenn jemand weniger Bewegung eingestellt hat. Eine Überraschung
hinter einem Blatt ist keine — sie ist nur verbraucht.

> **Seit 26. Dezember 2026 geparkt.** Auf der Kalenderseite steht statt des Schriftzugs der Monat,
> damit ist das Osterei nirgends mehr zu sehen. Der Code liegt noch da und läuft wieder, sobald der
> Schriftzug zurückkommt.

Drei Dinge, die dabei zählen:

- **Der Untertitel blendet weg.** Nachgerechnet: auf einem 375er-Schirm bleiben neben
  Schriftzug, Untertitel und Profilbild nur rund 24 px Luft. Schöbe man beide um 34 px nach
  rechts, läge *Mehr Zeit fürs Wesentliche* unter dem Profilbild.
- **Zwei Ebenen, zwei Animationen.** Die Hülle (`.bmoji`) kommt und geht, das Bild darin
  wackelt. Beides in eine Animation zu legen hieße, Verschieben und Drehen in jedem
  Zwischenschritt von Hand zu mischen.
- **Das Bild kommt erst beim ersten Mal** und die Bewegung wartet auf `img.decode()`. Sonst
  schleppt jeder Start 16 KB mit, die niemand sieht — und die Hülle startet mit 0 px Höhe, das
  Männchen erschiene mittendrin. `aspect-ratio:120/98` hält die Höhe zusätzlich stabil.

`LOGO_MOJI` ist **nur das Männchen**: Körper, Gesicht, grüner Punkt und der weiße Umriss
drumherum, weder Kachel noch Hintergrund. Freigestellt wurde es, indem der Verlauf der Kachel
**gemessen und abgezogen** wurde: aus einem Ring am Kachelrand — garantiert reine Kachel — je
Kanal eine Ebene angepasst und über das Feld fortgeschrieben. Was heller ist als diese Ebene
(der weiße Umriss) oder kräftig gesättigt (Körper, Punkt), ist das Männchen. Der Schlagschatten
fällt heraus, weil er *dunkler* und entsättigt ist — auf hellem Grund wäre er ein grauer Hof.
Augen und Mund holt ein Löcherfüllen zurück, sie liegen mitten im Körper.

Ein einfaches Fluten vom Rand her scheiterte zweimal: erst lief es durch die weichgezeichnete
Kante (99,8 % der Kachel weg, das Männchen mit), dann blockierte der helle Ring der Kachel es
(nur die Ecken weg). Weiß und die blasse Kachel sind beide entsättigt — über Farbe allein
lassen sie sich nicht trennen.

**Seit 26. September 2026 ist das ein neues Bild**, und das Herausrechnen ist Geschichte. Es war
nie ganz sauber: der weiße Rand franste aus, auf dunklem Grund blieb ein grauer Saum, und die
Farben waren blass, weil ein Teil der Kachel mit in den Körper gerechnet war. Das neue kommt
freigestellt aus der Vorlage — satte Farben, feine Körnung, ein dünner grauer Umriss um den
weißen Rand. Das alte schnitt außerdem den Rand unten links ab; das neue zeigt den ganzen
Sticker.

Es ist **in dasselbe Verhältnis 385:315 eingepasst**, mittig mit transparentem Rand. Dieses
Verhältnis steht an fünf Stellen fest im CSS (`aspect-ratio`), und so gilt es überall weiter, ohne
dass eine Regel angefasst werden musste — im Vorspann, am Osterei, im Postfach, in den
Blattmarken. **578 × 473 Pixel**, weil der Vorspann das Bild bei 141 bis 173 px zeigt; auf einem
dreifachen Schirm sind das bis zu 519 Pixel. Die Körnung komprimiert schlecht: 32 KB bei
WebP-Qualität 78 statt 10 KB — aber 78 ist von 90 im direkten Vergleich nicht zu unterscheiden,
und 90 hätte 56 KB gekostet.

### Serien — ein Zeitraum ist mehr als seine Tage

Ein Zeitraum schrieb bisher jeden Tag einzeln in `ME.events`; dass sie zusammengehören, stand
nirgends. Wer einen davon zurücksetzte, bekam ein Loch mitten im Urlaub und musste die übrigen
von Hand nachziehen.

Seit 13. September 2026 trägt jeder Tag aus einem Zeitraum eine Kennung: `ser` = erster Tag
`>` letzter Tag, also `2026-09-14>2026-09-25` — lesbar, auch in der Datenbank. Wird ein Tag
mit Serie zurückgesetzt, fragt MOJI: **nur diesen Tag** oder **alle N Tage**.

**Zwei Wege, eine Serie zu finden** (`serieVon(y, m, d)`):

1. **Mit Kennung** — alle Tage mit derselben `ser`.
2. **Ohne** — vom angetippten Tag nach beiden Seiten laufen, solange der Nachbar denselben
   Eintrag trägt (gleicher Typ, gleicher Umfang, gleicher Text). Das ist nötig, weil alles,
   was vor dem 13. September eingetragen wurde, keine Kennung hat.

Der zweite Weg hat eine Regel, auf die es ankommt: **Tage ohne Dienst werden übersprungen, ein
freier Arbeitstag beendet die Serie.** Ein Urlaub über zwei Wochen hat am Sonntag keinen
Eintrag — er ist trotzdem eine Serie. Ein Arbeitstag ohne Eintrag mittendrin ist dagegen eine
echte Lücke: dort wäre ein Eintrag zu erwarten gewesen. Was als Dienst gilt, entscheidet
`qTouched()` aus dem Dienstplan — beim Vorgabeplan von Miller Optik also auch der Samstag.

**Beim Löschen fliegen die Tage weg.** `tageLoeschen(keys, wort)` zeichnet die Kacheln erst mit
`.weg` (45 ms Versatz je Tag, bei elf gedeckelt), lässt sie schrumpfen und ausblenden — und
löscht **erst danach**. Umgekehrt schrumpften leere Kacheln: das Zeichen muss noch da sein,
während es geht. Solange das läuft, sperrt `_wegBusy` das Öffnen eines Tagesblatts — die
Einträge stehen ja noch, das Blatt zeigte etwas, das es gleich nicht mehr gibt.

### Dienstzeiten mit Datum

Wer seine Arbeitszeiten ändert, bekommt alte Monate **nicht** mit dem neuen Plan gerechnet.
Ein im März abgegebenes Blatt zeigt im Dezember noch dieselben Stunden.

Gespeichert wird sparsam: `sched` bleibt der Plan, der **jetzt** gilt. Daneben liegen in
`schedAlt` die abgelösten Fassungen, jede mit dem Tag, an dem sie endete — aufsteigend und
lückenlos:

```
schedAlt: [ { bis:'2026-09-30', sched:{…} },      ← gilt bis einschließlich 30.09.2026
            { bis:'2026-12-31', sched:{…} } ]     ← gilt 01.10. bis 31.12.2026
sched:    {…}                                     ← gilt ab 01.01.2027
```

`schedFuer(profil, datum)` liefert den Plan dieses Tages; `evalDay()` fragt dort, und damit
auch Kalender, Summen und PDF-Export. Profile ohne `schedAlt` verhalten sich exakt wie vorher.

**Beim Speichern fragt MOJI**, weil sich die Absicht nicht erraten lässt:

| Antwort | Wirkung |
|---|---|
| *Schon immer* | überschreibt den aktuellen Plan rückwirkend — für Tippfehler |
| *Ab einem Datum* | legt eine neue Fassung an, Vorschlag ist der nächste Monatserste |

Wer nur den Reiter umgestellt hat, sieht keine Frage: `schedGleich()` vergleicht nur Zeiten und
Rhythmus, keine Bedienspuren. Ein Wechseldatum **vor** einer bestehenden Grenze wird abgelehnt —
sonst wäre nicht mehr klar, welcher Plan dazwischen galt.

Unter *Dienstzeiten* steht der **Verlauf**: jede Fassung mit Zeitraum und Wochenstunden, die
aktuelle hervorgehoben. Eine Fassung lässt sich entfernen; ihre Zeit fällt dann an die
nächstjüngere, damit keine Lücke entsteht. Ohne diese Liste stünde ein versehentlich falsch
gesetztes Datum für immer fest.

Nicht betroffen ist `tagStunden()` — die Umrechnung von Urlaubsstunden in Tage nimmt bewusst
den **heutigen** Plan, denn der Anspruch gilt jetzt.

### Wochenrhythmus

Bei mehr als einer Woche muss MOJI für jeden Tag wissen, welche Woche des Rhythmus gilt.
Gerechnet wird das in **`wochenNr()`**: Wochen werden fortlaufend durchgezählt seit Montag,
1. Jänner 2024, in UTC und auf den Montag abgerundet, damit Sommerzeit nichts verschiebt.
Die eine Stelle, die daraus die Rhythmuswoche macht, ist `rhythmusWoche(sched, datum)` —
Kalender, Profilmenü und PDF-Export fragen alle dort.

**Nicht die Kalenderwoche.** Genau daran ist es bis September 2026 gescheitert: Jahre wie
2026 haben **53** Kalenderwochen, und auf KW 53 folgt KW 1. Bei zwei Wochen Rhythmus ergibt
`(53−1) % 2` dasselbe wie `(1−1) % 2` — dieselbe Woche zweimal hintereinander, und ab da läuft
alles um eine Woche verschoben. Aufgefallen an Samstag, 9. Jänner 2027, der frei anzeigte,
obwohl er Arbeitstag wäre. Der Versatz hätte bis 2033 gehalten, im Kalender wie im Export.
`isoWeek()` gibt es weiterhin, aber nur noch zum **Anzeigen** („gerade läuft KW 37").

**Der Versatz** steht als `sched.offset` im Profil und zählt gegen `wochenNr()`.
`sched.basis = 'lauf'` merkt sich, dass die Umrechnung schon gelaufen ist; Profile von vorher
werden in `normalize()` **einmalig** umgerechnet, so dass am Tag der Umstellung dieselbe Woche
läuft wie vorher. Bereits exportierte Monate werden nicht rückwirkend verändert — ein
abgegebenes Blatt nachträglich umzurechnen hilft niemandem.

### Einstellungen: eine Form für alle Unterseiten *(25. Dezember 2026)*

Marco: „irgendwie harmoniert das alles nicht mehr so". Jede Unterseite hatte ihren eigenen Kopf, eigene
Kästen und einen anderen Umschalter. Jetzt gibt es jedes Teil genau einmal:

| Teil | Klasse | Wo |
| --- | --- | --- |
| Kopf mit Pfeil und Titel, so hoch wie die Kopfleiste, klebt oben | `.ukopf` | alle Unterseiten |
| Pille *Bearbeiten*, offen gefüllt | `.uschloss` | Dienstzeiten, Zeit & Urlaub, Urlaubsanspruch |
| Karte wie um die Menüzeilen | `.ukarte`, `#v-hours .card` | alle |
| Übersicht oben: große Zahl, ein Satz, MOJI | `.hzo` | Dienstzeiten, Zeit & Urlaub, Urlaubsanspruch |
| Zeile, links der Name, rechts der Wert | `.uzeile` | Zeit & Urlaub, Urlaubsanspruch |
| Klappt beim Bearbeiten auf / zu | `.unur` / `.uzu` | alle mit *Bearbeiten* |
| Umschalter | `.useg` | Rhythmus, Wochen, Stunden/Tage, Einheit |
| Leiste am Platz der Navigation | `.uleiste` | *Speichern*, bei den Dienstzeiten auch *Verwerfen* |

- **Unten steht entweder die Navigation oder eine Entscheidung.** Beim Bearbeiten weicht die Leiste über
  `body.hrmodus` (Dienstzeiten) oder `body.umodus` (`uLeiste()`).
- **Ein Rand für alles**, `--u-rand`: Am Tablet stehen Menü und Unterseiten mittig, höchstens 560 breit.
  Vorher rutschte das Menü dort nach links.
- **Die Menüzeilen zeigen den Stand** (`malMenuStand()`): Wochenstunden, Zeitausgleich und offener Urlaub,
  Anspruch.
- **Zwei alte Fehler:** Wer das Menü aus *Persönliche Daten* heraus schloss, stand beim nächsten Öffnen
  wieder darin. Und ein geänderter Urlaubsanspruch ging verloren, wenn man ohne *Speichern* zurückging;
  jetzt sichert jeder Schritt (`kBaldSichern()`).

### Der Kopf ist die Karte

Seit 20. September 2026 beginnt das Profilmenü mit der **Mitgliedschaftskarte**. Davor standen
dort zwei Kästen — einer mit Name und Bild, einer mit der Stufe — und die Karte lag hinter einem
eigenen Menüpunkt: dreimal dieselbe Person, drei Kanten, drei Rundungen.

Jetzt ist es ein Stück: Bild, Name, Firma, Adresse, Postfach und Sicherungsstand, rechts die
Plakette, darunter die Leiter und unten das **dunkle Band** mit der Wortmarke und dem Stand der
Sammlung (*10 von 12 Karten*). Ein Druck darauf öffnet die Karte.

**Die Farbe kommt aus der Stufe** (`--pa`/`--pb`, dieselben Pastelltöne wie die große Karte).
Wer aufsteigt, sieht es beim Öffnen des Menüs und nicht erst in einem Kasten weiter unten.

**Die Tinte ist eine eigene** (`--ma-ink`), nicht `--f-2`. Das ist ein Kartentoken und in der
hellen Fassung fast Weiß — der Name wäre unsichtbar gewesen. Im Hellen mischt `--pa` 84 % Weiß unter
die Stufenfarbe, dort ist die Tinte dunkel.

**Im Dunkeln trägt die Karte Nacht** (seit 25. Dezember 2026). Bis dahin blieb sie auch dort im Pastell
und war das Hellste am ganzen Schirm. `rangVars()` liefert jetzt zusätzlich `--na`/`--nb`, dieselbe
Stufenfarbe tief ins Dunkle gezogen (`mischTief()`), und `--ma-ink` wird hell. Der Kontrast ist für alle
zwölf Stufen geprüft (mindestens 4,5).

**Gedrückt wird die ganze Fläche**, und die liegt als eigener Knopf *unter* dem Inhalt
(`.ma-flaeche`, `z-index:0`). Profilbild und Postfach behalten ihre eigenen Knöpfe und holen sich
`pointer-events:auto` zurück — Knöpfe ineinander gibt es in HTML nicht.

**Die Plakette trägt die Farbe ihrer Stufe.** Sie saß mit 82 % Tinte wie ein schwarzer Fleck in
der Ecke; jetzt `--rd`, die dunkle Farbe des Rangs — sie gehört ja zu ihm. **Dasselbe für das
Band unten:** Schwarz saß auf dem hellen Pastell wie ein Riegel und verschwand in der dunklen
Fassung im Grund der Seite.

**Und der Glanz wandert auch hier.** Dasselbe schmale Lichtband wie auf der großen Karte zieht
quer über den Kopf — er *ist* ja die Karte, also soll er sich auch so verhalten. Es lag zuerst
als fester Verlauf darauf und stand still. Die Bewegung hängt an `.menu.on:not(.zu)`: bei
geschlossenem Menü liefe sie unsichtbar weiter und kostete bei jedem Bild Arbeit.

**Der Druck geht über `scale`, nicht über `transform`.** Der Einlauf des Menüs
(`miInVoll`) läuft als Animation über `transform` — und eine Animation schlägt jede normale
Regel. Ein `transform:scale()` beim Andrücken kam deshalb nie an. Die eigenständige Eigenschaft
`scale` kommt ihr nicht in die Quere. Und gedrückt bleibt er, **solange der Finger liegt**: ein
Stups nach fester Uhr (220 ms) war beim Tippen vorbei, bevor man ihn sah.

Mitgegangen ist die **Liste aller Stufen**: Sie hing an der Stufenleiste, die es nicht mehr gibt.
Sie war kurz ein dritter Knopf in der Kartenleiste — ein Blatt, das aus einem Blatt aufgeht, und
in einer Zeile für zwei Knöpfe. Jetzt ist sie eine **gewöhnliche Menüzeile** (*Alle Stufen*) und
zieht dieselbe Fläche auf wie *Zeitausgleich*: im Menü, nicht darüber.

### Der Stapel

Hinter dem Kopf liegt seit 20. September 2026 kein einzelnes Blatt mehr, sondern **zwölf
Karten — eine je Stufe**. Die erreichten in ihrer Farbe, die kommenden hinter einem Schloss.
Gewischt wird seitlich, eingerastet auf jeder Karte.

**Drei Zustände, immer derselbe Aufbau** — Band, Fenster, Name, ein Fach —, damit beim Wischen
nichts springt. Nur was im Fach steht, wechselt:

| | Fach | dazu |
|---|---|---|
| **erreicht** | *Geschafft mit 36 Monaten* | ein Stempel oben rechts |
| **aktuell** | die gesparte Zeit | — |
| **verschlossen** | *noch 1 Monat · ab 40* | ein Schloss über dem Tier, grau statt farbig |

**Eine Leiter gibt es nicht mehr.** Sie stand nur auf der aktuellen Karte und machte sie 50 px
höher als alle anderen — beim Wischen sprang die Reihe. Die Auskunft war ohnehin doppelt: die
nächste Karte sagt, wie viel noch fehlt. Nachgemessen sind jetzt **alle zwölf 499 px** hoch.

**Die Farben soffen nach unten ab.** Der Verlauf lief von der Rangfarbe nach fast Schwarz — 58 %
Schwarz beigemischt. Weil Name, Fach und Fuß alle unten liegen, war genau dort von der Farbe
nichts mehr übrig, und aus der Entfernung sahen alle zwölf gleich dunkel aus. Jetzt sind es drei
Halte **um die Rangfarbe herum**: oben 12 % aufgehellt, in der Mitte die Farbe selbst, unten 26 %
tiefer. Die Karte bleibt überall bunt.

Weiter hinauf geht es nicht. Die Schrift ist weiß, und die helle Rangfarbe (`--rf`) trägt sie
nicht mehr — nachgerechnet 2,6:1 bei Blau und 1,7:1 bei Gelb. Die satte (`--rf2`) trägt sie mit
2,4 bis 5:1, und ein zarter Schatten unter der Schrift macht den Unterschied dort, wo es knapp
ist. Er kostet nichts an Farbe.

**Zwei Sonderregeln für die Legende sind weggefallen** — eine goldene mit festen Werten und eine
graue, die sie für die verschlossene Karte wieder zurücknahm, weil `faerbe()` die Goldklasse an
beide hängt. Das Schema macht die Legende von selbst golden, und `.kt.zu` bleibt grau, weil
nichts mehr danach kommt. **Das geteilte Bild nimmt dieselben drei Halte**, sonst teilt man ein
Bild, das dunkler ist als das, was man vor sich hat.

**Das Fußband nimmt die Fassung auf** (`--kt-band`): im Hellen hell durchscheinend, im Dunkeln
grau. Vorher lag dort Schwarz mit 34 % — auf einer farbigen Karte ein harter Riegel, der lauter
war als alles darüber.

**Das Tier ist groß.** Von allem, was MOJI hat, erkennt man die Tiere am schnellsten wieder —
116 Stück, jedes ein eigenes. Eine Karte, auf der das Tier klein in der Ecke sitzt, verschenkt
das.

**Das Wischen macht der Browser** (`scroll-snap-type: x mandatory`). Das ist auf dem Telefon
flüssiger, als es eine gerechnete Bewegung je wäre: es klebt am Finger und läuft mit dem Schwung
weiter. Dazu kommt nur die **Tiefe** — die Karte in der Mitte steht voll da, die Nachbarn treten
zurück. `kartenTiefe()` setzt dafür `--nah` (0 bis 1) je Karte, und zwar **einmal je Bild**
(`requestAnimationFrame`), weil ein Scroll-Ereignis öfter feuert als der Schirm zeichnet.
Angewendet wird es über `scale`, nicht `transform` — sonst fahren Einlauf-Animationen dazwischen.

**Zwei Fallen, beide nachgemessen:**

- `faerbe()` hängt die Goldklasse an **jede** Karte der zwölften Stufe, auch an die verschlossene.
  Eine verschlossene Legende, die golden leuchtet, wäre ein Versprechen, das die Karte nicht
  halten kann — `.kt.zu.gold` setzt sie wieder auf Grau.
- Die Karten stehen nebeneinander und werden alle so hoch wie die höchste, denn nur die aktuelle
  trägt die Leiter. Ohne `margin-top:auto` klebte das dunkle Band bei den anderen mitten in der
  Karte.

**Dreimal dieselbe Liste ist weggefallen.** Die Stufen gab es als Fläche im Menü (`rangbox`), als
eigenes Blatt (`rsheet`) und kurz als Knopf in der Karte. Der Stapel ist alle drei: er zeigt jede
Stufe, ihren Namen, ihren Satz und was sie kostet.

**Beim Wischen drehen sich die Karten leicht mit** (`--seite`, der vorzeichenbehaftete Abstand
zur Mitte, mal 16 Grad). Das sieht nicht nur besser aus — es sagt auch, dass die Karte eine
Rückseite hat. Ohne diesen Hinweis kam niemand auf die Idee, sie umzudrehen. Beim Aufschlagen
stupst die vordere Karte zusätzlich einmal an. Während gewischt wird, läuft die Drehung **ohne
Übergang** (`.kt-bahn.wischt`) — sonst liefe sie dem Finger hinterher, genau wie vorher die
Größe.

**Die Vorderseite füllt die Karte** (`flex:1`). Die Karten werden alle so hoch wie die höchste;
ohne das blieb unter dem Band ein Streifen blanke Karte stehen, und weil das Band durchscheinend
ist, sah es aus, als lege es sich über das Fach darüber. Dass eine Karte überhaupt höher wurde,
lag am Fach: bei *Geschafft mit 20 Monaten* rutschte der Wert in eine zweite Zeile. Jetzt bricht
dort nichts mehr um.

**Umdrehen gibt es weiterhin.** Ein Tipp dreht die Karte, die vorne liegt — hinten das Zeichen
als Prägung, darunter *Mitglied seit*, *Abgegeben*, *Zuletzt* und *Dafür nötig*, und ganz unten
der Satz der Stufe. Ein Tipp auf eine halb sichtbare Karte daneben **holt sie erst in die
Mitte**: sonst dreht man Karten um, die man gar nicht anschaut.

**Der Glanz wandert nur auf der vorderen Karte** (`.kt.vorn`). Zwölf laufende Lichtbänder wären
Arbeit für nichts — elf davon sieht niemand.

**Und das Ruckeln kam vom Übergang.** Auf `.kt` lag ein `transition:scale .18s`. Während des
Wischens wird `--nah` bei *jedem Bild* neu gesetzt; der Übergang fing bei jedem dieser Werte von
vorne an und lief dem Finger hinterher. Ohne ihn folgt die Größe dem Scrollen unmittelbar.

**Das Aufschlagen kommt aus der Karte im Menü.** Vorher blendete der Stapel nur auf und stand
schlagartig da. Jetzt misst `mkvFlug()` beide Rechtecke — die Karte im Menükopf und den Stapel an
seinem Platz — und fährt die Strecke dazwischen ab: nachgemessen 299 px nach oben, Start auf 96 %,
620 ms auf einer Expo-Kurve. Nach 90 ms ist der Weg schon zu zwei Dritteln gemacht, den Rest legt
sich die Bewegung nur noch hin. Es ist dieselbe Karte, also ist es dieselbe Bewegung. Zurück geht
es in 300 ms und wieder auf das Menü zu. Kommt der Aufruf nicht aus dem Menü, sondern von der
Aufstiegsfeier, gibt es keine Fläche, aus der etwas kommen könnte — dann nur ein kurzes
Aufsteigen. Wer Bewegung abgestellt hat, bekommt keine.

**Und beim zweiten Öffnen waren die Karten weg.** Der Rückflug hält seinen Endzustand fest
(`fill:both`), sonst blitzten die Karten beim Schließen noch einmal auf — aber er blieb danach als
fertige Animation am Element hängen. Der Hinflug hält nichts fest, also gewann nach seinem Ende
wieder der alte Endzustand: Deckkraft 0. Nachgemessen trat es ab der zweiten Runde auf, jedes Mal.
`mkvRuhe()` bricht deshalb vor jedem Flug ab, was noch am Element liegt, und der Timer beim
Schließen räumt ebenfalls auf. Der erste Riegel ist der wichtige: wer gleich wieder aufmacht,
kommt dem Timer zuvor. Fünf Runden im Browser nachgeprüft, eine davon hastig mitten in der
Schließbewegung — jedes Mal volle Deckkraft.

**Die Plakette schlug durch die Karte.** *Erreicht* stand beim Umdrehen spiegelverkehrt auf der
Rückseite. `.kt-vorn` erzeugte keinen Stapelkontext — `position:relative` allein reicht dafür
nicht —, also sortierte sich jedes Kind mit `z-index` in den Kontext der Drehbühne ein, und die
trägt `preserve-3d`. Dort stand die Plakette als eigenes Objekt im Raum, mit eigener Rückseite.
`isolation:isolate` auf beiden Seiten hält die Kinder in der Ebene ihrer Seite.

**Und sie lag auf dem Zähler.** Oben rechts steht im Band die Nummer der Karte; die Plakette saß
17 px daneben. Jetzt sitzt sie **im Fenster**, wo oben Platz ist, weil das Tier tief im Bild
steht — als Glasplakette statt als weißer Fleck.

**Die Rückseite war nach oben gedrückt.** Prägung, Titel und die vier Zeilen standen dicht
gedrängt unter dem Rand, darunter blieb ein Loch, und ganz unten hing der Satz. Die Rückseite ist
so hoch wie die Vorderseite — der Platz war da, nur nicht verteilt. Jetzt nimmt der Datenblock
(`flex:1`) den Rest ein und teilt ihn gleichmäßig auf: nachgemessen **61, 61, 61, 60 px**. Das ist
die Ordnung, die ein Ausweis hat, ein Feld pro Zeile. Die Werte stehen in der Display-Schrift mit
gleich breiten Ziffern, die letzte Linie schwebt nicht mehr frei, und der Satz unten sitzt an
einer eigenen Kante. Dazu hat jede Karte jetzt **eine Haarlinie innen** — gedruckte Karten haben
eine Kante, Flächen auf dem Schirm nicht.

**Das Fach saß auf der Kante.** Auf der aktuellen Karte — der höchsten der Reihe — bleibt für das
`margin-top:auto` am Fußband nichts übrig, also stand *Zeit gespart* genau auf dem Band. Die 15 px
stehen jetzt fest am Fach.

**Quer über die Ansicht lief eine harte Kante.** Über der Kartenunterkante war der Grund getönt,
darunter abrupt hell — und das über die ganze Breite, auch neben den Karten. Es war der
abgeschnittene Schatten: er reicht 58 px unter die Karte (`0 26px 56px -24px`), die Bahn ließ ihm
aber nur 4 px und schnitt ihn mit `overflow-y: hidden` glatt ab. Jetzt sind es **48 px**, der
Schatten läuft weich aus, und zwischen Karte und hellem Bereich steht Luft. Die Karten bleiben
gleich groß.

**Und der Block unter der Karte hing an ihr.** Punktreihe und Hinweis klebten 12 px unter der
Karte, darunter blieb ein Loch bis zu den Knöpfen. Jetzt nimmt die Kiste die ganze Höhe und zwei
`auto`-Abstände teilen den freien Raum: einer über der Titelzeile, einer zwischen Karte und
Punktreihe. Nachgemessen auf dem Telefon: **63 px** Luft unter der Karte, **29 px** über der
Leiste.

### Die Wortmarke in der Kopfleiste

**In der vom Homebildschirm gestarteten App war der Schriftzug weich**, unten fast verschwommen —
in Safari nicht. Die Unterzeile *Mehr Zeit fürs Wesentliche* daneben stand dabei gestochen scharf.
Das war der Hinweis: Beide sitzen in derselben Kopfleiste, aber nur der Schriftzug trug einen
Filter. Die Wortmarke liegt als weißes Bild vor und wurde auf Hell per `filter:invert(1)`
umgedreht — mitten in einer Leiste aus Milchglas (`backdrop-filter`). Einen Filter in einer
Filter-Ebene rastert WebKit gern in niedriger Auflösung, und in der installierten App offenbar
anders als im Browser.

Seit 26. September 2026 gibt es **eine zweite, fertig schwarze Datei** (`LOGO_WORD_TINTE`, 3 KB),
und `anwenden()` setzt mit der Fassung die passende. Kein Filter mehr. Der alte Kommentar an der
Regel hatte es schon gesagt: *sauberer wäre eine zweite Datei … aber fürs Ansehen genügt das.*

Im Browser ließ sich der Fehler nicht nachstellen — Chromium rastert das anders als WebKit auf dem
iPhone. Nachgeprüft ist, dass kein Filter mehr am Schriftzug liegt und beide Fassungen die
richtige Datei bekommen, auch beim Wechsel ohne Neuladen; eine Nachstellung mit 59 px
Statusleiste zeigte, dass keine Schicht über dem Schriftzug liegt.

**Das reichte nicht, und die zweite Vermutung war auch falsch.** Unter iOS 27 blieb der Kopf
unscharf. Als Nächstes war das Milchglas dran: eine deckende Kopfleiste nur für die installierte
App. Auch das änderte nichts — und das nächste Bildschirmfoto zeigte warum: **Die Überschrift
„Meine Firma" war genauso weich**, und die steht weder in der Kopfleiste noch trägt sie einen
Filter. Am Bild nachgemessen: die Oberkanten der Buchstaben weich (Kantenstärke 92 von 255), die
Unterkanten scharf (255). Ein Weichzeichner, der von der Statusleiste nach unten ausläuft.

**iOS 27 zeichnet in vom Homebildschirm gestarteten Web-Apps alles weich, was unter der
Statusleiste liegt.** Und die Seite sagte iOS ausdrücklich, dass sie dort liegen will:
`apple-mobile-web-app-status-bar-style` stand auf `black-translucent`, zusammen mit
`viewport-fit=cover`. Seit 26. September steht es auf **`default`** — die Statusleiste bekommt
ihre eigene Fläche, und darunter liegt kein Inhalt mehr, der verschwimmen könnte. Das Kopfskript
setzt es vor dem ersten Anstrich passend zur Fassung (`black` auf Dunkel, als sichere Wahl, falls
ein Gerät die `theme-color` nicht liest). `env(safe-area-inset-top)` ist damit in der App 0, und
alle Polster, die damit rechnen, fallen von selbst weg.

Die deckende Kopfleiste ist wieder herausgenommen — das Milchglas war nie die Ursache. Die zweite
Datei für die Wortmarke bleibt: sie ist ohnehin sauberer als ein Filter. Und das Manifest trug
noch die dunkelblauen Farben aus der Zeit vor dem Umbranden (`#0A1129`, `#080D22`); iOS kann sie
für die Statusleiste heranziehen, sie stehen jetzt auf der hellen Fassung (`#F4F1FA`).

**Einen Haken hat es: iOS speichert die Einstellung im Symbol** und fragt die Seite nie wieder
danach. Am 25. Dezember 2026 meldete Marco den weichen Streifen noch immer, und im Simulator
(iOS 27.3, iPhone 18 Pro und iPhone 17e) ließ es sich mit einem Streifenbild nachmessen:

| Symbol angelegt | gespeicherte Einstellung | oben |
|---|---|---|
| vor dem 26.09.2026 | `LegacyBlackTranslucent` | weich, auch mit der heutigen Seite |
| danach, helle Fassung | `Default` | scharf, eigene Fläche |
| danach, dunkle Fassung | `LegacyBlack` | scharf, eigene Fläche |

Den Weichzeichner kann die Seite nicht abschalten, sie kann ihm nur ausweichen. Seither rechnet
alles, was am oberen Rand steht, mit **`--oben`** statt direkt mit `env(safe-area-inset-top)`:
Liegt die Seite unter der Statusleiste, kommen 20 px dazu, sonst bleibt es bei 0. Der Schriftzug
beginnt damit bei alten Symbolen 31 statt 11 px unter der Kante, bei neuen ändert sich nichts.
Neue Regeln am oberen Rand müssen ebenfalls `var(--oben)` nehmen; `tests/test-menue.js` zählt mit.

**Was der Simulator nicht zeigt:** Dort endet die Unschärfe genau an der Kante der Statusleiste, am
echten iPhone reichte sie im September bis in die Buchstaben darunter. Die 20 px sind nach jenem
Bildschirmfoto bemessen; am iPhone von Marco ist der Schriftzug damit scharf (25.12.2026). Wer den Streifen ganz loswerden will, entfernt
das Symbol und legt es in Safari neu an; danach ist einmal neu anzumelden, weil iOS der App vom
Homebildschirm einen eigenen Speicher gibt.

### Die Leiste unten

Seit 21. September 2026 steht unten eine **Leiste mit vier Zielen**: Kalender, Export, Meine Firma
und das Profil mit dem eigenen Bild. Sie klebt am unteren Rand, geht über die volle Breite und ist
86 px hoch, aus Milchglas mit einer gleichmäßigen Tuchfarbe — ein Verlauf unter einem
Weichzeichner ergibt Schlieren, das war bei der Kopfleiste schon einmal zu sehen.

**Der erste Anlauf schwebte** — 12 px vom Rand, mit Schatten. Das sah gut aus und **hüpfte**: In
Safari fährt die Adressleiste beim Scrollen ein und aus, und eine festgesetzte Leiste wandert dabei
mit. Am Rand klebend fällt dasselbe Mitwandern nicht auf, weil sie dort ohnehin anliegt. Den
Sicherheitsabstand des Telefons trägt sie in ihrem eigenen Polster.

**Als App vom Homebildschirm wanderte sie nach oben** (Marco, 25.12.2026, behoben): nach jedem
Wechsel zwischen Kalender und Export stand sie woanders. Betroffen sind Symbole von vor dem
26.09.2026, bei denen die Seite unter der Statusleiste liegt. iOS macht das Fenster dort nur so hoch
wie die Seite lang ist, und `fitScreen()` maß die Seite wiederum am Fenster, noch dazu mitten im
Hereingleiten der Ansicht. Nachgemessen im Simulator (iOS 27.3, iPhone 18 Pro, 874 px hoch):

| | Leiste endet bei |
|---|---|
| vorher, Kalender · Export ohne Banner | 839 · 828 px |
| nachher, altes Symbol, jeder Wechsel | 874 px |
| neues Symbol, vorher wie nachher | ganz unten (812 px Fenster, darüber die Statusleiste) |

Seither gilt vom Homebildschirm (`html.heim`, gesetzt im Kopfskript) eine Mindesthöhe von `100vh` —
aber nur, wenn oben ein Sicherheitsabstand da ist. Bei neuen Symbolen zählt `100vh` die Statusleiste
mit, und jede Seite ließe sich um 62 px schieben. `fitScreen()` misst jetzt über `offsetTop`.

**Lange Seiten rollen in einer eigenen Fläche** *(seit 26. Dezember 2026)*. Marco fiel auf, dass
*Meine Firma* anders rollt als das Menü: Dort federt es am Ende weich nach, hier blieb es hart
stehen. Das Fenster darf nämlich nicht federn (`overscroll-behavior-y:none`), sonst zieht es die
Leiste unten mit. Export, Meine Firma und Dienstzeiten rollen darum jetzt in `#app` selbst
(`body.flaeche`, Liste `FLAECHE`), so wie das Menü in seiner Karte. Die Leisten liegen außerhalb und
bleiben stehen. Jede Seite beginnt oben, ein zweiter Tipp auf das Symbol rollt weich hinauf.

**Und die Größen hatten kein Verhältnis zueinander:** 23 px Symbole in einer 57 px hohen Leiste,
daneben ein 38 px großes Bild, das unverändert aus der alten Kopfleiste übernommen war. Jetzt sind
die Symbole 28 px (bis 26.12.2026: 26), die Wörter 10 px, und **das Profilbild ist der Anker**: 42 px, mit hellem Ring
und Schatten, 8 px nach oben herausragend. Es ist das Einzige in der Leiste, das ein Bild ist — das
darf man sehen.

**Die drei Zeichen neu** (Marco, 26.12.2026: „die stören mich aktuell"). Vorher standen zwei dünne
Linien-Symbole neben einem bunten Becher und einem Foto, vier Dinge in vier Sprachen. Jetzt:

| Punkt | Ruhe | Man ist dort |
|---|---|---|
| Kalender | Umriss mit dem **Datum von heute** (`malTabTag()`) | gefüllt mit demselben Verlauf wie das Feld *heute* |
| Export | Blatt mit abgeschrägter Ecke, Pfeil nach oben | gefüllt, der Pfeil fährt einmal hinauf |
| Meine Firma | **drei Gesichter aus dem Team** | violetter Ring um jedes, sie hüpfen einmal |

Das Datum wechselt auch, wenn die App über Mitternacht offen war (`visibilitychange`).

**Meine Firma zeigt Menschen** statt eines Bechers, denn dort geht es um mehrere Leute. `tabLeute()`
nimmt zuerst die Lieblinge, dann wer zuletzt da war, höchstens drei und nie einen selbst; das eigene
Bild steht gleich daneben. Solange das Team noch nicht geladen ist, stehen drei Schattenrisse da.
Die Gesichter liegen wie das Team selbst nur im Arbeitsspeicher und sind nach dem Abmelden weg.

**Ein Bubble Tea ist die Nachricht.** Wartet einer auf Antwort, tauchen die Gesichter ab und bis zu
**drei Becher** springen nacheinander auf, jeder in der Sorte, die man mit dieser Person hat. Schickt
man einen zurück, geht genau dieser Becher, die anderen rücken zusammen; nach dem letzten kommen die
Gesichter wieder. Eine Zahl steht erst **ab vier** dabei, vorher sieht man es ja (`TAB_BECHER`).
Vorgelesen wird es immer: „Meine Firma, 2 Bubble Teas warten auf dich". Während Vorspann und Gruß
bleibt es ruhig (`_zaehlerFrei`), sonst liefe der Auftritt hinter dem Vorhang ab.

**Wartende Becher melden sich selbst:** alle fünf Sekunden kurz, dann wieder Ruhe. Einer winkt, zwei
stoßen an, bei dreien hüpft der mittlere. Die Bewegung steckt in den letzten 30 % der Keyframes. Eine
Animation, die dauernd zappelt, übersieht man nach zwei Minuten; eine, die sich hin und wieder
meldet, nicht. Der Drehpunkt sitzt am Fuß: um die Mitte gedreht sähe es aus wie ein Propeller.

**Die drei Wörter stehen da.** Im ersten Anlauf trug nur der aktive Punkt sein Wort; das war hübscher
und sagte weniger.

**Das Profilbild bleibt, wie es ist** (Marco, 26.12.2026: „genau so lassen"): 48 px, das Männchen
rutscht um 14 % in den Rahmen, wenn die Zahl aufspringt. `tests/test-menue.js` hält die Maße fest.

**Unter dem Profilbild steht kein Wort.** Die drei anderen Punkte brauchen eines — ein Symbol
allein muss man raten —, das Bild ist sein eigener Name. Dafür sitzt es mittig in der Leiste statt
auf der Grundlinie der anderen und ist 48 statt 42 px groß.

**Bilder zeigen ihren Zustand als Ring** — ein Gesicht wird nicht violett. Wer dran ist, bekommt
einen violetten Ring statt des hellen, beim Team wie beim Profil.

**Alle Zahlen sind violett.** Rot sagt *etwas ist schiefgegangen*; hier wartet nur etwas — eine
Nachricht, ein Aufstieg, ein Bubble Tea. Damit fielen zwei Sonderfälle weg: die violette Variante
für Becher und der halb-halb-Verlauf, wenn beides zusammenkam.

**Und die Becher zählen nicht mehr am Profilbild mit.** Dort stehen Nachrichten und Stufenaufstiege
— Sachen, die im Menü warten. Die wartenden Bubble Teas stehen an *Meine Firma*, wo man sie
beantwortet. Eine Zahl gehört an die Stelle, an die sie schickt.

**Das Profilbild ist von oben rechts heruntergewandert** und sitzt als vierter Punkt rechts außen,
mit seinem roten Zähler. Ein Eingang ins Menü genügt; oben wird dafür Platz frei. Verschoben wurde
das Element selbst, nicht nachgebaut — so gelten `malAvatar()`, der Zähler und sein Anlauf
unverändert weiter. Der Klick hing dabei am Bild; jetzt ist der ganze Punkt der Knopf, Bild und
Wort gehören zusammen. Dafür ist das Bild vom `<button>` zum `<span>` geworden — ein Knopf im Knopf
geht in HTML nicht.

**Sie steht auf jeder Seite** — auch in den Unteransichten und **im Profilmenü**. Nur der Einstieg
kennt sie nicht: dort gibt es noch kein Profil, zu dem sie führen könnte, und der Zeit-Assistent
hat seine eigene Führung unten. Steht das Menü offen, ist **Profil** der Punkt, auf dem man steht —
es liegt ja über der Seite.

**Das Kreuz oben rechts im Menü ist damit weggefallen.** Jeder Weg hinaus führt über die Leiste:
Kalender, Export, Meine Firma — oder noch einmal auf das Profilbild. Ein Kreuz daneben wäre ein
zweiter Ausgang für dasselbe. Wer von dort ein Ziel wählt, schließt das Menü **ohne Nachlauf**:
die Seite wechselt gleichzeitig, und eine ausblendende Fläche darüber ließe den Wechsel
durchscheinen.

**Zwei Dinge mussten dafür weichen.** Die Leiste lag im Quelltext in `#app`, und `#app` trägt
`z-index: 2` mit `position: relative` — ein eigener Stapelkontext. Ihr `z-index: 46` zählte damit
nur *innerhalb* von `#app`, und das Menü daneben (45) legte sich darüber. Als Geschwister des
Menüs gilt er wieder. Und sie muss **vor** dem großen Skript stehen: hinter `</body>` verschoben
war sie beim Verdrahten noch nicht da, und `addEventListener` lief auf `null`.

**Das Hüpfen hatte noch eine zweite Quelle:** den Gummiband-Effekt beim Überscrollen, der eine
festgesetzte Leiste mitzieht. `overscroll-behavior-y: none` auf `html, body` nimmt ihn weg.

**Bei Ladebildern ist sie weg.** Der Vorspann trägt absichtlich keinen eigenen Grund — er lässt
die Farbwolken der App durch —, und damit ließ er auch die Leiste durchscheinen. Ein Ladebild mit
einer Navigation darin ist kein Ladebild mehr. Sie weicht jetzt bei allem, was die Seite festhält
(`body.locked`): Vorspann, Gruß, Blätter, Kartenstapel.

**Zwei Sonderfälle gingen mit dem Umbau verloren und kamen erst am 26. September zurück.** Am
alten Kalender-Knopf hing: Steht man schon auf dem Kalender, ist ein zweiter Tipp keine
Navigation, sondern die Bitte um den laufenden Monat. Am alten Export-Knopf hing, dass der Export
sein Jahr bekommt, bevor er gezeichnet wird. Der neue Horcher an der Leiste rief nur `go()` —
beides lief fünf Tage lang ins Leere.

**Die Tests hätten es gemeldet, und ich habe es nicht gesehen.** Die Kalender-Reihe griff noch nach
den alten Knöpfen in `#fabbar`, bekam `null` und brach im Laufzeitteil ab — *bevor* sie ihre
Prüfungen melden konnte. Dasselbe in der Menü-Reihe, dort an zwei Stellen, die nach Elementen
fragten, die bewusst entfernt worden waren. 166 Prüfungen liefen fünf Tage lang gar nicht. Die
Reihen zeigten ein ✗, der Rückgabewert war 1 — aber die Summenzeile sagte *0 gescheitert*, und die
habe ich gelesen. Jetzt nennt sie abgebrochene Reihen ausdrücklich: *1 Reihe NICHT
DURCHGELAUFEN*. Gegengeprüft mit dem alten Stand.

**Unten steht entweder die Navigation oder eine Entscheidung, nie beides.** Sobald ein Zeitraum
markiert ist, stehen dort *Eintragen* und *Eintrag verwerfen*, beim Unterschreiben *Signieren* —
dann weicht die Leiste, als Kreuzblende, nicht als Sprung. Solange etwas zu entscheiden ist, ist
die Navigation ohnehin nicht gemeint. Die beiden alten Knöpfe *Kalender* und *Export*, die dort
bisher standen, sind damit weggefallen.

**Meine Firma hat kein Zurück mehr** — es ist ein Ziel wie der Kalender, und Ziele haben kein
Zurück. Und die **Menüzeile dazu ist weggefallen**: Sie stand mit Firmenzeichen und der Zahl der
wartenden Bubble Teas unter *Konto* und wäre neben dem Punkt in der Leiste ein zweiter Eingang für
dasselbe. **Die Zahl steht jetzt am Punkt**, der dorthin führt. Die Gruppe *Konto* blieb damit leer
und blendet sich selbst aus.

### Die Karte berichtet, die Kacheln führen

Seit 21. September 2026 steht in der Karte nur noch, was sie **zeigt**: Bild, Name, Firma, Stufe,
Becher, Leiste. Was irgendwohin **führt**, steht darunter.

**Das Bild ist 88 px statt 64** und trägt **oben rechts** einen violetten Stift mit 24 px. Unten
saß er genau dort, wo die Reihe mit den drei Ständen beginnt, und schob sich vor das erste Feld;
oben hat er Luft, und klein genug ist er auch — dass ein Bild mit einem Stift daran antippbar ist,
versteht man bei 24 px so gut wie bei 28. Zwischen Bild und Namen stehen jetzt 16 statt 12 px. Der
Name wurde dadurch eine Spur zu groß (122 px Platz, 128 gebraucht) und ist auf 18 px gesetzt. Es ist der Grund,
warum man die Karte anschaut, und das Einzige, was man daran ändern kann — beides spricht dafür,
es groß zu zeigen und zu sagen, dass es antippbar ist.

**Drei Stände stehen in einer Reihe** über die ganze Kartenbreite: Bubble Teas, Tage in Folge,
Level. Gleiche Form, gleiche Größe, jeweils Bild, Zahl und Beschriftung — vorher war die Stufe eine
Pille in der Ecke und der Becher eine Zeile darunter, zwei Sprachen für dieselbe Art Auskunft.
Neben dem Profilbild blieben je 39 px übrig und die Beschriftungen liefen über; über die volle
Breite sind es nachgemessen **103 px** je Feld.

- **Bubble Teas** zählt alles, was zwischen einem selbst und den anderen gelaufen ist. Das Bild ist
  der echte Becher der Sorte, die man am weitesten freigeschaltet hat — der höchste Stand zählt,
  nicht der Schnitt. Ohne einen einzigen Becher fehlt das Feld.
- **Tage in Folge** zählt, an wie vielen Tagen hintereinander die App offen war. Einmal am Tag,
  beim Betreten: war gestern der letzte, geht es eins hinauf; liegt mehr dazwischen, fängt die
  Reihe neu an. Wer mehrmals am Tag kommt, bekommt nichts extra — es sind Tage, keine Besuche.
- **Profil Level** ist die Stufe, die vorher als Pille in der Ecke stand — zweizeilig
  beschriftet wie die beiden anderen, damit die Reihe eine Reihe bleibt.

**Jedes Feld ist ein Knopf**, weil jedes auf einen Tipp antwortet: der Becher wackelt und funkelt
wie in der Firmenansicht (dieselben Keyframes), die Krone wirft ihre Funken weiter hinaus, und die
Flamme lodert ohnehin von selbst — zwei Bewegungen unterschiedlicher Länge überlagern sich, damit
sie nie im Gleichtakt mit sich selbst zappelt. Das ist Spielerei und soll es sein; die Zahlen
ändern sich dadurch nicht.

**Über der ganzen Karte lag eine unsichtbare Fläche**, die jeden Druck abfing und den Stapel
aufmachte. Sie stand jedem Knopf im Weg, den die Karte sonst tragen soll. Jetzt führt **genau ein
Knopf** dorthin — oben rechts, wo vorher die Stufenpille saß. Der Kopf gibt dafür auch nicht mehr
nach: etwas, das nachgibt und dann nichts tut, ist ein Versprechen ohne Folge.

**Die Zeichen** sind seit 26. Dezember 2026 gefüllt und zweitönig (`.mz`), und ihre Farbe hat die
Bedeutung, die sie im Kalender auch hat: Urlaub gelb, Zeitausgleich blau, alles von MOJI violett. Vorher
waren es lauter dünne violette Striche. Was einen Zustand hat, zeigt ihn im Zeichen: Die Uhr bei den
Dienstzeiten geht richtig (`malMenuStand()`), der Umschlag ist bei neuer Post offen (`.hat`), die Wolke
trägt Farbe und Zeichen des Sicherungsstands (`data-stand` aus `setSync()`), Glocke und Schlüssel ihre
Ampelfarben. Beim Öffnen des Menüs macht jedes einmal seine Bewegung, danach ist Ruhe.

**Vier eckige Kacheln** stehen zwischen Karte und den Menügruppen: Postfach mit Zahl,
Sicherungsstand als Wolke, Persönliche Daten, Hell/Dunkel. Vier und nicht
fünf, damit die Reihe in der Breite aufgeht — nachgemessen 81 px je Feld auf einem 375er Schirm.
Jede trägt ihre Beschriftung: ein Symbol allein muss man raten. `minmax(0,1fr)`, weil ein
Gitterfeld sonst mindestens so breit wird wie sein Inhalt und die Reihe über den Rand liefe.

Zwei Dinge sind dafür weggefallen. **Postfach und Sicherungsstand** standen als kleine Felder *in*
der Karte, zwischen Name und Stufe — zwei Bedienelemente in einem Ausweis, der sonst nur
berichtet. Und die Menüzeile **Erscheinungsbild** mit ihrem Schalter: die Kachel macht dasselbe,
zwei Einstiege wären einer zu viel.

**Die Leiste lag über den Flächen im Menü.** Sie liegt über allem, was eine Seite ist — also auch
über der Bildauswahl, den Ständen und den persönlichen Daten. Was dort unten stand, war nicht mehr
zu treffen: in der Bildauswahl die letzte Reihe, bei den Daten der **Speichern-Knopf**
(nachgemessen bei 725, die Leiste ab 733 — man sah ihn zur Hälfte). Alle diese Flächen tragen jetzt
96 px Polster unten statt 24.

**Und das Formular beginnt oben.** Die anderen Flächen im Menü zeigen Stände und füllen von unten;
dieses Blatt will ausgefüllt werden, und wenn die Tastatur aufgeht, soll das erste Feld dort
bleiben, wo es war.

**Persönliche Daten** ist neu. Name und Geburtsdatum ließen sich nach dem Anlegen nirgends mehr
ändern, und die Mail stand nur klein in der Karte. Jetzt liegen sie auf derselben Fläche, die im
Menü auch die Bilder und die Stände tragen. Die Mail wird gezeigt, nicht geändert: sie ist die
Anmeldung, und ein Wechsel läuft über eine neue Anmeldung.

Eine Falle steckte in der Gruppierung: sie sammelt Menüpunkte über `[data-act]` ein — und griff
damit auch nach den Kacheln, die dieselben Namen tragen. Der Selektor heißt jetzt `.mi[data-act]`.

**Nach dem Umschalten steht man wieder im Menü.** Der Fassungswechsel lädt die Seite neu (die
Statusleiste des Systems übernimmt `theme-color` nur beim Laden), und danach landete man im
Kalender — obwohl man im Menü umgeschaltet hatte und sich zurückklicken musste. Ein zweiter
Vermerk in `sessionStorage` merkt sich, dass das Menü offen stand; beim Start geht es wieder auf,
ohne Einlaufbewegung. Es war ja schon da, und der Schnitt ist der Wechsel, nicht das Menü.

**Und eine Null stand da, wo nichts stehen sollte.** Die Becher-Plakette setzt `hidden`, wenn noch
kein Becher gelaufen ist — aber `display:inline-flex` schlägt das eingebaute
`[hidden]{display:none}`. Sie braucht ihre eigene Regel.

### Der Becher wird ein Wechselspiel

Bisher galt nur: einer pro Tag und Person. Wer wollte, konnte damit jeden Tag in dieselbe Richtung
schicken, ohne je eine Antwort zu bekommen — aus dem Zuruf wurde eine Einbahn. **Nach dem eigenen
Becher ist die andere Seite dran.** Erst wenn sie geschickt hat, geht wieder einer hinaus; die
Tagesregel bleibt daneben bestehen.

Erkennbar ist das an den beiden Datumsspalten, die es schon gab: steht mein Datum und das der
anderen Seite fehlt oder ist älter, dann warte ich. Gleicher Tag heißt, wir haben beide
geschickt — dann greift die Tagesregel.

**Der graue Knopf nennt seinen Grund.** *Am Zug* statt *Heute*, und in der Zeile steht
*Luis ist am Zug — dann geht wieder einer* anstelle des Fortschritts. Ein graues Feld ohne Grund
liest sich wie ein Fehler.

Die Regel steht auch **in der Datenbank** (`20260921060000_tee_wechselspiel.sql`) — im Fenster
allein wäre sie nur eine Bitte. `tee_senden()` gibt dafür ein Feld `wartet` zurück, damit die App
den Grund nennen kann; weil sich der Rückgabetyp ändert, musste die alte Fassung erst weg.

**Beim Aufschlagen fuhr der Stapel bis zum 26. Dezember 2026 durch**, von der ersten Karte bis zur
eigenen. Seither dreht sich stattdessen der Ausweis auf, siehe *Die Karte dreht sich auf*. Was die Fahrt
gelehrt hat, gilt beim Wischen weiter:

**Die Fahrt ruckelte, und die Ursache lag nicht dort, wo man sie vermutet.** Drei Dinge zusammen:

- **`scroll-snap-type` kämpfte gegen die Bewegung.** Bei jedem gesetzten `scrollLeft` zieht der
  Browser zur nächsten Rastung. Während der Fahrt ist das Einrasten deshalb aus (`.fliegt`).
- **Zwölf Karten mit eigener Perspektive und `preserve-3d`** müssen bei jedem Winkel neu gerastert
  werden — das ist die eigentliche Last. Während der Fahrt steht die Drehung still, ebenso der
  wandernde Glanz, den in dem Moment ohnehin niemand ansieht. Übrig bleiben Größe und Deckkraft,
  und die kosten nichts.
- **`kartenTiefe()` las und schrieb abwechselnd Layout**, zwölfmal je Bild: `offsetLeft` abfragen
  zwingt den Browser zu rechnen, und dazwischen wurden Stile gesetzt. Die Maße ändern sich beim
  Scrollen nicht — sie werden jetzt einmal gemessen und gemerkt. Nachgemessen 0,047 ms → 0,018 ms
  je Aufruf. Titel, Zähler und Punktreihe ziehen nur noch beim Kartenwechsel nach.

**Auch die Kurve hat zwei Anläufe gebraucht.** `1-(1-t)³` kroch am Ende: in den letzten 400 ms
bewegten sich noch 60 von 2650 px, und das liest sich als Stocken, nicht als Ankommen. Eine
S-Kurve legte dafür einen trägen Start hin — 45 px in den ersten 200 ms, während man schon auf die
Karten schaut. Jetzt läuft sie quadratisch aus (`t·(2−t)`): nachgemessen von Stufe 1 auf 10 nach
0,1 s bei 217 px, nach 0,3 s bei 1224, nach 0,95 s am Ziel.

Drei Fälle fahren nicht: wer Bewegung abgestellt hat, wer aus einem Brief kommt (dort gilt die
Karte, von der der Brief handelt), und **eine Seite im Hintergrund** — dort feuert
`requestAnimationFrame` nicht, und der Stapel bliebe auf der ersten Karte stehen.

### Der Brief zum Aufstieg

Eine Stufe zu erreichen war bis jetzt ein Moment: die Feier ging auf, man tippte sie weg, und
danach war sie weg. Seit 21. September 2026 **bleibt sie liegen** — als Nachricht im Postfach, mit
der Karte darin.

Die Karte im Brief ist keine Abbildung, sondern dieselbe `ktKarte()` wie im Stapel — aber sie
steht dort **als Banner**: klein an der Seite, daneben die Stufe, auf einer getönten Fläche in der
Stufenfarbe. Nachgemessen 299 × 211 px, die Karte darin 102 × 185.

Zuerst stand sie groß und mittig im Brief und ließ sich andrücken. Das war beim Lesen im Weg: die
Karte war fast so hoch wie die Ansicht, und beim Rollen kam man ständig an sie und landete im
Stapel. Jetzt ist sie ein Bild im Text — `pointer-events:none`, `aria-hidden`, und die Knopfrolle,
die `ktKarte()` jeder Karte mitgibt, wird im Brief wieder entfernt: ein fokussierbarer Knopf in
einem versteckten Bereich wäre ein Widerspruch.

**Verkleinert wird mit `zoom`, nicht mit `transform: scale`.** `zoom` nimmt die Höhe mit; bei
`scale` bliebe der Platz der großen Karte stehen und darunter ein Loch.

**Im Brief steht auch, was dabei herausgekommen ist**: wie viel Zeit MOJI erspart hat, und wofür
die reichen würde — *Dafür könntest du ein halbes Buch lesen.* Die Leiter dieser Vergleiche
(`VERGLEICHE`, zwanzig Stufen von einer Kugel Eis bis zu zwei Wochen Urlaub) stand seit Langem in
der Datei und **wurde von niemandem aufgerufen**. Jetzt steht sie im Brief und unter der Karte bei
der Aufstiegsfeier.

Der Rahmen dafür ist *„Dafür könntest du …"*, nicht *„Das reicht, um …"*: die Einträge sind bloße
Infinitive, und bei *um* gehört ein *zu* vor das Verb — das steht am Ende der Phrase, nicht am
Anfang. *„Das reicht, um ein halbes Buch lesen."* war falsches Deutsch.

**Ein Brief je Ereignis**, für die höchste erreichte Stufe. Bei drei Stufen auf einmal wären drei
Briefe drei Mal dieselbe Nachricht — die Karten liegen ohnehin alle im Stapel. Wer schon weiter
oben steht, hat seine Aufstiege erlebt, als es die Briefe noch nicht gab: **einer kommt nach**,
nicht neun.

**Die Feier selbst trägt jetzt die Stufenfarbe.** Die BOOST-Plakette lag im violetten
Markenverlauf — bei einem Aufstieg auf *Zeitmeister* stand also Violett über einer violetten
Karte. Und die Titelzeile des Stapels sagte dasselbe wie die Überschrift darüber noch einmal; sie
schob die Karte um 84 px nach unten und ist während der Feier ausgeblendet.

### Das Bild zum Weitergeben

`karteBild()` zeichnet die Sammelkarte auf eine Leinwand in **1080 × 1350** und reicht sie an das
Teilen-Blatt weiter.

**Auf eine Leinwand gehören echte Farben.** Bis 20. September 2026 stand dort durchgehend
`var(--f-2)` und `rgba(var(--s-hoch),.5)` — CSS-Variablen, die eine Leinwand nicht versteht.
`addColorStop` wirft damit einen Fehler, und `fillStyle` nimmt den Wert *stillschweigend nicht
an* und malt in der vorigen Farbe weiter. Das Bild entstand also **nie**; das Teilen fiel jedes
Mal stumm auf den Textweg zurück, ohne dass etwas darauf hindeutete. Jetzt werden die Werte
einmal am Anfang aus dem lebenden Element nachgeschlagen.

**Das Fenster ist quadratisch — daran hängt die ganze Rechnung.** 720 breit minus zweimal 36 Rand
ergibt 648, und das ist dann auch die Höhe. Dazu Band (120), Name (130), Fach (166), Fußband (96)
und etwas Luft: 1180. Beim ersten Versuch war die Karte 888 breit; das Fenster wurde damit 816
hoch und alles darunter lief aus der Karte.

**Die Wortmarke wird auf einer eigenen kleinen Leinwand eingefärbt.** Sie ist dunkel gezeichnet,
das Fußband ist schwarz. `source-atop` direkt auf der großen Leinwand trifft alles, was schon
darauf steht, und hinterlässt ein weißes Rechteck.

### Die Profilbilder

**116 Motive**, seit 15. September 2026. Vorher waren es zwölf. 104 kommen aus sechs Bögen mit
je 16 oder 25 Aufklebern (19 der 123 sind aussortiert, meist weil dasselbe Tier auf zwei Bögen
fast gleich vorkam), eines — der Wackelpudding — kam einzeln nach.

**Geschnitten an den echten Fugen**, nicht am gleichmäßigen Raster: die Bögen sind leicht
ungleichmäßig (die unterste Reihe bis zu 30 px höher), und beim gleichmäßigen Teilen bekam jede
Kachel einen Streifen der Nachbarin mit. Ein Bogen hat gar keine weißen Fugen — dort fallen die
Schnitte über die ruhigsten Bildzeilen.

**288 × 384 statt 192 × 256** und **WebP statt PNG**: 9 KB je Bild statt 88, alle 117 zusammen
1,2 MB. Mehr Auflösung steckt in den Vorlagen nicht, sie messen selbst nur 220 bis 300 Punkte.

**Das Format trägt die Rutsch-Animation.** Kommt eine Nachricht, schiebt sich das Tier im Rahmen
um 14 % nach unten (`#avwrap.meldung .avatar img`). Damit dabei keine weiße Lücke entsteht,
braucht es zweierlei: über dem Tier muss im Bild selbst sein eigener Pastellton stehen, und
derselbe Ton muss als `AV_GRUND` im Rahmen liegen. Beides kommt aus **der Oberkante der
Vorlage** — dort, wo die Verlängerung ansetzt. Nachgemessen über alle: die größte Abweichung
zwischen Bildoberkante und `AV_GRUND` beträgt **4 von 765** Farbstufen.

Wo das Quadrat im Hochformat sitzt, ist ausgerechnet, nicht geschätzt. Der Rahmen ist quadratisch,
das Bild 3∶4, `object-fit:cover` mit `object-position:center 86%` — das Ruhefenster liegt damit
bei 28,7 % bis 128,7 % der Bildbreite. Genau dort beginnt das Quadrat: **Zeile 83 von 384**.

**Das dritte Motiv ist ersetzt, nicht entfernt.** Die Nummer steht in jedem Profil; würde sie
wegfallen, rutschten alle Nummern darüber um eins und wechselten bei den Leuten das Bild. Die
Nummer bleibt also und trägt jetzt ein neues Motiv.

**Und `normalize()` darf die Obergrenze nicht als Zahl kennen.** Dort stand `av <= 12`, seit es
zwölf Motive gab. Als daraus 117 wurden, warf `normalize()` beim Laden **jede Wahl über 12
wieder weg** — man suchte sich eines der neuen aus, lud neu, und hatte wieder das zugeteilte
drin, ohne dass irgendetwas auf den Grund hindeutete. Jetzt steht dort `AVATARE`, und drei
Prüfungen halten fest, dass eine hohe Wahl das Laden übersteht.

**Wer sich keines aussucht, bekommt eines zugeteilt — und behält es.** Die Zahl kommt aus
Vorname und Geburtsdatum (`avZufall()`), wird aber seit 20. September 2026 **einmal im Profil
hinterlegt** statt bei jedem Zeichnen neu gerechnet. Der Grund steht in der Firmenansicht: dort
trug bei acht Leuten die öffentliche Zeile ein anderes Motiv als ihre eigene App. Nachgesehen in
den Daten — bei genau diesen acht stand in `records` überhaupt keine Nummer. Die Datenbank kann
sie nicht nachrechnen, ihr Auslöser schrieb also den Vorgabewert **1** und überschrieb damit bei
jedem Sichern auch das, was die App selbst schon eingetragen hatte.

Zwei Hälften, eine Ursache: `normalize()` hinterlegt die zugeteilte Zahl jetzt, und
`mitglied_nachziehen()` überschreibt das Bild nur noch, wenn in `records` wirklich eine steht —
`coalesce(av, mitglieder.avatar)` statt `coalesce(av, 1)`. **Eine fehlende Angabe ist keine
Angabe und darf keine werden.** Wird beim Laden eine Nummer zugeteilt, geht sie sofort hoch;
sonst stünde sie nur auf einem Gerät.

Und der **Teiler ist fest** (`AV_ZUFALL_BIS = 116`), nicht `AVATARE`: sonst wechselt jedem ohne
eigene Wahl das Bild, sobald Motive dazukommen — am 15. September dreimal an einem Nachmittag.

**Nachzügler bekommen die nächste freie Nummer, keine mittendrin.** In jedem Profil steht nur
die Zahl — eine Nummer einzuschieben würde allen darüber das Bild wechseln. Wo ein Motiv im
Gitter *steht*, ist deshalb von seiner Nummer getrennt: `AV_NACHZUG` ordnet einzelnen Nummern
einen Platz zu (`{ 116: 57 }` — der Wackelpudding trägt die 116 und steht an 57. Stelle), und
`avReihenfolge()` baut daraus die Reihe, die `malAvGitter()` durchläuft. Ohne Eintrag ist die
Nummer der Platz.

**Zwei Dinge am Auswahlgitter mussten nachgezogen werden**, weil aus 3 Reihen 30 wurden:

- `grid-auto-rows:min-content` statt `auto`. Der Kasten hat eine feste Höhe, und mit `auto`
  quetschte das Gitter alle 30 Reihen hinein — nachgemessen 14,7 px statt 79,25, die Kacheln
  lagen übereinander. Bei zwölf Motiven passte alles hinein und es fiel nie auf.
- `align-content:start` statt `center` und `loading="lazy"` an den Bildern. Zentrierter Überlauf
  lässt sich nach oben nicht mehr scrollen, und 117 Bilder auf einmal zu laden wäre ein Schwall.
  Gestaffelt einlaufen tun nur die ersten zwölf; der Rest liegt ohnehin unter dem Rand.

### Zeitausgleich & Urlaubstage im Profilmenü

Neu gestaltet am 26. Dezember 2026. Der **Urlaub** steht oben, weil danach am öftesten gefragt wird:
die offenen Tage groß, darunter dasselbe in Stunden, ein Balken, daneben MOJI mit Sonnenbrille (Pose
`sonne`). Darunter vier Zeilen, die zeigen, woher die Zahl kommt (`urlaubAblauf()`): dieses Jahr
genommen, heuer noch geplant, nächstes Jahr geplant, und was am 1. Jänner dazukommt. Zeilen ohne Wert
fehlen.

Der **Zeitausgleich** hat eine eigene Karte mit einem Strahl, dessen Null in der Mitte liegt: nach
rechts grün, nach links rot, darunter *Du hast Zeit gut* oder *Du bist im Minus*. Er zählt alle
`zeit`-Einträge zusammen (jahresübergreifend) plus `konten.zaStart`.

Gestellt wird **am Rad**, mit denselben Walzen wie im Zeit-Assistenten: Zeitausgleich in
**Viertelstunden**, Urlaub in **halben Tagen** oder Viertelstunden. Beim Aufsperren klappen die Zeilen
zu und die Räder auf.

Und das Rad stellt den **Stand** ein, nicht den unsichtbaren Grundwert: was daraus für
`konten.zaStart` bzw. `konten.topf` folgt, rechnet die App zurück — der Teil aus den Einträgen
(`zaRoh`, `genommen`) ändert sich dabei ja nicht. Das Rad wird erst beim **Aufsperren** gebaut
und beim Zusperren wieder abgeräumt: 801 Zeilen Zeitausgleich und 561 Zeilen Urlaub legt man
niemandem hin, der nur nachsieht (gemessen: 118 ms für beide). Gedreht gilt genau die Zahl im Rad: Bei
25,6 offenen Tagen beginnt es bei 25,5, und wer auf 26,5 dreht, hat 26,5. Zurück auf den Anfang stellt
den alten Stand exakt wieder her.

Rechts im Kopf sitzt dieselbe Pille **Bearbeiten** wie auf der Dienstzeiten-Seite, mit demselben Wink,
wenn man ins Gesperrte tippt. Der alte gestrichelte Riegel
(`.kschloss`) ist entfallen.

**Urlaub in Stunden oder Tagen** (seit 2. November 2026, Wunsch aus dem Team: wer nicht weiß,
wie viele Stunden ein Tag hat, kann mit *210 h offen* nichts anfangen). Unter der
Übersicht sitzt ein Umschalter **Tage | Stunden**. Er ändert **nur die Anzeige**, nicht die
Rechnung: das Konto läuft weiter in Urlaubswochen und zieht nach `konten.modus` ab (Vorgabe
Stunden). Gemerkt wird die Wahl im Profil als `konten.anzeige` (`'stunden'` oder `'tage'`; fehlt
sie, gilt die Einheit des Kontos — `urlaubInTagen()`). Sie gilt überall, wo der Urlaubsstand
steht: Übersicht, Zeilen, Rad (dann in halben Tagen), Urlaubsanspruch, Tagesblatt und Zeitraum. Weil sie
nichts verstellt, liegt der Umschalter nicht hinter dem Schloss. Die Tage sind die Urlaubswochen
mal Diensttage pro Woche — bei 2 Wochen Rhythmus mit 6 und 5 Diensttagen also 5,5 je Woche,
5 Wochen sind dann 27,5 Tage. Der Zeitausgleich bleibt in Stunden.

### Urlaubsanspruch

Eigener Punkt im Profilmenü, mit demselben Schloss. **Kein Rad**: das ist eine Zahl im Jahr,
keine Uhrzeit, und sie ändert sich vielleicht einmal im Arbeitsleben. Seit 26. Dezember 2026 steht sie
oben in der Übersicht, mit einem Satz, was das bei deinem Dienstplan heißt, und MOJI mit dem Kalender.
Darunter **ein Feld je Urlaubswoche** (`#ua-wochen`, halbe Wochen halb gefüllt) und zwei Zeilen: *Noch
offen* und *Kommt wieder dazu*. Aufgesperrt kommen Einheit, Minus und Plus dazu; zwischen den Knöpfen
steht, wie viel ein Druck ändert. Unter 5 Wochen erscheint der Hinweis auf das Gesetz.

Der Jahresanspruch lässt sich in **Tagen oder Stunden** eintragen; Stunden werden über die
durchschnittlichen Stunden eines Diensttages aus dem Dienstplan in Tage umgerechnet
(`tagStunden()`).

Jeden **1. Jänner** wird der Anspruch dem Topf gutgeschrieben (`urlaubGutschreiben()`,
läuft beim Start und bei jedem `save()`, trägt verpasste Jahre nach und schreibt nie doppelt
gut). Reste verfallen also nicht, der Topf wächst weiter. Gespeichert:
`konten = { anspruch, anspruchEinheit, topf, gutJahr, startJahr, zaStart }`.

Gespeichert werden nur die beiden **Grundwerte** in `konten`. Der gerechnete Stand steht in
`stand = { za, zaRoh, urlaub, genommen, anspruch, jahr, ts }` und wird bei **jedem** `save()`
nachgezogen — er liegt damit auch in der Cloud-Zeile und ändert sich automatisch, sobald im
Kalender Urlaub oder Zeitausgleich eingetragen wird. Rechenzeit rund 2 ms.

### Meine Firma und das Team

Neu gebaut am 25. Dezember 2026. Oben die Firma, darunter die Leute, **eine Zeile je Person**.
Vorher war jede Person eine hohe Karte mit Balken, Pille, Herz und Knopf; bei 23 Leuten scrollte
man vier Schirme weit. Ihr Titel steht oben in der Kopfleiste, siehe *Der Seitentitel in der Kopfleiste*.

**Das Team liegt schon da, wenn man die Seite öffnet.** Bis zum 25. Dezember warf `firmaAuf()` das
Team jedes Mal weg und fragte dann dreimal **nacheinander** beim Server an: eigene Zeile schreiben,
`mitglieder` lesen, `tee` lesen. Erst danach kamen die Bilder. Jetzt:

- `teamVorladen()` läuft beim Betreten der App, noch hinter dem Vorspann, und fragt beide Tabellen
  **zugleich**. Danach kommen im Leerlauf die Profilbilder und Becher (`teamBilder()`), außer im
  Datensparmodus.
- `firmaAuf()` zeigt, was da ist, und `teamAuffrischen()` holt leise nach, wenn der Stand älter als
  20 Sekunden ist. Nie laufen zwei Abfragen zugleich (`teamHolen()`), und keine länger als zwölf
  Sekunden.
- Neues zieht in die **stehenden** Zeilen ein (`tmNachziehen()`), nichts flackert. Wer die Seite
  schon berührt hat, dem springt keine Zeile weg; neu sortiert wird beim nächsten Öffnen.
- Eine Antwort, die vor dem eigenen Senden losging, kommt manchmal erst danach an. `TEE_NR` zählt
  die Sendungen, eine solche Antwort darf den neuen Stand nicht überschreiben.
- Ist ausnahmsweise noch nichts da, stehen **graue Formen** in der Höhe der echten Zeilen, und ein
  Glanz wandert darüber. Ohne Netz bleibt die letzte Liste stehen, eine leise Zeile sagt es; ohne
  Liste gibt es *Nochmal versuchen*.

**Am Gerät liegt davon nichts.** Das Team steht nur im Arbeitsspeicher, `teamVergessen()` leert ihn
beim Abmelden. Geprüft in `tests/test-team.js` gegen eine nachgebaute Datenbank.

**Die Daten liegen in zwei eigenen Tabellen, nicht in `records`.** Dort stehen Dienstzeiten,
Urlaub und Krankenstände, und die gehen Kolleginnen nichts an. `mitglieder` trägt nur, was man
voneinander sehen darf: Vorname, Anfangsbuchstabe, Bild, Filiale, MOJI-Stufe, zuletzt online.
Lesen darf, wer in derselben Firma ist (→ `supabase/migrations/`).

> **Eine Leseregel darf sich nicht selbst abfragen.** Die erste Fassung lautete
> `using (firma = (select firma from mitglieder where user_id = auth.uid()))` — die Unterabfrage
> liest wieder aus `mitglieder` und wird dabei von genau dieser Regel geprüft. Postgres dreht
> sich im Kreis, und es kam gar nichts zurück, nicht einmal die eigene Zeile. Jetzt holt eine
> Funktion mit `security definer` die eigene Firma an der Regel vorbei, und die eigene Zeile
> darf man ohnehin immer sehen. Aufgefallen ist es erst am echten Konto — und viel zu spät,
> weil die App den Fehler als *„Noch niemand sonst da"* ausgegeben hat. Ein Fehler darf nie
> wie ein leeres Ergebnis aussehen; die Ansicht sagt jetzt, was schiefging.

> **Klassennamen sind ein gemeinsamer Raum.** Die Teamkarte hieß zuerst `.mk` — und `.mk` gehört
> seit jeher der Mitarbeiterkarte im Menü, die `color:var(--f-2)` setzt, also fast Weiß. Weil
> ihre Regeln später im Blatt stehen, gewannen sie: die Namen standen **unsichtbar** auf der
> Karte, während die graue Zeile darunter zu lesen war. Dasselbe traf `.mk-t`, `.mk-lvl` und
> `.mk-bild`. Jetzt heißt alles `tm-`. Eine Prüfung achtet darauf, dass es dabei bleibt — und
> eine zweite sieht die berechnete Textfarbe nach, statt nur die Regel zu suchen.

**Die Firmenkarte** ist im Marineblau der Wortmarke gehalten (`#040B22`), so sitzt der Schriftzug
ohne Kasten darauf. Er ist aus der Vorlage **herausgeschnitten** (`firma-miller-wort.webp`): die
512er-Datei trägt ihn mittig in viel Fläche. Darunter Name, Zahl der Leute, wie viele in der letzten
Stunde da waren, und die Bilder derer, die zuletzt da waren. MOJI schaut über die Kante. Ein Tipp
klappt die vier Angaben auf: Arbeitsort, Dienstplan, dabei seit, Feiertage.

**Die Getränkekarte** (`#gsheet`) liegt hinter der Pille oben rechts, die alle Bubble Teas
zusammenzählt. Dort stehen die zehn Sorten und ab wie vielen Punkten sie kommen; was noch fehlt,
ist blass. Vorher steckte sie in den Angaben zur Firma. Silbentrennung ist dort aus: Safari trennte
die englischen Namen auf Deutsch, *Paradi-se*.

**Wie die Liste voll wird.** Ein Auslöser an `records` zieht die öffentliche Zeile bei jedem
Sichern nach — Name, Anfangsbuchstabe, Bild, Stufe, zuletzt aktiv. Vorher legte nur die App
selbst eine Zeile an, und auch das erst, wenn jemand *Meine Firma* aufmachte: wer MOJI seit
Monaten benutzt und dort nie hineingesehen hat, fehlte im Team. Einmalig sind alle bestehenden
Profile nachgezogen worden (`20260915120000_team_nachzug.sql`), und die Migration prüft sich
selbst: kommen weniger Zeilen an, als es Profile mit Namen gibt, schlägt sie fehl.

> **Der Auslöser darf das Sichern nie verhindern.** Er hängt an jedem Schreibvorgang auf
> `records`; würde er werfen, könnte jemand seine Arbeitszeit nicht mehr speichern, weil eine
> Namensliste klemmt. Das wäre die falsche Reihenfolge — die Aufzeichnung ist der Zweck der App,
> das Team ist Beiwerk. Darum fängt die Funktion alles ab und meldet es als Warnung.

Wer keinen Vornamen hat, kommt nicht in die Liste: dann wurde der Funnel nie beendet, und eine
Namensliste ohne Namen hilft niemandem.

**Eine Zeile je Person:** Bild, *Anna M.*, zuletzt gesehen, **Senden**. Um das Bild liegt ein Ring in
der Farbe eures Getränks, er zählt bis zur nächsten Sorte; unten am Bild der Becher mit eurem Level.
**Ein Tipp auf den Namen** klappt das Übrige auf: Getränk, Balken, Filiale, MOJI-Stufe und das Herz.
Die eigene Zeile hat keinen Knopf, sich selbst schickt man nichts; ihr Ring trägt die Farbe der
eigenen MOJI-Stufe.

**Drei Gruppen:** *Wartet auf dich* (wer einem einen geschickt hat), *Lieblinge* (mit Herz markiert),
*Team* (man selbst zuerst, dann alphabetisch). Wer zurückgeschickt hat, bleibt bis zum nächsten
Öffnen stehen, sonst spränge die Zeile unter dem Finger weg. Die Markierung steht in `ME.besties`,
ist also die eigene: der andere erfährt davon nichts.

**Wer wartet, dessen Bild schwebt.** `.tm.offen .tm-bild` läuft dieselbe `mkWippe` wie das Bild auf
der Mitgliedschaftskarte, und nur dort ist der Knopf kräftig violett. In der übrigen Liste ist er
blass, sonst schrien 23 Knöpfe zugleich.

**Beim Senden fliegt der Becher** vom Knopf zum Bild, dort springen ein paar Perlen auf und der Ring
wächst (`teeFlug()`). Bei einer neuen Sorte sind es mehr, und MOJI hüpft. Geschickt wird nur mit dem
Knopf: ein Becher, der bei jeder Berührung einen Tee abschickt, wäre eine Falle.

**Der Becher lässt sich andrücken**, in der aufgeklappten Zeile und auf der Getränkekarte. Ein
`pointerdown` lässt ihn wackeln (`teeWackel`, Drehpunkt bei 88 % Höhe, damit er auf dem Boden kippt)
und drei Funken in der Farbe des Getränks aufblitzen (`teeFunke`). Beide Orte teilen sich dieselben
Regeln und denselben Horcher `becherTipp()`. Mit „Bewegung reduzieren" ruht das alles.

**Das geteilte Level.** Jeder Bubble Tea ist ein Punkt im gemeinsamen Topf, beide zahlen ein,
also höchstens zwei am Tag. Der erste bringt Stufe 1 (*Ube Pop*), danach je zehn eine weitere
bis Stufe 10 (*Ruby Royale*) bei 91. `teeLevel()` rechnet im Browser genau wie `tee_level()` in
der Datenbank — beide Fassungen sind gegen dieselbe Tabelle geprüft.

**Die Regel „einmal am Tag" hält der Server.** `tee_senden(an)` sperrt die Zeile, prüft dieselbe
Firma, schaut nach dem letzten Tag je Richtung (Wiener Zeit, sonst wechselte der Tag um zwei
Uhr früh) und zählt nur dann. Im Browser wäre das in zehn Sekunden ausgehebelt.

**Der Punkt am Profilbild** zählt alles zusammen, wie am Telefon: Nachrichten, Stufenaufstiege
und wartende Bubble Teas in einer Zahl. Welche Art dahintersteckt, sagt die **Farbe** — Rot für
Nachrichten, Violett für einen Tee, und kommt beides zusammen, wird der Kreis halb und halb
(`.zaehler.beides`). Zwei Punkte nebeneinander wären an einem 20-px-Kreis nicht mehr zu
unterscheiden. Im Menü steht die Zahl der wartenden Tees zusätzlich in der Zeile *Meine Firma* — an der Ecke
der Symbolkachel, wie der rote Punkt am Briefsymbol im Profilkopf. Frei in der Zeile war er ein
fremder Punkt zwischen Bild und Text. Die Kachel entsteht erst beim Aufbau des Menüs, der
Zähler wandert deshalb in `malZaehler()` hinein.

**Zuletzt online** ist eine Leiter, keine Uhrzeit — und sie wird nach hinten immer gröber:
*kürzlich gesehen* (bis 1 h), *vor 1 Stunde* bis *vor 4 Stunden*, dann *heute zuletzt online*,
*gestern*, *vor n Tagen* bis 89, ab 90 Tagen *es ist schon ewig her*. Niemand rechnet aus, wie
lange 14:32 her ist.

**Die Stunden gehen den Tagen vor.** Wer um ein Uhr früh nachsieht und jemanden um zehn Uhr
abends zuletzt gesehen hat, liest lieber *vor 3 Stunden* als *gestern*. Und der **grüne Punkt
hält mit dem Wort Schritt**: er steht, solange *kürzlich gesehen* dasteht — also bis zur ersten
Stunde, nicht mehr bis zur vierten.

Zwei Grenzen sind am 15. September 2026 gewandert: *kürzlich gesehen* galt vorher **vier
Stunden** lang, und das waren keine Momente mehr; und bei den Tagen war schon nach **40** Schluss
— ein Vierteljahr ist die ehrlichere Grenze für „schon ewig".

### Das Postfach

Ankündigungen, erreichbar über die Kachel im Profilmenü. Gelesen wird **pro Nachricht** in
`ME.gelesen` gemerkt und wandert mit dem Profil in die Cloud.

Seit 26. Dezember 2026 hat es **zwei Ebenen** im selben Blatt (`#pfcard`). Zuerst steht immer die
**Liste** da (`#pf-liste`, `malPostListe()`): oben *Neu*, darunter *Früher*, je Nachricht ein Zeichen in
der Farbe ihrer Art, der Titel und eine Zeile Vorschau. Die neueste ungelesene bekommt die große Karte
mit MOJI. Ein Tipp, und der **Brief** gleitet von rechts darüber (`#pf-brief`, `malBrief()`): eine Bühne
mit MOJI, der Titel groß, der Text ohne Kasten, am Ende ein Gruß von Hand. Vorher klappte der Text in
einem grauen Kasten in der Liste auf, und beim Öffnen stand man mitten in einer Textwand.

**Gelesen** ist eine Nachricht, sobald ihr Brief aufgeht (`pfLies()`), nicht schon beim Öffnen des
Postfachs. Die Liste zieht erst beim Zurück nach, sonst spränge sie hinter dem Brief um. Ungelesen
heißt violetter Punkt; einen Haken für Gelesenes gibt es nicht mehr. *Alle gelesen* steht neben *Neu*.

**Zurück** geht es mit der Pille oben links, mit einem Wisch nach rechts (`wireWischRaus('pf-brief')`)
oder mit Escape, jeweils zuerst zur Liste, dann hinaus (`pfZurueck()`). Damit Wisch und Blatt sich nicht
in die Quere kommen, lässt `wireSheetDrag()` los, sobald ein Finger mehr zur Seite als nach unten geht.
Die Ebene, die gerade nicht vorne liegt, ist `inert`.

**Verschickt wird durch Veröffentlichen.** Die Ankündigungen stehen in `NACHRICHTEN` im
Quelltext und sortieren sich nach Datum, neueste oben; wer die App das nächste Mal öffnet, hat
sie. Einen Versand an einzelne Konten gibt es daneben (`ME.post`), für Persönliches. `art` bestimmt
Zeichen (`POST_ZEICHEN`), Farbe und Pose (`POST_ART`).

**Eine Nachricht kann mehr als Text.** `postText()` macht aus Absätzen `<p>`, aus Zeilen mit `•`
eine Liste und aus `*Wort*` Fettes. Dazu drei Marken, jede ein Absatz für sich: `[[teekunde]]` wird zum
Becher-Gitter (`teeGitterHtml()`, die Becher lassen sich andrücken), `[[karte:7]]` zur Sammelkarte der
siebten Stufe, `[[neuheiten]]` zu den Karten der Beta-Post.

**Die Post zur Beta** (`beta-2026-12`): MOJI ist seit 26. Dezember 2026 nicht mehr *Early Release*, sondern
**Beta**. MOJI hält eine Tafel, die von *Early Release* auf *Beta* umklappt, dann fliegt Konfetti. Darunter
acht Bereiche aus `NEUHEITEN`, jeder mit einem kleinen bewegten Bild (`NEU_BILD`) und einer Liste; wie viele
Punkte es sind, zählt der Text selbst (`NEU_ZAHL`). Die Bilder laufen, wenn man bei ihnen ankommt
(`neuLauf()`, `IntersectionObserver`), und auf einen Tipp noch einmal. Bei reduzierter Bewegung steht alles
fertig da. Im Menü steht *Beta* seither neben der Version.

### Zeitausgleich

Am Kalendertag antippen → **Zeitausgleich**. Sobald eine Art gewählt ist, treten die anderen
drei weg (Höhe animiert); ein Tipp auf die gewählte Art holt sie zurück — der kleine Pfeil im
Knopf zeigt das an. Dasselbe gilt für Urlaub, Krankenstand und Eigener Text.

- **Einlösen** (rot, Minus) oder **Sammeln** (grün, Plus) — zwei Knöpfe, Sammeln ist vorgewählt
- Die Menge nur über **−** und **+** in **0,25-h-Schritten**, Start bei **1,00 h**,
  Kleinstwert 0,25 h. Die Zahl selbst ist kein Eingabefeld, es gibt also keine Tastatur.
- **Halber Tag / Ganzer Tag** übernehmen die Stunden aus dem Dienstplan dieses Tages;
  ein zweiter Tipp auf den gewählten Knopf stellt wieder 1,00 h ein. An dienstfreien Tagen
  sind beide Knöpfe aus, und Einlösen wird abgelehnt.
- **Sammeln** legt die Stunden auf die Arbeitszeit dieses Tages, **Einlösen** nimmt sie weg,
  höchstens bis auf null
- Gespeichert wird `{ t:'zeit', za: <Zahl mit Vorzeichen> }`. Ein durchlaufendes Gesamtkonto
  führt MOJI nicht — jeder Monat steht für sich.

---

## 4 · PDF-Export

Ein Monat = eine A4-Seite: Name, Geburtsdatum, Dienstgeber, Zeitraum, alle Tage mit Vormittag,
Nachmittag, Pause, Arbeitsstunden und Vermerk, die getrennten Summen, dazu die Unterschrift.

### Die Exportseite *(25. Dezember 2026)*

Oben, **was gleich hinausgeht**, darunter die Monate, darunter ein breiter Knopf. Mehr nicht.

| | |
|---|---|
| **Kopf** | *Export*, in der Kopfleiste (siehe *Der Seitentitel in der Kopfleiste*), rechts die Pille mit dem Siegel und der Zahl der abgegebenen Monate. Sie öffnet den Verlauf und fehlt, solange nichts abgegeben ist |
| **Vorschau** (`#ex-vor`) | Monat, Gesamtstunden, ein Balken mit den Anteilen und was davon frei war. Rechts das Blatt in klein, MOJI schaut über die Kante |
| **Monate** (`#ex-months`) | Vier je Reihe. Gewählt ist violett, abgegeben trägt das Siegel in der Ecke |

**Das kleine Blatt lügt nicht.** `exMini()` und das PDF nehmen dieselben Blöcke (`blattBloecke()`),
dieselben Zeilen (`monthRows()`) und dieselben Summen (`monthSums()`). Es liegen höchstens drei
Blätter da, das zuletzt angetippte vorn.

**Bewegung mit Sinn:** Das Blatt fliegt von der angetippten Kachel in den Stapel und beim
Abwählen zurück. Beim Unterschreiben wächst aus ihm das große Blatt auf, danach springt das neue Siegel einmal
auf (`EXV.neu`). Mit *Bewegung reduzieren* steht alles sofort da.

**Die Karte wächst beim Antippen nicht**, sonst rutschten die Monate unter dem Finger weg. Der
Zusatz unter dem Titel bleibt deshalb eine Zeile; nur auf 320 px Breite kann die Legende bei
vielen Arten eine dritte Zeile brauchen. Der Knopf liegt auch mit dem Banner des
Jahresrückblicks darüber ganz über der Leiste, ab 375 × 667 ohne Blättern.

### Der Seitentitel in der Kopfleiste *(25. Dezember 2026)*

Marco: „so viel Text oben". Auf *Export* und *Meine Firma* standen Logo, Spruch und Seitentitel
übereinander. Jetzt trägt die Kopfleiste dort den Titel (`#kopf-export`, `#kopf-firma`) und rechts
die Pille. Seit 26. Dezember 2026 gilt das auch im Kalender, dort ist der Titel der Monat (siehe
*Die Kalenderseite*).

**Seit 26. Dezember 2026 haben alle drei Seiten denselben Kopf** (Marco: „die oberen Leisten …
schauen veraltet aus"). Der Kalender hatte schon den großen, freien Titel; Export und Meine Firma
standen daneben noch in der schmalen Leiste mit Milchglas, Trennlinie und umrandeter Pille. Jetzt:

- **Titel** 28 px, frei auf dem Grund, auf allen drei Seiten an derselben Stelle (`.kk-t,.exh`).
- **Pille** ohne Rand, in der Fläche der Karten, nur Zeichen und Zahl. Was sie bedeutet, steht im
  `aria-label`. Der Becher ist größer als die Pille und schaut oben heraus.
- **Beim Rollen** zieht sich der Kopf zusammen: Der Leerraum darüber rollt mit (`--kw`, 4 px
  bleiben), der Titel wird klein (`scale`), dahinter erscheint eine deckende Fläche mit feiner Linie
  wie bei der Leiste unten. `malRollt()` setzt dafür ab 12 px `body.rollt`: ein Umschalten, keine
  Bewegung je Bild, sonst hinkte sie dem Finger nach. Im Kalender geht der Kopf einfach mit.
- Die Überschrift in der Export-Karte ist von 30 auf 25 px gegangen, damit sie nicht größer ist als
  der Seitentitel darüber.

- `go()` zeigt den passenden Titel und setzt `body.titeloben`; kommt die Marke zurück, blendet sie
  ebenso weich ein (`.brand.kommt`).
- **Der Kopf ist überall gleich hoch** (44 px, unter 700 px Bildschirmhöhe 42). Die Tippfläche der
  Pille ist größer als ihre Form.
- Beim Unterschreiben heißt der Titel *Unterschrift*, über dem Blatt steht *Bestätige deine Zeiten*.
  Diese Zeile gibt zugleich MOJI den Platz, über die Kante zu schauen.

### Wie die Seite gebaut ist

Sie muss **zwei Dinge zugleich** sein: eine Aufzeichnung nach § 26 AZG, die beim Dienstgeber
und notfalls beim Arbeitsinspektorat besteht — und etwas, das man gern in der Hand hält.
Neu gezeichnet am **25. Dezember 2026** (`drawPage()`), in dieser Reihenfolge:

| | |
|---|---|
| **Kopf** (0–52 mm) | *Arbeitszeitaufzeichnung gemäß § 26 AZG* klein, der Monat groß in MOJIs Anzeigeschrift, darunter die vier Pflichtangaben. Rechts die Karte mit der Gesamtsumme, MOJI schaut über die Kante. Dahinter die Farbwolken der App, ganz blass |
| **Woraus sich der Monat zusammensetzt** (58–76) | Ein Balken mit den Anteilen, darunter Stunden und Tage je Art. Oben, weil die Lohnverrechnung genau diese Zahlen braucht |
| **Die Tage** (ab 84) | Tag, Zeitstrahl, Vormittag, Nachmittag, Pause, Stunden, Vermerk, angerechnete Stunden. Sonntage ohne Eintrag sind schmaler, am linken Rand hängt die Kalenderwoche |
| **Summenzeile** | Jede Spalte lässt sich nachrechnen: *Stunden* ergibt die Arbeitszeit, *angerechnet* ergibt Gesamt minus Arbeitszeit |
| **Unterschrift** (274,5) | Die auf dem Telefon **gezeichnete** Unterschrift, bis 58 mm breit und 9–16 mm hoch. Am Ende der Linie das Siegel, darunter Name und *elektronisch unterschrieben am … in der MOJI App* |
| **Einladung** | Klein unten rechts, mit QR-Code. Bis dahin stand sie groß im Kopf |

**Der Zeitstrahl zeigt, was als Zahl daneben steht**, er ersetzt nichts. Seine Grenzen kommen aus
den Dienstzeiten des Monats, mindestens 8 bis 18 Uhr. An freien Tagen zeigt er den Plan in der
Farbe der Abwesenheit: So sieht man, was ausgefallen ist.

**Arbeit ist zart, Abwesenheit kräftig.** Farbe steht nur, wo sie etwas sagt, und nie ganzseitig —
das Blatt wird gedruckt, und Toner kostet. In Graustufen bleibt beides auseinanderzuhalten, und
jede Art steht zusätzlich als Zeichen und Wort im Vermerk.

**Rechts stehen nur Stunden ohne Arbeit** (`pdfVermerk()`). Gesammelter Zeitausgleich ist
gearbeitet und steht deshalb im Text (*Zeitausgleich +2,00 h*, am Feiertag *ZA +6,00 h*);
eingelöster steht rechts. Nur so geht die Spalte auf.

**Eine Wochensumme gibt es nur für ganze Wochen.** Die halbe am Monatsrand trägt nur ihre Nummer,
sonst läse man sie neben der des Nachbarmonats falsch.

**Gekürzt wird nur der Vermerk**, nie die Stunden und nie der Name: Ein sehr langer Name wird
kleiner und bricht dann um. Zeichen, die die Schrift nicht kennt, behandelt `blattText()` — Emojis
fallen weg, seltene Häkchen auch (*ễ* wird *e*), fremde Schriften werden zu Fragezeichen.

**Die Bilder liegen fertig in der Datei** (`BLATT_BILD`: MOJI, Siegel, Wolken, zusammen gut
50 KB). Zur Laufzeit gemalt sähen sie je nach Gerät anders aus. Das App-Symbol `LOGO_ICON` und
der gestreifte Verlauf im Kopf sind mit dem alten Blatt entfallen.

**Die Farben sind dieselben wie in der App.** `TYPES[x].pdf` kommt aus `--c-urlaub` und so fort.
Vorher stammten sie aus der Zeit vor dem Umbranden (Gold, Orange, Blauviolett), und wer die App
neben den Ausdruck legte, sah zwei verschiedene Urlaubsfarben.

Geprüft in `tests/test-export.js` (7): Die Reihe liest vom fertigen Blatt, was wo steht — jeden Tag
mit seinen Zahlen, beide Spaltensummen, und dass in 24 Monaten nichts über den Rand ragt.

### Unterschreiben

Seit 14. September 2026 wird **vor jedem Export unterschrieben**. *PDF erstellen* legt ein
weißes Blatt über die ganze Kachel — eine hellgraue Linie, sonst nichts —, die Überschrift
darüber wird zu *Unterschrift*, unter der Leiste steht **Bestätige deine Zeiten** in
der Markenfarbe, und unten, wo sonst **Kalender** und **Export** stehen, steht ein einziger
breiter Knopf: **Signieren**. Er bleibt stumpf, bis ein Strich auf dem Blatt liegt.

Im Hellen ist das Blatt weiß. Im Dunkeln ein **ruhiger Papierton** (`#ded9e6`) statt reinem
Weiß — eine grelle Fläche mitten in einer dunklen Seite blendet, und geschrieben wird darauf
ohnehin mit dunkler Tinte.

**MOJI schaut zu** *(25. Dezember 2026)*: Es sitzt hinter der oberen Kante, und die Augen folgen dem
Strich (`sigBlick()`).

**Eine Unterschrift, alle Monate.** Wer drei Monate auf einmal abgibt, unterschreibt einmal;
derselbe Strich steht auf allen drei Seiten. Danach ist er wieder fort (`SIG_BILD = null`) —
gespeichert wird nichts, auch nicht im Profil. Beim nächsten Export wird neu gefragt. So bleibt
es eine Unterschrift und wird kein Stempel.

**Der Knopf darf nichts verdecken** *(25. Dezember 2026)*. Auf kleinen iPhones reicht das Blatt bis
unter *Signieren*, und die Linie lag darunter. `sigMass()` misst, wie viel verdeckt ist (`--zu`), und
Linie, Kugel und *Neu* rücken darüber. Die Leinwand nimmt ihr Maß von `offsetWidth`, nicht vom
Rechteck auf dem Schirm: Das Blatt fährt beim Messen noch verkleinert herein, und der Strich läge
sonst neben dem Finger.

**Kein Glätten.** Ein Zug mit dem Finger liefert genug Punkte; jede Kurvenglättung macht aus
einer Unterschrift die Zeichnung einer Unterschrift.

### Das Warten danach

→ *Die Kugel schreibt das Blatt* in Abschnitt 1. Davor gab es hier nacheinander ein Glas mit
goldener Flüssigkeit und *Prost!*, einen Ring um das Männchen und eine Lichtspur mit Prozentzahl.

**Zugeschnitten wird auf den beschriebenen Teil.** `sigBild()` liest die Alphawerte der
Leinwand, sucht die Randpunkte und schneidet mit 8 px Rand aus — sonst hinge die Unterschrift
im PDF irgendwo in einem großen leeren Rechteck. Das Seitenverhältnis wandert als `SIG_VERH`
mit und bestimmt, wie sie ins Feld gesetzt wird: erst auf die Breite (58 mm), und wird sie dabei
zu hoch, auf die Höhe. **Gestaucht wird nie**.

**Die Höhe rechnet das Blatt selbst aus**, statt fest zu sein: von der Unterkante der
Linie herauf bis einen Millimeter unter die letzte Erklärzeile, begrenzt auf 9 bis 16 mm. Auch
bei 31 Zeilen und einer Zeile zum Zeitausgleich bleiben mehr als 9 mm.

**Warum das zählt:** die Breite einer Unterschrift hängt an ihrer Höhe, sobald das
Seitenverhältnis klein ist. Bei fest 8 mm wurde eine hohe, schmale Unterschrift nur 10 mm breit
und kam auf einer 62-mm-Linie winzig heraus. **Und die Leiste richtet sich jetzt nach der
Unterschrift**, nicht umgekehrt: `bre + 14`, begrenzt auf 52 bis 74 mm, und nie kürzer als der
Name darunter — sonst säße das Siegel darauf. Ohne gezeichnete Unterschrift bleibt sie bei 62.

Und der Vermerk steht **unter** der Leiste statt rechtsbündig am Blattrand: dort drüben gehörte
er zu nichts und ging verloren.

### Die Handschrift

`HAND_TTF` ist **Architects Daughter**, auf Latin-1 und Latin Extended-A zusammengestrichen —
309 Glyphen, 24 KB, als base64 in `index.html`. Eine echte Blockhandschrift: gedruckte
Buchstaben mit leicht unruhiger Grundlinie. `handAn(doc)` meldet sie nur an, wenn sie gebraucht
wird; schlägt das fehl, fällt der Name auf Kursiv zurück. Sie trägt seit 14. September 2026 nur noch
den **Rückfall**: liegt keine gezeichnete Unterschrift vor, steht dort der Name — ohne
irgendeine Unterschrift ist die Aufzeichnung nichts wert.

Vorher wurde die Unterschrift auf eine Leinwand gemalt, in *Dancing Script* mit `cursive` als
Ausweichschrift. Die Schrift liegt aber nirgends im Projekt — am iPhone kam Snell Roundhand
heraus, am Mac etwas anderes, unter Windows wieder etwas anderes.

### Text- und Anzeigeschrift

Seit 25. Dezember 2026 steht das ganze Blatt in MOJIs eigenen Schriften statt in Helvetica:

| | | |
|---|---|---|
| `TEXT_TTF`, `FETT_TTF` | Plus Jakarta Sans, 500 und 750 | Latin-1 und Latin Extended-A, je 24 KB. Namen wie Šarić, Yıldız oder Kovács gehören dazu |
| `BRICO_TTF` | Bricolage Grotesque, 500, optische Größe 40 | nur die Monate, Zahlen und die Einladung, 5 KB |

Alle drei haben **gleich breite Ziffern**, damit Zahlen untereinander stehen. `schriftAn()` meldet
sie je Dokument an; schlägt das fehl, springt Helvetica ein, und das Blatt kommt trotzdem.

Zugeschnitten mit fontTools aus `moji-jakarta.woff2`, `moji-jakarta-ext.woff2` und
`moji-bricolage.woff2`: Gewicht festlegen (`varLib.instancer`), die Ziffern im `cmap` auf die
`tnum`-Formen umhängen, auf die Zeichen beschränken, als TTF ohne Layout-Tabellen speichern. Wer
in der Anzeigeschrift **einen neuen Text** setzen will, muss `BRICO_TTF` neu zuschneiden.

### Der QR-Code

`QR_PNG` führt auf `moji-app.at`. Fest eingebaut statt zur Laufzeit gerechnet: die Adresse
ändert sich nicht, und so braucht es keine zweite Bibliothek. Version 2, Fehlerkorrektur Q,
487 Bytes.

Er sitzt unten rechts, 14 mm groß, und lässt sich am Schirm auch antippen. Rundum bleibt das Blatt
weiß: Ein QR braucht eine helle Ruhezone, sonst findet ihn die Kamera nicht. In Druckgröße
(200 dpi, Graustufen) nachgelesen.

**Ein Knopf, eine Datei:** alle gewählten Monate zusammen, ein Monat pro Seite. Daneben stand
bis 13. September 2026 *Lieber pro Monat eine eigene Datei* — der hat mehr Fragen aufgeworfen
(welchen nehme ich? was ist der Unterschied?) als beantwortet und ist samt seinem Zweig in
`buildPdf()` entfernt. Wer ihn zurückholen will, findet ihn in der Historie.

### Was schon abgegeben ist

Zwei Dinge, die leicht verwechselt werden und **beide zugleich** an der Monatskachel stehen:

| | woher | wie es aussieht |
|---|---|---|
| **gewählt** | `EX.set`, gespiegelt in `ME.months` | violett gefüllt |
| **abgegeben** | `ME.exp` — Monat → Zeitstempel | Siegel in der Ecke, auch auf dem kleinen Blatt |

Das Exportbuch `ME.exp` gab es schon, geschrieben von `merkeExporte()` nach jedem fertigen PDF
und über `data: ME` mit in die Cloud. Nur **sehen** konnte man es nicht: die Kachel zeigte
allein die Auswahl, und ein Jahrgang erledigter Monate sah aus wie ein leerer. Deshalb der
Eindruck, es werde nichts mitgeführt. Seit 13. September 2026 trägt die Kachel den Haken, und
die Vorschau nennt, wie viele der gewählten Monate schon draußen sind.

Ein abgegebener Monat darf erneut raus — das kommt vor, wenn nachträglich etwas korrigiert
wurde. Gezählt wird er kein zweites Mal: `ME.exp` hält je Monat einen Eintrag.

**Der Verlauf** (Pille mit dem Siegel oben rechts) listet alles mit Zeitstempel. Er zeigte früher zwei
Daten nebeneinander ohne ein Wort dazwischen — *Dezember* links, *27.11.2025* rechts —, was
sich las wie ein Widerspruch. Links steht aber der aufgezeichnete Monat und rechts der Tag der
Abgabe, und die liegen fast immer auseinander. Jetzt steht es untereinander und
ausgeschrieben: **Dezember** / *abgegeben am 27. Nov 2025 um 20:31*.

**Datum in Ortszeit, nicht UTC.** Sowohl der Verlauf als auch die Fußzeile *Erstellt am* im PDF
rechneten über `new Date().toISOString().slice(0,10)`. Das ist UTC — in Wien zeigte jeder
Export zwischen Mitternacht und ein bis zwei Uhr den Vortag. Auf einer Arbeitsaufzeichnung, die
zum Dienstgeber geht, ist das kein Schönheitsfehler. Beide nehmen jetzt `heuteIso()`
beziehungsweise `fmtStempel()` mit Ortszeit-Gettern.

**Künftige Monate sind gesperrt.** Wählbar ist alles bis einschließlich des laufenden Monats;
spätere Monate stehen blass und gestrichelt da. Am Monatsersten wird der abgeschlossene Monat
frei — und wer zugestimmt hat, bekommt dazu eine Mail
(→ [Abschnitt 15](#15--monats-erinnerung-automatisch-verschicken)).

Der Export lädt die PDF-Bibliothek von einem CDN, braucht also kurz Internet.

---

## 5 · Mitgliedschaft und Stufen

Jeder abgegebene Monat zählt. Vier Monate ergeben eine Stufe, zwölf Stufen von
*Frisch dabei* bis *MOJI-Legende*, jede mit eigenen Farben und Effekten. Im Profilmenü zeigt
eine Leiste den Stand; ein Tipp öffnet die Rangliste.

Die **Mitgliedschaftskarte** im Menü nennt Name, Stufe, Dienstgeber, Mitglied seit, Anzahl der
Exporte und die gesparte Zeit — letztere in Vergleichen, die mit der Menge wachsen
(„vier Kugeln Eis“ … „zwei Wochen Urlaub“). Die Karte lässt sich in 3D drehen; auf der
Rückseite steht die MOJI-Marke als Prägung. *Karte teilen* erzeugt ein Bild fürs Weitergeben.

Ein Stufenaufstieg meldet sich mit einem roten Punkt am Profilbild.

---

## 6 · Bedienung in Kurzform

| Aufgabe | Weg |
|---|---|
| Einzelnen Tag markieren | Im Kalender auf den Tag tippen |
| Längeren Urlaub eintragen | Oben *Urlaub, Krankenstand & mehr* → Art → ersten und letzten Tag antippen → *… Tage eintragen* |
| Halben Tag | Im Tagesdialog, oder beim Eintragen mehrerer Tage *Vormittag* / *Nachmittag* |
| Eintrag entfernen | Tag antippen → *Zurücksetzen*, oder Zeitraum → *Einträge entfernen* |
| Dienstzeiten ändern | Avatar oben rechts → *Dienstzeiten bearbeiten* |
| Erinnerungsmail ein/aus | Avatar → *Monats-Erinnerung* |
| Profilbild wechseln | Avatar → auf das große Bild tippen |
| Abmelden | Avatar → *Abmelden* |

Sonntage bleiben frei. Beim Zeitraum-Eintrag werden Sonntage, Feiertage und dienstfreie Tage
automatisch übersprungen.

---

# Technik und Betrieb

## 7 · Wo die Daten liegen

In einer Postgres-Datenbank bei **Supabase in Frankfurt**, eine Zeile pro Person in der Tabelle
`records`: `user_id`, `data` (das ganze Profil als JSON), `updated_at`. Row-Level-Security setzt
**in der Datenbank** durch, dass jede Person ausschließlich ihre eigene Zeile sieht — auch wer
den Quelltext liest und den öffentlichen Schlüssel kennt, kommt nicht an fremde Daten.

Wer zum Team gehört, steht seit 25.12.2026 in einer eigenen Tabelle `zugang`. Hinein kommt nur,
wer den **Einladungscode** kennt (→ [Abschnitt 16](#16--mitarbeiter-aufnehmen-und-konten-verwalten)).
Ohne Eintrag dort lässt die Datenbank weder ein Profil anlegen noch die Teamliste lesen.

Im Browser liegt zusätzlich ein Zwischenspeicher, damit die App offline weiterläuft. Oben rechts
zeigt eine Anzeige den Stand: **Gesichert**, **Sichere …**, **Offline · wird nachgeholt** oder
**Nicht gesichert**. Änderungen werden nach kurzer Ruhe gesammelt hochgeschrieben und beim
Zurückkommen auf die Seite nachgeholt.

### Was am Gerät bleibt *(25. Dezember 2026)*

**Beim Abmelden** löscht MOJI den Zwischenspeicher der Person vom Gerät (`geraetLeeren()`), aber
nur, wenn alles gesichert ist (`allesSicher()`: der Stand hier ist genau die Basis). Was noch nicht
oben ist, bleibt liegen, und die App sagt es. Reste früherer Anmeldungen räumt `resteLeeren()` beim
nächsten Öffnen weg, nach derselben Regel.

**Abmelden ohne Netz** beendet die Sitzung am Gerät trotzdem (`sitzungBeenden()`). `signOut()` von
Supabase fragt zuerst den Server und lässt die Sitzung liegen, wenn er nicht antwortet — man war
beim nächsten Öffnen wieder angemeldet.

**Ein lokales Profil** (ohne Konto angelegt) wandert nicht mehr ungefragt ins Konto der nächsten
Person: `v-lokal` fragt „Ist das dein Profil?". Bei Ja verschwindet es vom Gerät, sobald es
gesichert ist, bei Nein bleibt es unberührt. Geprüft in `tests/test-geraet.js`, mit der echten
Anmelde-Bibliothek und gekapptem Netz.

### Fremder Code und die Sicherheitsregel der Seite *(25. Dezember 2026)*

Alle Bibliotheken liegen in fester Fassung unter `bibliothek/`: supabase-js 2.121.0, jsPDF 2.5.1,
pdf.js 3.11.174. Vorher kam supabase-js bei jedem Öffnen in der gerade neuesten Fassung von einem
fremden Server. **Neue Fassung:** Datei aus dem npm-Paket nehmen, Namen in `index.html` und die
Prüfsumme in `tests/test-geraet.js` ändern, alle Reihen laufen lassen.

Ganz oben in `index.html` steht eine **Content-Security-Policy**: Code und Bilder nur von der
eigenen Adresse, Daten nur an die eigene Datenbank. **Kommt ein neuer Dienst dazu, muss er dort
hinein** — sonst blockiert ihn der Browser, und in der Konsole steht *violates the following
Content Security Policy directive*.

### Sicherung *(25. Dezember 2026)*

Der Gratis-Tarif von Supabase sichert nichts. `bash sicherung.sh` holt alle Tabellen (nur lesend),
verschlüsselt sie (AES-256) und legt sie in `~/STUDIO-MARU/MARU-Dev/MOJI-Sicherungen` ab, die
letzten 12 bleiben. Jeden Montag läuft das als geplante Aufgabe *MOJI: Wochensicherung* in der
Claude-App; sie muss dafür offen sein, Verpasstes holt sie beim nächsten Start nach.

- **Prüfen:** `bash sicherung.sh pruefen` entschlüsselt die jüngste und zählt nur
- **Kennwort:** im Schlüsselbund, Eintrag *MOJI Sicherung*. Ohne es ist jede Sicherung wertlos,
  darum gehört eine Kopie in den Passwortmanager
- **Wiederherstellen:** `bash sicherung.sh oeffnen <datei>` gibt den Klartext als JSON aus. Zuerst
  die Konten (`auth.users`, gleiche `id`), dann `firmen`, `zugang`, `records`, dann der Rest;
  `mitglieder` füllt der Auslöser aus `records`. Noch nie im Ernst durchgespielt
- **Nicht enthalten:** Passkeys, Tokens und der Vault. Die Leute melden sich nach einer
  Wiederherstellung per Mail-Code neu an

### Sichern mit Abgleich *(27. Oktober 2026)*

Bis dahin schrieb jedes Sichern den ganzen Stand des Geräts hoch. Eine App, die seit Stunden
offen lag, überschrieb so beim nächsten Eintrag alles, was inzwischen in der Cloud stand — vom
zweiten Gerät oder eine Korrektur von Hand in der Datenbank (gesehen am 27.10.2026, als zwei
falsch beantwortete Wochenfragen direkt korrigiert wurden).

Jetzt merkt sich MOJI den Stand, den es zuletzt sicher in der Cloud gesehen hat — die **Basis**,
im Speicher und im Browser unter `simply.basis.<user_id>`. Gesichert wird nur, wenn die Cloud
noch auf ihr steht (`update … where data->>updated = <Basis>`). Trifft das nichts, wird der
Cloud-Stand geholt und Feld für Feld mit dem des Geräts zusammengeführt (`abgFeld`):

- was nur eine Seite geändert hat, kommt von ihr — auch Löschen;
- Listen mit Kennung (`post`, `gelesen`) werden wie Mengen zusammengeführt, andere Listen
  (die Wochen im Dienstplan) gelten als ein Feld;
- haben beide dasselbe Feld geändert, gilt die jüngere Änderung (`updated`);
- danach rechnen die Konten neu, und die offene App zeigt den zusammengeführten Stand.

Beim Anmelden gilt dasselbe: Ungesendetes vom Gerät wird mit der Cloud zusammengeführt statt sie
ganz zu ersetzen. Ohne Basis (erstes Öffnen mit dieser Fassung) und wenn der Filter wider Erwarten
nicht greift, sichert MOJI wie früher den ganzen Stand — schlimmstenfalls also wie vorher.
**Für Korrekturen von Hand heißt das:** `data.updated` immer mit hochsetzen, sonst sieht die App
die Änderung nicht als neuer an. Geprüft in `tests/test-abgleich.js`.

Warum überhaupt eine Datenbank: Safari löscht den Browserspeicher einer Website nach sieben
Tagen ohne Besuch. Bei monatlichem Eintragen wären die Aufzeichnungen regelmäßig verschwunden.

---

## 8 · Veröffentlichen und Versionen

Repository `marcoreimair1/MOJI-APP` (bis 04.10.2026 `simply`; GitHub leitet die alte Adresse weiter), Branch `main`, GitHub Pages aus dem Wurzelverzeichnis.
Hochladen über **Add file → Upload files** genügt; nach etwa 40 Sekunden ist die neue Fassung
draußen.

Ganz oben in `index.html` steht `const APP_STAND = 'JJJJ-MM-TT-hhmm'`. Die App holt sich die
eigene Datei im Hintergrund ohne Zwischenspeicher, vergleicht den Wert und zeigt bei Abweichung
die Kachel **Es gibt eine neue Version**. **Bei jeder Änderung diesen Wert hochsetzen** — sonst
merkt niemand, dass es etwas Neues gibt.

GitHub Pages liefert die Seite mit zehn Minuten Haltbarkeit aus. Kurz nach einer Änderung kann
der Browser noch die alte Fassung zeigen — dann hart neu laden oder `?x=1` anhängen.

---

## 9 · Domain und DNS

`moji-app.at` liegt bei GoDaddy, zeigt aber auf GitHub Pages:

| Typ | Name | Wert |
|---|---|---|
| A | @ | `185.199.108.153` |
| A | @ | `185.199.109.153` |
| A | @ | `185.199.110.153` |
| A | @ | `185.199.111.153` |
| CNAME | www | `marcoreimair1.github.io` |

Im Repository steht die Datei `CNAME` mit dem Inhalt `moji-app.at`; in den Pages-Einstellungen
ist **Enforce HTTPS** aktiv. Bei Supabase müssen **Site URL** (`https://moji-app.at`),
**Redirect URLs** sowie **WEBAUTHN_RP_ID** und **RP_ORIGINS** dazu passen.

---

## 10 · Datenschutz

Arbeitszeiten und besonders Krankenstände sind personenbezogene, teils Gesundheitsdaten. Sie
liegen in der EU, jede Person kommt ausschließlich an ihre eigenen.

**Die Datenschutzerklärung** steht seit 25.12.2026 unter `datenschutz/`, das Impressum unter
`impressum/`. Sie beschreibt, was die App wirklich tut. Ändert sich eines davon, ändert sich der Text mit:

| Im Text | Im Code |
|---|---|
| wer Daten bekommt (Supabase, Resend, GitHub) | `Content-Security-Policy` in `index.html`; eine neue Adresse dort lässt `tests/test-einstieg.js` scheitern |
| was das Team sieht | Tabelle `mitglieder` und ihre Regeln |
| Kopie am Gerät, weg beim Abmelden | `geraetLeeren()`, `allesSicher()` |
| Profil löschen, Sicherungen rund zwölf Wochen | `konto_loeschen()`, `BEHALTEN` in `sicherung.sh` |
| Erinnerung am Monatsersten; neue Konten werden seit 25.12.2026 gefragt, statt sie vorab eingeschaltet zu bekommen (im Text noch nachzuziehen) | `mailOk`, `mailGefragt` |

Das ist keine Rechtsberatung. **Noch zu klären:** Vertrag zur Auftragsverarbeitung zwischen Miller
Optik und Studio Maru OG (der Text setzt ihn voraus), ebenso mit Supabase und Resend; der Eintrag
ins Verzeichnis der Verarbeitungstätigkeiten bei Miller Optik; ob die Mails ohne vorherige
Zustimmung so bleiben können.

---

# Einrichtung

Alles gratis. Konten anlegen und Passwörter eintragen bleibt bei dir — Zugangsdaten gebe ich
grundsätzlich nirgends ein.

> **Stand:** Abschnitte 11 bis 15 sind erledigt und geprüft — Datenbank, Zugriffsregeln,
> Resend als Absender `no-reply@moji-app.at`, Mailvorlagen, Passkeys und die automatische
> Monats-Erinnerung. Der Zeitplan `moji-monatsmail` ist aktiv, der Testlauf lief mit Status 200.

## 11 · Supabase-Projekt und Datenbank

### 11.1 Projekt *(erledigt)*

Projekt `simply`, Region **Central EU (Frankfurt)**, Plan **Free**. Das Datenbank-Passwort liegt
im Passwortmanager — es ist nicht wiederherstellbar.

### 11.2 Tabelle und Zugriffsschutz *(erledigt)*

**SQL Editor** → **New query** → ausführen:

```sql
-- Eine Zeile pro Person, alles darin.
create table public.records (
  user_id    uuid primary key references auth.users on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Zugriffsschutz einschalten. Ohne das könnte jeder alles lesen.
alter table public.records enable row level security;

-- Jede Person sieht und ändert ausschließlich die eigene Zeile.
create policy "eigene Zeile lesen"    on public.records
  for select using (auth.uid() = user_id);
create policy "eigene Zeile anlegen"  on public.records
  for insert with check (auth.uid() = user_id);
create policy "eigene Zeile ändern"   on public.records
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigene Zeile loeschen" on public.records
  for delete using (auth.uid() = user_id);

-- Profil löschen: Datenzeile und Anmeldekonto in einem Schritt.
-- security definer, weil auth.users sonst für niemanden erreichbar ist.
create or replace function public.konto_loeschen()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare wer uuid := auth.uid();
begin
  if wer is null then
    raise exception 'nicht angemeldet';
  end if;
  delete from public.records where user_id = wer;
  delete from auth.users where id = wer;
end;
$$;

revoke all on function public.konto_loeschen() from public, anon;
grant execute on function public.konto_loeschen() to authenticated;
```

Diese Regeln sind der eigentliche Datenschutz. Sie greifen in der Datenbank, nicht in der App.

Seit 25.12.2026 verlangt *eigene Zeile anlegen* zusätzlich einen Eintrag in `zugang`
(`supabase/migrations/20261225160000_einladungscode.sql`).

### 11.3 Die zwei Werte in `index.html` *(erledigt)*

**Project Settings** → **API**: **Project URL** und der **anon public**-Schlüssel stehen oben in
`index.html` im Block `CLOUD`. Beide sind zur Veröffentlichung gedacht.

> ⚠️ Der **service_role**-Schlüssel darf **nie** in `index.html` oder in ein anderes Frontend.
> Er umgeht den Zugriffsschutz vollständig und gehört ausschließlich in die Secrets der
> Edge Functions. Ein Schlüssel, der einmal irgendwo im Chat oder in einer Datei gelandet ist,
> gilt als verbrannt und wird in Supabase neu erzeugt.

---

## 12 · Mailversand über Resend *(erledigt)*

Supabase verschickt selbst nur zwei Mails pro Stunde und nur an Adressen aus dem eigenen
Projektteam. Für echte Mitarbeiter braucht es einen eigenen Versand — MOJI nutzt **Resend**,
sowohl für die Anmeldecodes als auch für die Monats-Erinnerung.

**Absender: `MOJI <no-reply@moji-app.at>`.** Dahinter liegt kein Postfach — Senden und
Empfangen sind getrennt, für den Versand genügen die DNS-Einträge. Antworten laufen über
Reply-To auf eine echte Adresse.

### 12.1 Domain bei Resend

`moji-app.at` ist als Sending-Domain verifiziert, Region **Ireland (eu-west-1)**. Drei
DNS-Einträge bei GoDaddy, die Website bleibt davon unberührt:

| Typ | Name | Wert | Priorität |
|---|---|---|---|
| TXT | `resend._domainkey` | `p=MIGfMA0GCSqG…QwIDAQAB` (DKIM, 216 Zeichen) | — |
| MX | `send` | `feedback-smtp.eu-west-1.amazonses.com` | 10 |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` | — |

Dazu kommt der von GoDaddy vorgegebene `_dmarc`-Eintrag (`p=quarantine`, relaxed) — der passt
zu DKIM auf derselben Domain.

> **Der Gratis-Plan erlaubt nur eine Domain.** Deshalb wurde `studiomaru.at` bei Resend
> entfernt, als `moji-app.at` dazukam. Von `studiomaru.at` kann über Resend nichts mehr
> gesendet werden. Grenzen im Gratis-Plan: 3.000 Mails pro Monat, 100 pro Tag.

### 12.2 API-Schlüssel

**Schlüssel sind in Resend auf eine Domain beschränkt.** Ein Schlüssel für `studiomaru.at`
funktioniert nach dem Umzug nicht mehr — deshalb gibt es den Schlüssel **„MOJI moji-app.at"**
(Sending access, Domain `moji-app.at`). Er steckt an zwei Stellen:

- Supabase → Authentication → Emails → SMTP Settings → **Password**
- Supabase → Project Settings → Edge Functions → Secrets → **`RESEND_API_KEY`**

Resend zeigt einen Schlüssel nur einmal an. Wer ihn verliert, legt einen neuen an und tauscht
ihn an beiden Stellen.

### 12.3 SMTP in Supabase

**Authentication** → **Emails** → **SMTP Settings** → *Enable custom SMTP*:

| Feld | Wert |
|---|---|
| Sender email address | `no-reply@moji-app.at` |
| Sender name | `MOJI` |
| Host | `smtp.resend.com` |
| Port number | `587` |
| Minimum interval per user | `60` Sekunden |
| Username | `resend` |
| Password | der API-Schlüssel aus 12.2 |

Projekt-Ref: `kzduwbmiytusvlbotrrr`.

### 12.4 Was über Resend hinausgeht

Anmeldecodes (Supabase über SMTP), die Monats-Erinnerung (`monatsmail.ts`, Abschnitt 15) und seit
25.12.2026 auf Wunsch die Arbeitszeitaufzeichnung ans Büro (`buero-post.ts`, → *Post ans Büro*).
Beide Functions nehmen dasselbe Secret `RESEND_API_KEY`.

---

## 13 · Mailvorlagen und Code *(erledigt)*

Vorlagen lassen sich **erst nach dem Speichern des SMTP-Zugangs** bearbeiten.

**Authentication** → **Emails** → **Templates** → **Magic link or OTP**:

- Betreff: `{{ .Token }} ist dein MOJI-Code`

Der `{{ .Token }}` ist entscheidend: wer MOJI vom iPhone-Startbildschirm öffnet, kann den Link
nicht nutzen — der landet in Safari, und eine Startbildschirm-App hat auf iOS einen eigenen
Speicher. Mit dem Code funktioniert die Anmeldung auch dort.

**Seit 27. September 2026 liegen die Vorlagen im Projekt**, unter `mail/`, in einer Hülle mit der
Monats-Erinnerung: hell, eine weiße Karte, App-Symbol und Wortmarke oben, Markenviolett nur im
Code-Feld, im Knopf und im Link, dazu eine dunkle Fassung für Apple Mail und Outlook am Mac.

| Supabase-Vorlage | Datei | Betreff |
|---|---|---|
| **Magic link or OTP** | `mail/anmeldung.html` | `{{ .Token }} ist dein MOJI-Code` |
| **Confirm signup** | `mail/registrierung.html` | `{{ .Token }} ist dein MOJI-Code` |

**Eingetragen am 27.09.2026** über die Verwaltungsschnittstelle
(`PATCH /v1/projects/kzduwbmiytusvlbotrrr/config/auth`, Felder `mailer_subjects_magic_link`,
`mailer_templates_magic_link_content`, `mailer_subjects_confirmation`,
`mailer_templates_confirmation_content`) und danach nachgelesen: gleich dem Projekt. Die
Fassungen davor liegen in `mail/alt/`. Von dort übernommen: die Anrede mit Vornamen
(`{{ if .Data.vorname }}Hi {{ .Data.vorname }}, {{ else }}Hi, {{ end }}`), „Gilt eine Stunde und
nur einmal" und dass Fragen an info@studiomaru.at gehen — die Absenderadresse ist unbesetzt.

**Seit 25.12.2026 ohne Vornamen in der Registrierung:** Wer sich registriert, bestimmt den
Vornamen im Aufruf selbst und konnte so eigenen Text über unsere Adresse an Fremde verschicken.
`mail/registrierung.html` beginnt jetzt mit „Hi, schön, dass …". In der Anmeldung bleibt der Name,
dort gehört er zu einem bestehenden Konto. Am selben Tag im Dashboard eingetragen und danach
nachgelesen: gleich der Datei. Die übrigen benutzten Vorlagen enthalten keine Angaben aus dem Aufruf.

Von Hand geht es auch: Dashboard → **Authentication** → **Emails** → **Templates** → Vorlage
wählen → **Source** → den ganzen Inhalt der Datei einfügen → **Save**. Die Hülle muss in allen drei gleich
bleiben; `tests/test-mail.js` vergleicht sie. Die Bilder (`icon-180.png`,
`moji-mail-wort-tinte.png`, `moji-mail-wort-hell.png`) kommen von `https://moji-app.at/`.

---

## 14 · Passkeys *(erledigt)*

Passkeys laufen bei Supabase noch als Beta und liegen in `auth.webauthn_credentials`. Nötig:

| Einstellung | Wert |
|---|---|
| `WEBAUTHN_RP_ID` | `moji-app.at` |
| `WEBAUTHN_RP_ORIGINS` | `https://moji-app.at` |
| Anzeigename | `MOJI` |

Die RP ID muss ein registrierbares Suffix der Adresse sein, sonst lehnt der Browser stumm ab.
Beim Domainumzug wurden alle bestehenden Passkeys ungültig; die App merkt sich pro Konto im
Gerätespeicher, für welche Adresse ihr Passkey gilt.

**Ein Anlegen nimmt nichts weg.** Bis 14. September 2026 fing `pkAdd()` ein
`InvalidStateError` oder `credential_exists` ab, rief `pkAlleLoeschen()` — das räumt **alle**
Passkeys des Kontos am Server ab — und versuchte es neu. Brach der zweite Versuch ab oder
tippte jemand in dem Moment auf *Abbrechen*, stand das Konto **ohne jeden Passkey** da. Gedacht
war das für den Domainumzug; dafür gibt es aber `pkErneuern()`, den Weg über den Balken im
Profilmenü, den man bewusst wählt. Die stille Variante ist entfallen — `pkAlleLoeschen()` wird
nur noch von dort aufgerufen, und zwar genau einmal im ganzen Code.

**Und gefragt wird nur bei sicherem Stand.** `askPasskey()` prüfte `Array.isArray(PK_LISTE) &&
PK_LISTE.length` und zeigte die Einrichten-Seite sonst. `PK_LISTE === null` heißt aber nicht
„keiner da", sondern „nicht abrufbar" — ein Netzaussetzer beim `passkey.list()` sah für diese
Abfrage aus wie ein leeres Konto und führte geradewegs in den Absatz darüber. Jetzt wird bei
unbekanntem Stand **nicht** gefragt; die Zeile im Profilmenü steht ohnehin immer da.

Im Code hängt alles an `pkStand()` — `aktiv`, `aus`, `problem`, `laden`. Die Menüzeile nimmt
davon Farbe und Text (`pk-ok` / `pk-warn` / `pk-bad`), der Balken `#pkbar` seine Beschriftung
und die Aktion: `pkReset()`, `pkAdd()` oder `pkErneuern()`. Eine eigene Zeile
*Passkey zurücksetzen* gibt es nicht mehr — das erledigt der Balken.

---

## 15 · Monats-Erinnerung automatisch verschicken

**Ziel:** am Ersten jedes Monats bekommt jeder, der zugestimmt hat, eine kurze Mail —
*„wir erinnern dich, dass Juli jetzt zum Schreiben wäre“*. Wer den Monat schon abgegeben hat,
bekommt nichts. Nur per Mail, weil eine Nachricht im App-Postfach niemanden zurückholt.

Fertig im Projekt liegen:

- `monatsmail.ts` — die Edge Function samt Mailvorlage im MOJI-Design
- `monatsmail.sql` — Tabelle `mail_log` gegen Doppelmails und der Zeitplan

### 15.1 Absender *(erledigt)*

Domain, DNS-Einträge und Schlüssel stehen schon — siehe [Abschnitt 12](#12--mailversand-über-resend-erledigt).
Es fehlen nur noch die Secrets, die Function und der Zeitplan.

### 15.2 Schlüssel in Supabase hinterlegen *(erledigt)*

**Project Settings** → **Edge Functions** → **Secrets**:

| Name | Wert |
|---|---|
| `RESEND_API_KEY` | der Schlüssel „MOJI moji-app.at" aus 12.2 |
| `MAIL_VON` | `MOJI <no-reply@moji-app.at>` |
| `MAIL_ANTWORT` | eine Adresse, die du liest — Standard `maru.arbeitszeiten@gmail.com` |

`SUPABASE_URL` und `SUPABASE_SERVICE_ROLE_KEY` sind automatisch vorhanden. `MAIL_VON` und
`MAIL_ANTWORT` sind nur nötig, wenn du von den Standardwerten abweichen willst.

### 15.2b Was in der Erinnerung steht *(27. September 2026)*

Dieselbe Hülle wie die Anmeldemails (Abschnitt 13): „September ist bereit.", ein Satz, der Knopf
*September abgeben*. **Darunter, wenn es welche gibt, eine zweite Karte: die Bubble Teas, die
auf Antwort warten** — wer einem einen geschickt hat, auf den man noch nicht zurückgeschickt hat.
Das ist dieselbe Regel wie in `tee_senden()`: in `tee` ist das Datum der anderen Seite jünger als
das eigene, oder man hat nie geschickt (`wartendFuer()`). Je Person eine Zeile mit Profilbild
(`mail-av/`), Name mit Kürzel und dem Tag; höchstens fünf, der Rest als „und 2 weitere". Der Knopf
*Bubble Tea zurückschicken* führt auf `moji-app.at/?tee` — die App öffnet dann nach dem Einstieg
gleich die Bubble-Tea-Seite (`TEE_ZIEL`, einmalig, übersteht die Anmeldung, `?tee` verschwindet
danach aus der Adresse). Scheitert die Abfrage von `tee` oder `mitglieder`, kommt die
Erinnerung trotzdem, nur ohne Liste. Geprüft in `tests/test-mail.js`.

### 15.2c Alle an, und jede kommt an *(27. September 2026)*

**Am 01.09.2026 gingen nur 4 von 10 Erinnerungen hinaus**, alle innerhalb einer Sekunde
(`mail_log`, Lauf `2026-08`). Keiner der zehn hatte den August da schon abgegeben. Ursache:
Resend nimmt im freien Zugang **2 Anfragen pro Sekunde** an; die Funktion schickte ohne Pause,
der Rest bekam eine Absage und wurde nie wiederholt. Dazu wartete der Zeitplan (`pg_net`) ohne
Angabe nur 5 Sekunden auf die Funktion. Seither:

- **Pause und Geduld** (`monatsmail.ts`): zwischen zwei Mails mindestens 650 ms; bei 429 oder
  5xx bis zu fünf Versuche, so lange gewartet, wie Resend im Kopf `retry-after` verlangt (höchstens
  20 s), sonst 1, 2, 4, 8 s. Nach 100 s Laufzeit bleibt der Rest liegen (`vertagt` im Bericht).
  Im Bericht stehen keine Mailadressen mehr, nur Kennungen.
- **Drei Läufe am Ersten** (`10 5,6,8 1 * *`, UTC) mit `timeout_milliseconds := 120000`.
  `mail_log` verhindert doppelte Mails — die späteren Läufe holen nur nach, was fehlte.
- **Zustimmung für alle** auf Marcos Wunsch: vorher 10 ja, 8 ausdrücklich nein, 3 nie gefragt.
  Die alten Antworten liegen in `mail_zustimmung_vorher` (für niemanden lesbar außer dem Dienst).
  Abschalten geht weiter im Profilmenü. Neue sehen den Schalter bei der Registrierung von Anfang an auf
  *an* (`OB.mailOk = true`) und können ihn dort mit einem Tipp abschalten. **Seit 25.12.2026 überholt:**
  neue Konten beantworten *Soll ich dich erinnern?* mit Ja oder Nein (→ [Abschnitt 2](#2--anmelden)).
- **Alte App-Fassungen** schreiben die Zustimmung nicht zurück: die App schreibt bei jeder
  eigenen Wahl `mailStand` (`MAIL_STAND = 2`) mit; kommt ein Profil ohne `mailStand` an, hält der
  Auslöser `records_zustimmung_halten` Zustimmung und Stand von vorher. `normalize()` darf
  `mailStand` nie selbst setzen — sonst gälte ein alter Stand als eigene Wahl.

Migration: `20260927120000_monatsmail_alle.sql`, prüft sich selbst (auch den Auslöser, in
einem zurückgerollten Teilschritt).

**Nebenwirkung, am selben Tag behoben:** Diese Migration änderte jede Zeile in `records`, und
der Auslöser `records_mitglied` setzte dabei bei allen `mitglieder.zuletzt = now()` — in der
Firmenansicht waren plötzlich alle „gerade online". `20260927130000_zuletzt_zurueck.sql` setzt
die 20 betroffenen Zeilen auf den jüngsten echten Hinweis von vorher zurück (letztes Speichern,
letzte Sitzungsaktivität, letzte Anmeldung) und ändert den Auslöser: `zuletzt` rückt nur noch
vor, wenn die Person selbst speichert (`auth.uid() = new.user_id`). **Merke:** Wer `records` in
der Masse ändert, löst `records_mitglied` für jede Zeile aus.

**Seit 25.12.2026 hält ein fehlerhaftes Profil niemanden mehr auf.** Vorher stand nur der Versand
in einem `try`; ein Vorname als Zahl ließ den Lauf davor abstürzen, und alle danach bekamen keine
Mail. Jetzt hat jede Person ihren eigenen Versuch, Fehler stehen mit Kennung im Bericht. Lässt sich
`mail_log` nicht lesen, wird nicht geschrieben statt vielleicht doppelt. Dazu prüft die Datenbank
Form und Länge der Profile (`20261225180000_profil_form.sql`), bewusst weit gefasst: Sie darf das
Sichern der Arbeitszeit nie verhindern.

### 15.2d Jahresrückblick am 1. November *(6. Oktober 2026)*

Marco: Der Rückblick ist ab 1. November in der App (`jrJahr()`), und alle sollen davon erfahren —
**alle Konten**, auch ohne Zustimmung zur Erinnerung, **eine Mail je Person**:
- Wer am 1. November die Erinnerung bekommt, findet darin unter der Karte „Oktober ist bereit"
  eine zweite Karte *Dein Jahr 2026 mit MOJI ist da* mit dem Knopf *Rückblick ansehen*
  (zweitrangig, wie *Bubble Tea zurückschicken*).
- Alle anderen bekommen die kurze eigene Mail `htmlRueckblick()`, Betreff *Dein Jahr 2026 mit MOJI
  ist da*, Fuß „Eine einmalige Nachricht zu deinem Jahresrückblick in MOJI." (nicht „weil du sie
  erlaubt hast").
- Der Knopf führt auf `moji-app.at/?jahr`: nach dem Einstieg die Export-Seite und gleich die Story
  (`JR_ZIEL`, gemerkt und einmal erfüllt wie `?tee`).
- `rueckblickJahr()` gilt nur im November (UTC); `mail_log` hält `lauf = 'rueckblick-2026'`,
  `art = 'rueckblick'` — jede Person bekommt die Nachricht einmal im Jahr, auch über die drei
  Läufe am Ersten hinweg. Der Bericht der Funktion zählt sie eigens (`rueckblick`).

Geprüft in `tests/test-mail.js` (6b, 8, 9).

### 15.3 Funktion veröffentlichen *(erledigt)*

Läuft als `monatsmail` unter
`https://kzduwbmiytusvlbotrrr.supabase.co/functions/v1/monatsmail`. Das Gateway verlangt kein
JWT (`verify_jwt = false`); die Funktion prüft selbst, ob der Aufruf das Kennwort aus dem Vault
in der Kopfzeile `x-moji-lauf` mitbringt. Alles andere bekommt `401 nein`, auch der
öffentliche Schlüssel und der Dienstschlüssel.

Neu veröffentlichen im **Dashboard**: **Edge Functions** → `monatsmail` → **Code** → Inhalt von
`monatsmail.ts` einfügen → **Deploy updates**.

Oder auf dem Rechner mit der CLI:

```bash
bash monatsmail-deploy.sh
```

### 15.4 Tabelle und Zeitplan *(erledigt)*

Tabelle `mail_log`, `pg_cron`, `pg_net` und der Zeitplan `moji-monatsmail` sind angelegt und
aktiv. Der Plan steht auf `10 5,6,8 1 * *`: am Ersten um 05:10, 06:10 und 08:10 UTC. Die
späteren Läufe holen nach, was beim ersten nicht hinausging; doppelt schickt keiner.

Neu aufsetzen ginge über `monatsmail.sql`, nach der Migration
`20261225140000_monatsmail_geheimnis.sql`. Einen Schlüssel einzusetzen gibt es nicht mehr.

**Das Kennwort `monatsmail_aufruf`** hat die Datenbank am 25.12.2026 selbst gewürfelt und in
den Supabase-Vault gelegt. Der Zeitplan liest es dort bei jedem Lauf, die Funktion lässt es von
`monatsmail_darf()` prüfen. Niemand muss es kennen; es kann nur diese Mails anstoßen. Neu würfeln:

```sql
select vault.update_secret(
  (select id from vault.secrets where name = 'monatsmail_aufruf'),
  encode(extensions.gen_random_bytes(32), 'hex'));
```

Bis dahin trug der Zeitplan den *legacy* `service_role`-JWT im Klartext, und jeder Lauf schrieb
ihn noch einmal ins Protokoll. Beides ist bereinigt. Die alten JWT-Schlüssel braucht seither
nichts mehr: die App benutzt den `sb_publishable`-, die Funktion den `sb_secret`-Schlüssel.

### 15.5 Vorher einmal trocken prüfen

Im SQL Editor auslesen, wer eine Mail bekäme:

```sql
select r.user_id, u.email, r.data->>'vorname' as vorname
from public.records r join auth.users u on u.id = r.user_id
where r.data->>'mailOk' = 'true'
  and not (r.data->'exp' ? '2026-6');   -- 2026-6 = Juli 2026, Monat ab 0 gezählt
```

**Probelauf ohne Versand** (seit 25.12.2026), im SQL Editor:

```sql
select net.http_post(
  url     := 'https://kzduwbmiytusvlbotrrr.supabase.co/functions/v1/monatsmail',
  headers := jsonb_build_object('Content-Type', 'application/json',
               'x-moji-lauf', (select decrypted_secret from vault.decrypted_secrets
                                where name = 'monatsmail_aufruf')),
  body    := '{"probe": true}'::jsonb,
  timeout_milliseconds := 60000);
-- ein paar Sekunden später:
select status_code, content from net._http_response order by id desc limit 1;
```

Er geht alle Profile durch, verschickt nichts und schreibt nichts ins `mail_log`. Im Bericht
steht `wuerdeSenden` und ob die Funktion mit dem neuen Schlüssel arbeitet (`schluessel: neu`).
**Ohne `probe` gehen echte Mails hinaus.** Ein zweiter Aufruf im selben Monat schickt nichts
mehr — dafür ist `mail_log` da.

**Antworten der Funktion beim Prüfen:**

| Antwort | Bedeutung |
|---|---|
| `401 nein` | Aufruf ohne das Kennwort aus dem Vault — Sperre greift, Code läuft |
| `500 SUPABASE_SERVICE_ROLE_KEY nicht verfuegbar` | Dienstschlüssel fehlt in der Umgebung |
| `500 RESEND_API_KEY fehlt` | Secret nicht gesetzt |
| `200` mit Bericht | alles in Ordnung |

### 15.6 Prüfstand vom 5. August 2026

Testlauf über denselben Befehl, den der Zeitplan ausführt:

```
{ "monat": "Juli", "lauf": "2026-07", "gesendet": 0, "uebersprungen": 6, "fehler": [] }
```

Status 200, keine Mail verschickt — richtig, denn **bei allen bestehenden Konten fehlt `mailOk`
im Profil**. Die Profile wurden gespeichert, bevor es die Einwilligung gab; die Funktion
überspringt alles, was nicht ausdrücklich `true` ist.

**Daraus folgt:** die fünf bestehenden Nutzer bekommen nichts, bis sie im Profilmenü
*Monats-Erinnerung* selbst einschalten. Die Frage auf dem Weg sehen nur neue Konten.

### 15.7 Die einmalige Frage für bestehende Konten *(erledigt, September 2026)*

Genau dafür gibt es jetzt die Ansicht `v-erinask`. Sie erscheint **einmal** nach dem Anmelden
und fragt geradeheraus, ob MOJI am Monatsersten erinnern soll — zwei gleichwertige Knöpfe,
*Ja, gern* und *Nein, danke*. Kein kleiner Textlink für das Nein: bei einer
Einwilligung wäre das schief.

Möglich wird das durch ein zweites Feld im Profil, **`mailGefragt`**. Ohne es wäre
`mailOk = false` doppeldeutig — „nein gesagt" und „nie gefragt" sähen gleich aus. Gesetzt wird
es an vier Stellen: im Funnel, bei den beiden Knöpfen der neuen Ansicht und beim Umschalter im
Profilmenü. Wer den Punkt also selbst gefunden hat, wird nicht mehr gefragt.

Die Frage erscheint nur, wenn **alle vier** Bedingungen zutreffen — nachzulesen in
`erinFrageNoetig()`:

| Bedingung | Warum |
|---|---|
| `CLOUD_ON` und `UID` | ohne Konto gibt es niemanden zu erinnern |
| `MAIL` bekannt | ohne Adresse ginge die Mail nirgendwohin |
| `mailGefragt` nicht `true` | jeder wird genau einmal gefragt |
| `mailOk` nicht `true` | wer schon zugestimmt hat, wird nicht behelligt |

Die Antwort steht im Profil, nicht im Gerätespeicher — anders als beim Passkey, wo die
Ablehnung unter `maru.pkask.<UID>` lokal liegt. Grund: Safari räumt den Gerätespeicher nach
sieben Tagen ohne Besuch ab, die Frage käme sonst wieder. So gilt sie auf allen Geräten
derselben Person.

Eingehängt ist sie hinter `askPasskey()` an zwei der drei Stellen im Anmeldefluss. Der dritte
Aufruf führt in den Funnel — der fragt selbst. **Offline wird nicht gefragt**, weil die Antwort
nicht hochkäme und der Zeitplan nur die Cloud liest.

Dazu liegt im Postfach die Nachricht `erinnerung-2026-09` zum Nachschlagen.

### 15.8 Wie die Erinnerung abgeschaltet wird

Profilmenü → **Monats-Erinnerung**. Der Punkt zeigt *ein · per E-Mail an …* oder *aus* und
schreibt `mailOk` ins Profil; die Funktion überspringt beim nächsten Lauf alle mit `false`.
Neue Konten werden auf dem Weg gefragt (seit 25.12.2026 ohne Voreinstellung) — es gilt nur, was
ausdrücklich mit *Ja, gern* beantwortet wurde.

---

## 16 · Mitarbeiter aufnehmen und Konten verwalten

**Seit 25.12.2026 braucht es einen Einladungscode** (Marcos Wahl). Jede Person tippt ihre
Adresse in die App, bekommt Link und Code per Mail, und beim allerersten Mal fragt MOJI nach dem
Einladungscode des Teams. Danach läuft der Funnel. Bestehende Profile werden nie gefragt.

**Code ansehen oder ändern:** Supabase → **Table Editor** → `firmen` → Spalte `code`. Genau acht
Zeichen, nur Großbuchstaben und Ziffern (seit dem 25.12.2026 auch I, O, 0 und 1, damit ein
eigener, merkbarer Code möglich ist). Ein neuer Code gilt sofort; wer schon dabei ist, bleibt
dabei. Der Code steht nicht im Repo — das ist öffentlich.

| Tabelle | Wozu |
|---|---|
| `firmen` | je Firma ein Einladungscode |
| `zugang` | wer zu welcher Firma gehört; die einzige Quelle für `meine_firma()` |
| `zugang_versuche` | falsche Codes; nach zehn in einer Stunde ist eine Stunde Pause |

Alle drei sind von außen nicht lesbar. Hinein führt nur `firma_beitreten(code)`. Vorher wurde
jedes neue Konto von selbst Mitglied und sah Vornamen, Filialen und „zuletzt online“ aller.

**Jemand verlässt das Team:** die Zeilen der Person in `zugang` und `mitglieder` löschen. Sie
sieht dann das Team nicht mehr, ihre eigenen Aufzeichnungen aber weiterhin.

**Konten löschen:** **Authentication** → **Users** → Zeile → *Delete user*. Alle Fremdschlüssel
auf `auth.users` stehen auf `cascade`, Profil und Passkeys gehen also mit. Vorher prüfen:

```sql
select u.email, r.user_id is not null as hat_profil
from auth.users u left join public.records r on r.user_id = u.id
order by u.created_at;
```

---

# Anhang

## 17 · Dateien im Projekt

Stand 14. September 2026, gegen `git ls-files` geprüft.

**Die App**

| Datei | Wofür |
|---|---|
| `index.html` | die ganze App: Aufbau, Gestaltung, Logik |
| `manifest.webmanifest` | Name und Symbol am Startbildschirm |
| `icon-180.png`, `icon-512.png` | ebendieses Symbol, zwei Größen |
| `av-1.webp` … `av-116.webp` | die 116 Profilbilder |
| `firma-miller.png` | Logo Miller Optik, in der Ansicht *Meine Firma* im Profilmenü |
| `schwein-troete.png` | Schwein mit Tröte, Zeichnung von Marco. Kam bis 26.12.2026, wenn jemand das Löschen des Profils abbrach. **Derzeit nicht verwendet**, siehe [Profil löschen](#profil-löschen-und-der-abschied-26-dezember-2026) |
| `moji-bricolage*.woff2`, `moji-jakarta*.woff2`, `moji-caveat*.woff2` | die drei Schriften, selbst gehostet |

**Veröffentlichen**

| Datei | Wofür |
|---|---|
| `website/` | die Website: `index.html`, `stil.css` (auch für Impressum und Datenschutz), der Film quer und hoch samt Standbildern, die Clips der Karten (`karten/`), das Logo (`moji.webp`), Vorschaubild für geteilte Links |
| `impressum/`, `datenschutz/` | die zwei Rechtsseiten |
| `film/` | womit Film und Karten gebaut werden, mit eigener Anleitung. `film/arbeit/` ist Zwischenablage und nicht im Repo |
| `bibliothek/` | supabase-js, jsPDF und pdf.js in fester Fassung, mit ihren Lizenzen (Abschnitt 7) |
| `CNAME` | `moji-app.at` für GitHub Pages |
| `.nojekyll` | leer, schaltet die Jekyll-Verarbeitung bei Pages ab |
| `.gitignore` | hält `.DS_Store` und Arbeitsdateien aus dem Repo |

**Monats-Erinnerung**

| Datei | Wofür |
|---|---|
| `monatsmail.ts` | Code der Edge Function |
| `monatsmail.sql` | Tabelle `mail_log` und Zeitplan dazu |
| `monatsmail-deploy.sh` | veröffentlicht die Function vom Rechner aus |
| `sicherung.sh` | verschlüsselte Sicherung aller Daten auf den Mac (Abschnitt 7) |
| `supabase/config.toml` | bindet den Ordner an das Supabase-Projekt |
| `moji-mail-wortmarke.png` | Alte Wortmarke (weiß auf Nachtblau) der Mailvorlagen bis 27.09.2026. Keine aktuelle Vorlage nutzt sie mehr — liegen lassen, sonst fehlt das Bild in alten Mails, die noch in den Postfächern liegen |
| `mail/alt/` | Die beiden Supabase-Vorlagen, wie sie bis 27.09.2026 eingetragen waren |
| `moji-mail-wort-tinte.png`, `moji-mail-wort-hell.png` | Wortmarke der Mails, dunkel für hell und hell für die dunkle Fassung. Aus `LOGO_WORD_TINTE` / `LOGO_WORD` in `index.html` |
| `mail/anmeldung.html`, `mail/registrierung.html` | Die beiden Supabase-Mailvorlagen (Abschnitt 13) |
| `mail-av/av-1.jpg` … `av-116.jpg` | Die Profilbilder quadratisch als JPEG (120 px, Ausschnitt wie in der App) für die Bubble-Tea-Liste der Monats-Erinnerung — Outlook zeigt kein WebP. Kommen neue Bilder dazu: hier nachziehen und `AV_MAX` in `monatsmail.ts` hochsetzen |
| `mail-tee.png` | Der Becher in der Bubble-Tea-Karte der Erinnerung, aus `tee-1.webp` |

**Post ans Büro**

| Datei | Wofür |
|---|---|
| `buero-post.ts` | Code der Edge Function |
| `buero-post-deploy.sh` | veröffentlicht sie vom Rechner aus |
| `supabase/migrations/20261225230000_buero_post.sql` | Empfänger je Firma, Bremse, Versandbuch |

**Testreihen**

| Datei | Wofür |
|---|---|
| `tests/alle.js` | startet alle 19 Reihen und fasst zusammen. `node tests/alle.js` prüft `index.html`, mit einem Pfad als Argument eine andere Fassung |
| `tests/test-rhythmus.js` | Wochenrhythmus über Jahre mit 53 Kalenderwochen |
| `tests/test-dienstzeiten.js` | Dienstzeiten mit Datum, `schedAlt` und `schedFuer()` |
| `tests/test-erinnerung.js` | die einmalige Frage nach der Monats-Erinnerung, dazu das Postfach: Liste, Brief, die Post zur Beta |
| `tests/test-einstieg.js` | Einstieg, die zwei Blätter, die 60-Sekunden-Sperre, der Weg samt Arbeitszeiten und jedem Turnus, dazu die Weiche je Gerät und die Website |
| `tests/test-serie.js` | Serien erkennen, fragen, wegfliegen lassen |
| `tests/test-export.js` | Exportseite — und die PDF-Seite selbst, mit echtem jsPDF |
| `tests/test-buero.js` | Post ans Büro: die Function mit nachgestelltem Server, Brief, Bremse, nichts Privates im Repo |
| `tests/test-vorspann.js` | Vorspann, Übergabe an den Gruß, Anlauf der Kopfleiste |
| `tests/test-menue.js` | Profilmenü, Wischgeste, Fassungswechsel |
| `tests/test-popups.js` | alle Pop-ups: eine Form, ein Weg auf und zu, Kreuz, Grund und Escape, Meldungen |
| `tests/test-kalender.js` | die Kalenderseite: Kopf, Tage, Heute, Monatsübersicht, Platz auf dem Schirm, neu laden, das Osterei |
| `tests/test-geraet.js` | was am Gerät bleibt: Abmelden, lokales Profil, feste Bibliotheken, Sicherheitsregel |
| `tests/test-team.js` | Meine Firma: vorladen, auffrischen, Bubble Tea senden, ohne Netz, Abmelden |
| `package.json`, `package-lock.json` | **nur für die Testreihen.** Die App braucht davon nichts. `jsdom` und `jspdf` sind auf feste Fassungen genagelt, damit ein `npm install` überall dasselbe holt |

**Dokumentation**

| Datei | Wofür |
|---|---|
| `README.md` | diese Datei, das Gedächtnis des Projekts |

Profilbilder haben ihre eigene Fassung: `AV_STAND` in `index.html` hochsetzen, sonst zeigen
Geräte die alten Bilder aus dem Zwischenspeicher.

> **Was hier früher stand und nicht stimmte:** `moji-favicon.svg`, `moji-wortmarke-*.svg` und
> `moji-icon-marke.svg` liegen nicht im Repo und werden auch nirgends aufgerufen — die Marke
> steckt als SVG direkt in `index.html`. Ebenso fehlen `mail-anmeldung.html` und
> `mail-registrierung.html`: die Mailvorlagen sind in Supabase eingetragen, hier liegt keine
> Kopie davon. Wer sie im Repo haben will, muss sie aus dem Dashboard herausholen
> (→ [Abschnitt 13](#13--mailvorlagen-und-code-erledigt)).

---

## 18 · Offene Punkte

Durchgesehen am 14. September 2026. Was nachprüfbar war, wurde nachgeprüft — bei jedem Punkt
steht, woran man das erkennt.

### Zu tun, mit Priorität

**1 · Nachschauen, ob die Frage angekommen ist.**
Die einmalige Frage nach der Monats-Erinnerung ist gebaut und seit 13. September live
(→ Abschnitt 15.7). Sie greift aber erst, wenn die fünf bestehenden Nutzer die App das nächste
Mal öffnen. Mit der Abfrage aus 15.5 lässt sich zählen, wer inzwischen zugestimmt hat — erst
danach ist der Punkt wirklich erledigt.

**2 · Das Gmail-App-Passwort löschen.** Es wird nicht mehr gebraucht. Die alten
Supabase-Schlüssel (`anon`, `service_role`) hat Marco am 25.12.2026 abgeschaltet und das
*Legacy JWT secret* widerrufen. Nicht wieder einschalten: MOJI läuft vollständig mit den neuen
(→ Abschnitt 15.4).

**2b · Handgriffe aus der Sicherheitsprüfung** *(erledigt am 25.12.2026)*. Die neue
Registrierungsmail ist eingetragen (→ Abschnitt 13). Das Kennwort der Sicherung liegt im
Schlüsselbund und in Marcos App *Passwörter*, beide Male als *MOJI Sicherung*.

**2c · Git-Geschichte umschreiben** (Marcos Entscheidung vom 25.12.2026): private Mailadressen aus
einer alten Migration entfernen. Aus der aktuellen Fassung sind sie heraus. Erst machen, wenn kein
anderer Arbeitszweig mehr auf der alten Geschichte steht, sonst kommen sie mit dem nächsten Push
zurück. An einer Kopie geprobt: nur diese Datei ändert sich, 64 Commits bekommen neue Nummern.
Danach GitHub-Support bitten, die alten Stände (auch `refs/pull/1/head`) zu löschen.

**3 · Aufräumen in Resend.** Die zwei alten Schlüssel **„MARU SMTP"** und
**„MARU Anmeldemails"** löschen — sie hängen an `studiomaru.at` und funktionieren nicht mehr.
Der Schlüssel **„simply"** (Full access) wird ebenfalls nicht gebraucht.

**4 · Die alte GitHub-Rückkehradresse** in Supabase entfernen. Der Umzug ist über einen Monat
her; wer noch einen alten Anmeldelink im Postfach liegen hat, wird ihn nicht mehr brauchen.

### Erledigt seit der letzten Durchsicht

- ~~**Der Weg auf den Home-Bildschirm fehlt am Handy**~~ — steht seit dem 25. Dezember 2026 im
  Profilmenü unter *MOJI als App*
- ~~**Einmaliger Hinweis in der App** für die Monats-Erinnerung~~ — gebaut und live,
  → Abschnitt 15.7. Es bleibt nur das Nachzählen, siehe Punkt 1
- ~~**Alter MX-Eintrag** auf der Wurzel von `moji-app.at`~~ — ist weg.
  `dig +short MX moji-app.at` antwortet leer, während `dig +short MX send.moji-app.at`
  weiterhin `feedback-smtp.eu-west-1.amazonses.com` liefert. Der Versand über Resend
  ist also unberührt
- ~~**Dateiliste in Abschnitt 17**~~ — gegen `git ls-files` richtiggestellt
- ~~**`EINRICHTUNG.md`**~~ — gelöscht, ihr Inhalt steht seit längerem in Abschnitt 11 bis 16
- ~~**Dienstzeiten mit Datum versehen**~~ — gebaut und live. `schedAlt` im Profil,
  `schedFuer()` beim Rechnen, Frage beim Speichern und ein Verlauf zum Nachsehen.
  Einzelheiten in [Abschnitt 3](#3--rechnen), Unterabschnitt *Dienstzeiten mit Datum*
- ~~**Schriften ins Repo holen**~~ — erledigt. Bricolage, Plus Jakarta und Caveat liegen als
  `.woff2` neben `index.html`, der Google-Link ist raus. Nachgemessen: **null** Anfragen an
  fonts.googleapis.com beim Laden der Seite
- ~~**Einstieg und Funnel**~~ — neu gebaut am 14. September 2026, siehe
  [Abschnitt 2](#2--anmelden) und 19.4
- ~~**Passkey-Hinweis nannte die alte Adresse**~~ — `pkText()` sagte bei einem
  `InvalidStateError`, man solle den Schlüsselbund-Eintrag für `marcoreimair1.github.io`
  löschen. Die RP ID ist aber `moji-app.at`, und genau dafür meldet das Gerät „habe ich schon" —
  der Hinweis schickte Leute zum falschen Eintrag. Steht jetzt auf `location.hostname` statt
  auf einer festen Adresse, kann beim nächsten Umzug also nicht wieder veralten

### Kein Handlungsbedarf, nur zum Wissen

- **Antworten empfangen** ist nicht eingerichtet und derzeit auch nicht nötig — Reply-To zeigt
  auf eine echte Adresse. Falls doch: GoDaddy kann Mail an `moji-app.at` auf ein bestehendes
  Postfach weiterleiten
- **`studiomaru.at`** kann über Resend nicht mehr senden, weil der Gratis-Plan nur eine Domain
  erlaubt. Wird das gebraucht, braucht es den Pro-Plan ($20/Monat) oder ein zweites Resend-Konto
- **Noch nicht gebaut:** die Versionierung mit Vorschau-Datei aus Abschnitt 19.4. Seit der
  Arbeitsordner am Rechner hängt, ließe sich das leichter bauen als früher — ein Branch neben
  `main` täte im Zweifel dasselbe, ganz ohne zweite Datei

---

## 19 · Übergabe an einen anderen Rechner oder Account

Alles, was zählt, liegt im Repo und in den beiden Diensten — nichts hängt an einem bestimmten
Rechner oder Claude-Konto. Ein Gesprächsverlauf zieht dagegen nicht mit um: Diese Datei ist das
Gedächtnis des Projekts, zusammen mit den Kommentaren im Code.

### 19.1 Was wo liegt

| Was | Wo | Hängt am Konto? |
|---|---|---|
| App, Dokumentation, Bilder, Mailvorlagen, Edge Function | GitHub `marcoreimair1/MOJI-APP` | GitHub-Login |
| Arbeitsordner auf Marcos Mac | `~/STUDIO-MARU/MARU-Dev/MOJI-APP` (seit 28. Oktober 2026, vorher `~/MOJI-APP`) | — |
| Live-Seite | GitHub Pages → `moji-app.at` | — |
| Profile, Anmeldung, Passkeys, Monatsmail-Zeitplan | Supabase-Projekt `kzduwbmiytusvlbotrrr` (Frankfurt) | Supabase-Login |
| Domain und DNS | GoDaddy | GoDaddy-Login |
| Mailversand | Resend, Absender `no-reply@moji-app.at` | Resend-Login |

### 19.2 In fünf Schritten umziehen

1. Repo auf den Rechner holen:
   `git clone https://github.com/marcoreimair1/MOJI-APP.git ~/STUDIO-MARU/MARU-Dev/MOJI-APP`
2. Diesen Ordner im neuen Account als Arbeitsordner verbinden
3. Im Browserprofil einmal bei GitHub und Supabase anmelden
4. **Empfohlen:** `git` lokal mit SSH-Schlüssel oder Zugriffstoken einrichten. Dann geht
   Veröffentlichen über `git commit` und `git push` statt über die Weboberfläche — das ist
   schneller und übersteht auch die Tage, an denen GitHub beim Hochladen zickt
5. Diese Datei von vorne lesen; Abschnitt 8 erklärt das Veröffentlichen, 17 die Dateien

### 19.3 Wie gearbeitet wird

- **Eine Datei.** `index.html` enthält Aufbau, Gestaltung und Logik. Kein Build, kein Paketmanager
- **`APP_STAND`** ganz oben im Skriptblock wird bei jeder Veröffentlichung hochgezählt
  (Format `JJJJ-MM-TT-hhmm`). Die Kachel im Kalender vergleicht ihn mit der Datei auf dem Server
- **Vor jeder Veröffentlichung:** den Skriptblock aus der Datei ziehen und mit `node --check`
  prüfen, dann `npm test`. Beim ersten Mal auf einem Rechner vorher einmal `npm install` —
  das holt `jsdom` und `jspdf`, die die Reihen brauchen
- **Nach jeder Veröffentlichung** dieselben Reihen gegen die Datei laufen lassen, die
  `moji-app.at` wirklich ausliefert:

  ```
  curl -s -H 'Cache-Control: no-cache' "https://moji-app.at/?v=$(date +%s)" -o /tmp/live.html
  diff -q index.html /tmp/live.html && node tests/alle.js /tmp/live.html
  ```

  Das ist nicht übervorsichtig. Genau daran ist im September 2026 eine Korrektur verloren
  gegangen, die hier als erledigt stand und im Code nie ankam — siehe 19.4, *Wochenrhythmus*
- **Die acht Reihen liegen seit 14. September 2026 im Repo**, unter `tests/`. Davor wurden sie
  je Sitzung neu geschrieben und waren danach weg. Jede lädt `index.html` in jsdom, führt die
  echte App aus, spielt Bedienschritte durch und prüft Zustände — 323 Prüfungen, rund 25
  Sekunden. Was jsdom nicht kann (Layout rechnen, Animationen abspielen), prüfen sie am
  Quelltext; die Maße dazu stehen im jeweiligen Commit nachgemessen
- **Sichtprüfung nur abgemeldet.** Nie App-Code in einer angemeldeten Sitzung ausführen:
  `save()` schreibt sonst in das echte Profil. Erst prüfen, dass `UID === null` ist

### 19.4 Woran gerade gearbeitet wurde

- **Der Hinweis zum Dienstgeber wandert zum Dienstgeber** (15. September 2026): Als eigener
  Kasten saß er zwischen den Angaben und den Getränken und trennte beides. Jetzt ist er die
  Unterzeile von *Arbeitsort*; die fünf Zeilen wiegen gleich schwer. 766 Prüfungen

- **Die Marke des Dienstgebers, und was ein Bubble Tea ist** (15. September 2026): Die
  Wortmarke ist aus der Vorlage geschnitten und sitzt als breite Platte in der Kachel; im
  Profilmenü steht sie statt des gezeichneten Hauses. In den Details der Kachel stehen jetzt
  alle zehn Getränke mit Namen und Schwelle. 763 Prüfungen

- **Herzen, Rangfarben und ein halb roter Punkt** (15. September 2026): Der Bildrahmen trägt
  die Farbe der MOJI-Stufe, das geteilte Level ist schmaler und hat ein Herz daneben, mit dem
  man Lieblingsleute nach oben holt. Wer einen Bubble Tea geschickt hat, steht noch weiter
  oben und trägt den violetten Ton — bis zurückgeschickt ist. Der Punkt am Profilbild zählt
  Nachrichten und Tees zusammen und wird halb rot, halb violett, wenn beides da ist. Dazu
  lief die Firmenansicht 6 px über den Schirm hinaus: `.msek` brachte aus dem Menü
  `margin:26px 20px` mit und gewann als spätere Regel. 754 Prüfungen

- **Alle bestehenden Konten sind im Team** (15. September 2026): Ein Auslöser an `records`
  zieht die öffentliche Zeile bei jedem Sichern nach, und ein einmaliger Nachzug hat alles
  geholt, was schon da war. Der Auslöser fängt jeden Fehler ab — er darf das Sichern der
  Arbeitszeit nie verhindern. 736 Prüfungen

- **Die Namen standen unsichtbar auf der Teamkarte** (15. September 2026): Sie hieß `.mk` wie
  die Mitarbeiterkarte im Menü, und deren spätere Regel setzt fast weiße Schrift. Umbenannt
  auf `tm-`, mit zwei Prüfungen dagegen. 731 Prüfungen

- **Die Leseregel fragte sich selbst ab** (15. September 2026): `mitglieder` blieb leer, auch
  die eigene Zeile — die Policy las in ihrer eigenen Bedingung aus derselben Tabelle. Jetzt
  über `meine_firma()` mit `security definer`, und sich selbst sieht man immer. Dazu: die
  Ansicht zeigt Ladefehler als Fehler an, statt sie als leere Liste auszugeben — genau das
  hatte den Fehler verdeckt. 728 Prüfungen

- **Meine Firma wird zum Team** (15. September 2026): Vorschaukachel zum Aufklappen, darunter
  alle Mitglieder alphabetisch mit Bild, Filiale, MOJI-Stufe und dem geteilten Bubble-Tea-Level.
  Zwei neue Tabellen (`mitglieder`, `tee`) und drei Funktionen in Supabase, die Tagesregel hält
  der Server. Die zehn Becher sind aus der Vorlage freigestellt. 723 Prüfungen — **die Runde
  zur Datenbank ist dabei nicht geprüft**, dafür bräuchte es ein angemeldetes Konto.

- **Das Profilbild im Willkommensgruß bleibt eckig** (15. September 2026): Am Funnelende wurde
  es rund und war damit das einzige runde Profilbild der App — im Gruß, am Geburtstag und im
  Menü steht es als weiches Viereck. Der Reif darum ist jetzt ein `<rect>` mit derselben Ecke
  statt eines Kreises. 694 Prüfungen

- **Hilfe zur Wochenfrage** (15. September 2026): Unter den vier Knöpfen steht jetzt
  *Ich brauche Hilfe bei dieser Frage*; ein Tipp klappt vier Karten auf — je Zahl Bedeutung,
  Beispiel und Wiederholung, in der Farbe, die diese Woche später im Kalender trägt.
  690 Prüfungen

- **Ein Anlegen darf nichts wegnehmen** (14. September 2026): `pkAdd()` löschte bei
  „gibt es schon" alle Passkeys des Kontos und legte neu an — brach der zweite Versuch ab,
  blieb keiner übrig. Die stille Variante ist entfallen, aufgeräumt wird nur noch über
  `pkErneuern()` im Profilmenü. Dazu fragt `askPasskey()` nicht mehr, wenn der Stand gar nicht
  abrufbar war: `null` heißt „unbekannt", nicht „keiner da". Sechs neue Prüfungen, darunter
  drei am laufenden Ablauf — dafür hat `test-einstieg.js` jetzt einen asynchronen Abschnitt.
  679 Prüfungen

- **Das Osterei kommt auch von selbst** (14. September 2026): Das erste Mal nach 1 bis 2½
  Minuten, danach zwischen 4 und 9, jedes Mal neu gewürfelt — und nur, wenn der Schriftzug
  wirklich zu sehen ist (`eiFrei()`). 673 Prüfungen

- **Postfach als Liste, und MOJI stellt sich vor** (14. September 2026): Jede Nachricht stand
  bisher sofort in voller Länge da, und ob eine gelesen war, sah man kaum. Jetzt eine Zeile je
  Nachricht, angetippt klappt sie auf und gilt damit als gelesen; ungelesen trägt eine
  **NEU**-Pille, gelesen einen Haken. Dazu die neue Nachricht *Hallo, ich bin MOJI* mit Bild,
  die in einfacher Sprache durch das Umbranden und die neuen Funktionen führt. 659 Prüfungen

- **Ein Tag Datumsdrift korrigiert** (14. September 2026): In dieser Sitzung sind die
  Änderungsvermerke über Mitternacht auf den 15. gerutscht, obwohl es der 14. war. In README,
  Code-Kommentaren und Tests zurückgesetzt.

- **Neues Warten nach dem Signieren** (14. September 2026): Statt des Glases, das sich mit Bier
  füllte, steht jetzt das freigestellte Männchen in einem Ring, der sich um es schließt, mit
  einem Lichtband darüber und dem Satz *Deine Arbeitszeit wird geschrieben …*. Gleiche Dauer
  wie vorher; gespeichert wird erst, wenn der Ring geschlossen ist. Glas, Wellen, Blasen und
  das *Prost!* sind ersatzlos entfallen. 641 Prüfungen

- **Hohe Unterschriften kamen winzig heraus** (14. September 2026): Bei kleinem Seitenverhältnis
  hängt die Breite an der Höhe — mit einer festen Höhe von 8 mm wurde eine schmale, hohe
  Unterschrift nur 10 mm breit. Die Höhe rechnet das Blatt jetzt selbst aus (9–15 mm, je
  nachdem wie lang die Tabelle des Monats ist), und die Leiste richtet sich nach der
  Unterschrift statt umgekehrt (46–68 mm). Mit drei Seitenverhältnissen nachgestellt und die
  PDFs angesehen. 627 Prüfungen

- **Die Unterschrift war zu klein geraten** (14. September 2026): Die Leiste zu kürzen war
  richtig, die Unterschrift mitzukürzen nicht — 8 mm über einer 62-mm-Linie sah verloren aus.
  Jetzt nutzt sie die volle Höhe zwischen Erklärzeile und Leiste (11,5 mm, bis 56 mm breit).
  Dafür ist der Fuß zwei Millimeter tiefer gerückt und die Erklärung einen halben herauf.
  626 Prüfungen

- **Drei Korrekturen am Unterschreiben** (14. September 2026): Die Leiste im PDF war 86 mm lang
  und die Unterschrift bis 15 mm hoch — jetzt 62 und 8, das liest sich als Unterschrift und
  nicht als Formularfeld. Der Vermerk *Elektronisch unterschrieben in der MOJI App* stand
  rechtsbündig am Blattrand und gehörte dort zu nichts; er steht jetzt unter der Leiste. Über
  der Kachel steht **Unterschrift** in der Markenfarbe, und im Dunkeln ist das Blatt ein
  ruhiger Papierton statt grellem Weiß. 626 Prüfungen

- **Unterschreiben vor dem Export** (14. September 2026): *PDF erstellen* macht die ganze Kachel
  zum weißen Blatt mit einer hellgrauen Linie; unten wird aus *Kalender* und *Export* ein
  breiter Knopf **Signieren**. Der Strich wandert als zugeschnittenes PNG ins PDF — auf alle
  Seiten eines Exports, seitenverhältnisgetreu, mit dem Vermerk *Elektronisch unterschrieben in
  der MOJI App* daneben. Gespeichert wird er nicht: beim nächsten Export wird neu gefragt.
  617 Prüfungen

- **Räder für die Stände, neue Oberfläche für den Anspruch** (14. September 2026):
  Zeitausgleich und Urlaubstage werden am Rad gestellt statt mit +/− — Viertelstunden und
  halbe Tage, dieselbe Walze wie im Assistenten. Dafür ist `radBau()` in `radKern()` (beliebige
  Beschriftungen) und die zwei Sonderfälle `radBau()` für Uhrzeiten und `radZahl()` für Zahlen
  zerlegt. Beide Flächen und der Urlaubsanspruch tragen jetzt das Schloss von der
  Dienstzeiten-Seite. Und das Blatt der Anmeldung fährt in 0,34 s statt 0,46 s herauf, mit der
  Kurve einer Karte statt des Expo — der Fokus muss in der Geste sitzen, sonst bleibt die
  Tastatur am iPhone unten, und die braucht rund eine Drittelsekunde. 599 Prüfungen

- **Dienstzeiten: Zurück-Knopf und ein Schloss** (14. September 2026): Die Seite hatte keinen
  sichtbaren Weg zurück — nur die Wischgeste — und ließ sich sofort verstellen. Jetzt dieselbe
  Kopfzeile wie im Assistenten und ein Schalter *Bearbeiten*, der die Seite verschlossen hält:
  lesbar, aber taub, und ohne Leiste zum Speichern. Ein Tipp ins Gesperrte wackelt am Schloss,
  statt nichts zu tun. Augenbraue, Displayüberschrift und Fließtext sind entfallen, die zwei
  Knöpfe unten tragen `.einb prim` / `.einb zweit` wie die neuen Bildschirme. 578 Prüfungen

- **Face ID jetzt einrichten** (14. September 2026): Die Nachfrage nach dem Code-Login
  (`#v-pkask`) stand noch im alten Seitengerüst und sprach von *Passkey*. Jetzt dieselbe
  Bauform wie der Einstieg — ganze Fläche, keine Kopfleiste, unten derselbe Kasten mit
  `.einb prim` und `.einb zweit`. Sieben neue Prüfungen, darunter eine, dass das Wort
  *Passkey* dort nicht zurückkommt. 563 Prüfungen

- **Vorspann kürzer, Assistent langsamer** (14. September 2026): Zwei Tempi in
  entgegengesetzte Richtungen. Der Vorspann stand 4,4 s (angemeldet) bzw. 5,4 s und las sich als
  Hänger — jetzt 2,45 s und 2,95 s, das Zeichen kommt nach 0,82 s statt 1,45 s, der Glanz
  wandert in 1,4 s statt 1,9 s. Das Ausblenden bleibt bei 1,1 s: dort ist die App schon
  sichtbar, gewartet wird da nicht. Im Assistenten umgekehrt alles ruhiger: ein Zeichen alle
  32 ms statt 22, die Sprechblase wächst in 0,55 s statt 0,34, die Kacheln kommen in 0,78 s mit
  75 ms Versatz statt 0,5 s mit 45, MOJIs Auftritt dauert 0,95 s statt 0,62, sein Wippen 1,6 s
  statt 1,15. 556 Prüfungen

- **Der Assistent laeuft ruhiger** (14. September 2026): Vier Stellen, an denen es geruckelt hat.
  Geschrieben wird jetzt im Bildtakt statt mit einem Zeitgeber je Zeichen — 22 ms gehen in 16,7 ms
  nicht auf, also kamen mal eines, mal zwei Zeichen je Bild. Die Sprechblase misst ihre Endhöhe,
  bevor das erste Zeichen steht, und wächst einmal weich, statt beim Zeilenumbruch mitten im Wort
  zu springen. Kachelreihen kommen nacheinander herein (`zaKachel`, 45 ms Versatz) statt als Block.
  Und die Räder werden gestellt, während die Einblendung noch läuft — `raederRichten()` erledigt
  das jetzt im selben Zug wie das Einhängen, im Funnel wie im Profilmenü. Dazu ein Auftritt für
  MOJI beim Öffnen. 553 Prüfungen

- **04:00 im wieder eingeschalteten Abschnitt** (14. September 2026): Wer den Nachmittag an einem
  Tag abschaltete, fand ihn am nächsten Tag beim Einschalten auf *04:00* — dem ersten Radeintrag.
  Ein ausgeblendeter Abschnitt hat keinen Kasten, und was keinen Kasten hat, lässt sich nicht
  scrollen: `scrollTop` blieb 0. Das Rad kennt jetzt `_neu()` und richtet sich beim Einblenden
  neu — einmal sofort, dann noch einmal über `requestAnimationFrame`, denn im Hintergrund kommt
  das gar nicht. Wer einen Abschnitt einschaltet, der nie Zeiten hatte, bekommt die Vorgabe;
  bloßes Ansehen schreibt weiterhin nichts. 544 Prüfungen

- **MOJI bewegt sich beim Reden** (14. September 2026): Während getippt wird, wippt er leise mit
  (`.spricht`), und jeder dritte Satz bekommt einen größeren Akzent — abwechselnd ein Nicken und
  ein Hüpfer. Gezählt statt gewürfelt, sonst käme beides zweimal hintereinander oder minutenlang
  gar nicht. Die Bewegung sitzt auf der Hülle `.za-bild`, damit sie dem Wackeln aus `eiWackel`
  nicht in die Quere kommt

- **Eine Zeile über den Wochenknöpfen** (14. September 2026): Die Frage *Arbeitest du jede Woche
  gleich?* sagte nicht, dass die vier Knöpfe darunter eine Antwort sind. Jetzt steht dazwischen
  *Wähle aus, in welchem Wochen-Intervall du arbeitest:* (`.za-vor`). 534 Prüfungen

- **Dienstzeiten bearbeiten, neu** (14. September 2026): Das Profilmenü zeigt jetzt eine
  kompakte Tagesliste statt des alten Formulars; angetippt klappt ein Tag auf und trägt dieselben
  Abschnitte und Räder wie der Assistent. Die zwei Schlösser sind weg, hinauswischen geht wie im
  Menü und fragt bei Änderungen nach. `renderSched()`, `openTime()`, `schlossHtml()` und das
  Zeit-Popover sind ersatzlos entfallen — rund 300 Zeilen. 80 Prüfungen in der Menü-Reihe, alle
  neun zusammen 532

- **Zeit-Assistent: Punkte, Tempo, leere Kopfzeile** (14. September 2026): Ein Satz, der
  weitergeht, endet auf Punkte und der nächste fängt damit an; geschrieben wird ein Zeichen alle
  22 ms statt zwei; und oben steht nur noch *Zurück* — am Anfang und am Ende gar nichts

- **Zeit-Assistent: sechs Korrekturen vom Gerät** (14. September 2026): Die Tagesfrage nennt jetzt
  die Kalenderwoche und meint damit eine Woche; gewählte Tage bekommen einen grünen Rand im Grün
  der Kugel statt einer Füllung; die Räder lassen sich nur noch senkrecht ziehen und schreiben
  keine falsche Zeit mehr in den Plan (04:00 am iPhone, siehe Abschnitt 2); Vorgabe 08:00–12:00
  und 13:00–17:00, jeder weitere Tag übernimmt vom Tag davor; die Stunden stehen bündig rechts an
  jeder Kachel; die Summe darunter kommt ohne Emoji aus. 158 Prüfungen in der Einstiegs-Reihe,
  alle neun zusammen 503

- **Zeit-Assistent nachgezogen** (14. September 2026): Das *weiter* sitzt jetzt unter der Blase
  statt darin, die Begrüßung steht mittig auf dem Schirm und kommt ohne Zählung und Balken aus,
  und oben rechts führt ein Kreuz mit Rückfrage jederzeit hinaus
- **Der Zeit-Assistent** (14. September 2026): Die Dienstzeiten das erste Mal eintragen läuft
  nicht mehr über ein Formular mit vierundzwanzig Feldern, sondern über MOJI: eine Frage je Bild,
  Antworten zum Antippen, Uhrzeiten an Rädern wie beim Wecker, Text Zeichen für Zeichen. Mehrere
  Wochenintervalle bekommen eigene Farben und eine Übernahme aus früheren Wochen. Gerechnet wird
  nichts anders — am Ende steht dieselbe `sched`-Struktur. Einzelheiten in
  [Abschnitt 2](#2--anmelden), Unterabschnitt *Die Arbeitszeiten* (bis 25.12.2026 *Der Zeit-Assistent*). Geprüft mit 144 Prüfungen in
  der Einstiegs-Reihe (alle neun zusammen 489), darunter ein kompletter Durchlauf mit zwei
  Wochen, und im Browser hell und dunkel durchgespielt. **Noch offen:** dasselbe für das
  Bearbeiten im Profilmenü — dort steht weiterhin `renderSched()`
- **Vorspann: leiser Balken, und das Zeichen wartet aufs Bild** (14. September 2026): Der Balken
  ist zurück, aber sehr zurückgenommen — 2 px, höchstens 132 px breit, ohne eigene Farbe (im
  Hellen Grau, im Dunkeln ein leises Weiß, beides aus `--tx-rgb`). Der Ablauf ist jetzt erzählt:
  erst nur der Hintergrund, dann der Balken bis zur Hälfte, dort erscheint das Männchen und der
  Glanz wandert **einmal** darüber, dann der Rest. Das Männchen erscheint dabei erst, wenn
  `img.decode()` durch ist — beim ersten Besuch war die Hülle sonst kurz leer. `balkenZug()`
  nimmt keinen späteren Zug zurück. 74 Prüfungen in der Vorspann-Reihe, alle neun zusammen 463
- **Vorspann: kein Glitzer mehr, scharfes Bild** (14. September 2026): Schleier, Lichtpunkte und
  der weiße Blitz sind raus, der Vorspann ist durchsichtig und zeigt dieselben Farbwolken wie die
  Anmeldeseite dahinter. Das Männchen war auf 256 px gezogen sichtbar unscharf — die Vorlage hatte
  nur 120 px. Neu aus `icon-512.png` freigestellt (385 × 315) und als WebP eingebettet: schärfer,
  kleiner als vorher, und auf 184 px zurückgenommen. `startParticles()` samt Canvas ist entfallen
- **Der Blitzer beim Fassungswechsel und rundere Übergänge** (14. September 2026): Beim
  Umschalten auf der Anmeldeseite blitzte oft kurz die Kopfleiste über einer leeren Seite auf —
  die Lücke zwischen `vorspannUeberspringen()` und dem ersten `go()`, deren Länge am Netz hängt.
  Nachgestellt und bestätigt, dann mit einem fortgesetzten Deckel geschlossen. Dazu weichere
  Übergänge: das Blatt kommt ganz von unten, der Einstieg tritt dahinter zurück, Adresse → Code
  blättert in der stehenden Karte weiter, Zugehen ist jetzt auch eine Bewegung, und im Funnel
  zieht der alte Schritt ab, statt zu verschwinden. 118 Prüfungen in der Einstiegs-Reihe, alle
  neun zusammen 451
- **Vorspann: nur noch das freigestellte Männchen** (14. September 2026, zweiter Durchgang):
  Der Ladebalken ist ganz entfallen, und statt des App-Symbols mit Kachel steht dort jetzt das
  freigestellte Männchen. Der Glanz bleibt — er wird über eine CSS-Maske auf die Silhouette
  beschnitten, weil ohne Kachel nichts mehr abschneidet. Die Zeiten sind unberührt;
  `introSchliessen()` merkt sich den Endzeitpunkt nun in `window.__introEnde`, worüber auch die
  Testreihe prüft, die vorher über die Dauer des letzten Balkenzugs ging. 62 Prüfungen in der
  Vorspann-Reihe, alle neun zusammen 446
- **Vorspann: nur noch Symbol und Balken** (14. September 2026): Wortmarke und Slogan sind
  raus, über das Symbol wandert ein Glanz wie über eine Metallkarte (von links oben nach rechts
  unten, als gedrehter Streifen in `.mark-tile::after`). Der Ladebalken ist überarbeitet —
  voller Markenverlauf, Licht an der Spitze, Glanz im selben Takt wie oben —, **die Zeiten
  bleiben unverändert**: `INTRO_MIN` 4,4 s, die zwei Züge 86 % / Rest, alle Kurven wie gehabt.
  Die Prüfungen der Vorspann-Reihe liefen unverändert durch, genau dafür sind sie da; acht neue kamen für Glanz und Balken dazu (60 statt 52, alle neun Reihen 444)
- **Willkommen zeigt das Profilbild** (14. September 2026): Der Schluss des Funnels deckte das
  frisch zugeteilte Profilbild mit einem gezeichneten Haken zu — man sah es nie. Jetzt bleibt
  das Bild stehen, wird rund, der Reif zieht sich darum und der Haken springt an die Ecke.
  Text freundlicher: *Hi Anna!* / *Willkommen bei MOJI.* Nebenbei stand der Rand des Hakens
  fest auf Dunkelblau und war im Hellen ein dunkler Fleck auf Pastell; er trägt jetzt die Farbe
  der Fläche darunter. Geprüft mit 113 jsdom-Testfällen (alle neun Reihen 436) und im Browser
  in beiden Fassungen angesehen
- **Der Schriftzug schreibt sich selbst** (14. September 2026): Aus *Los geht's* wurde eine
  Schleife — erst nur das Männchen aus dem Osterei, dann schieben sich MOJI und beim nächsten
  Durchgang 文字 darunter hervor, das Männchen wackelt und schiebt sich wieder darüber. Je
  Buchstabe ein Klopfer, aber nur zwei Runden lang und nur, wo der Browser eine Vibration kennt
  — am iPhone also gar nicht. Dasselbe Männchen steht nun auch über beiden Blättern der
  Anmeldung, und die lassen sich nach unten wegschieben. Dabei kam eine Lücke in der Testreihe
  heraus: ein Lauf, der unterwegs abbricht, sah in der Übersicht wie ein Haken aus — jetzt
  verlangt auch `test-einstieg.js` den Vermerk `__FERTIG`, so wie die acht anderen Reihen.
  Geprüft mit 108 jsdom-Testfällen (alle neun Reihen 431) und im Browser in beiden Fassungen
- **Einstieg und Funnel neu** (14. September 2026): Der Weg von der ersten Sekunde bis zum
  Kalender ist ersetzt. Statt der Werbeseite mit fünf Musterbildern ein Anmeldefenster mit
  einer Zeile und zwei Knöpfen, Fassungsschalter oben rechts; Adresse und Code liegen in zwei
  Blättern, der Übergang passiert noch in der Geste, damit am iPhone die Tastatur mit
  hochfährt; *Erneut senden* ist 60 Sekunden gesperrt. Der Funnel hat vier statt fünf Schritte,
  Erinnerung und Passkey sind zwei Schalter darin, der Dienstplan eine Frage mit zwei
  Antworten. Zum Schluss ein gezeichneter Haken und der Kalender, der hereinfährt.
  Entfallen: Arbeitsort-Seite, A4-Vorschau, Kartenkarussell — und damit auch die Karte
  *Aufs Handy legen*, die es in der App am Handy derzeit nirgends mehr gibt. Rund 17 KB toter
  Stil sind mitgegangen. Einzelheiten in [Abschnitt 2](#2--anmelden). Geprüft mit 91 neuen
  jsdom-Testfällen (`tests/test-einstieg.js`, alle 9 Reihen zusammen 414) und im Browser hell
  und dunkel einmal ganz durchgespielt
- **Fassungswechsel lädt neu** (13. September 2026): Hell/Dunkel-Umschalten lädt die Seite neu,
  gedeckt und ohne Vorspann und Gruß, damit die Statusleiste die neue Farbe übernimmt. Dabei
  kam ein alter Fehler heraus: die Fassung wurde erst am Seitenende gesetzt, dunkle Nutzer
  sahen bei jedem Start ein weißes Aufblitzen. Einzelheiten in [Abschnitt 3](#3--rechnen),
  Unterabschnitt *Hell und Dunkel umschalten*. Geprüft mit 56 jsdom-Testfällen und einem echten
  Umlauf im Browser
- **Osterei im Schriftzug** (13. September 2026): Ein Tipp auf den MOJI-Schriftzug lässt das
  Maskottchen von links vorbeischauen. Dafür wurde das Männchen aus der Icon-Vorlage
  freigestellt — ohne Kachel, ohne Hintergrund. Einzelheiten in [Abschnitt 3](#3--rechnen),
  Unterabschnitt *Das Osterei*. Geprüft mit 35 jsdom-Testfällen und im Browser in beiden
  Fassungen angesehen
- **Rollen und Tastatur** (26. Dezember 2026): *Meine Firma*, Export und Dienstzeiten rollen so weich
  wie das Menü. Der Kalender bleibt groß, wenn man bei offener Tastatur speichert, und der Knopf
  im Tagesblatt steht über der Tastatur statt darunter. 2776 Prüfungen in 19 Reihen
- **MOJI ist Beta, Postfach und Zeichen neu** (26. Dezember 2026): Neue Post an alle: MOJI geht vom *Early
  Release* in die *Beta*, mit einer Tafel, die umklappt, und allen Neuerungen in acht Bereichen. Das Postfach
  zeigt zuerst eine Liste, ein Tipp holt den Brief darüber. Die Zeichen im Profilmenü sind gefüllt, farbig
  nach Bedeutung und zeigen ihren Zustand. Nebenbei: `test-popups` stand nicht in `tests/alle.js` und lief
  dort nie mit. 2755 Prüfungen in 19 Reihen
- **Kopf von Export und Meine Firma neu** (26. Dezember 2026): Derselbe große, freie Titel wie im
  Kalender statt der schmalen Leiste, die Pillen ohne Rand und Wort. Beim Rollen zieht sich der Kopf
  zusammen. 2719 Prüfungen in 19 Reihen
- **Menüleiste neu** (26. Dezember 2026): Der Kalender trägt das Datum von heute, der Export ist ein
  Blatt mit Pfeil, und *Meine Firma* zeigt drei Gesichter aus dem Team. Wartet ein Bubble Tea, springen
  dort bis zu drei Becher auf. Das Profilbild ist unverändert. 2705 Prüfungen in 19 Reihen
- **Kalenderseite neu** (26. Dezember 2026): Mehr Leerraum, der Monat als Überschrift, Tage ohne Kästen
  mit weichen Feldern statt Rahmen und Zeichen, Heute als volles Feld, die Monatsübersicht in
  derselben Form, die Leiste mit leichtem Verlauf und bewegten Zeichen. Sie passt weiter auf jeden
  Schirm ohne Rollen, jetzt gerechnet (`kalPasst()`). 2684 Prüfungen in 19 Reihen
- **Wegtippen schließt nur** (26. Dezember 2026): Ein Tipp neben die Wahl *Urlaub, Krankenstand &
  mehr* öffnet nicht mehr den Tag, der darunter liegt. 2636 Prüfungen in 19 Reihen
- **Alle Pop-ups neu** (26. Dezember 2026): Tagesblatt, Postfach, Verlauf, Getränkekarte, Rückfragen,
  neue Version, Geburtstag und Meldungen haben eine Form und bewegen sich gleich. MOJI schaut bei
  jeder Frage über die Kante, Rot heißt „danach ist etwas weg“, Fehler tragen keinen Haken mehr.
  2625 Prüfungen in 19 Reihen
- **Profil löschen und Abmelden** (26. Dezember 2026): Die Löschen-Seite hat die Form der anderen und
  MOJI spielt beim Ziehen mit, das Schweinchen ist weg. Beim Abmelden blitzt kein Kalender mehr auf,
  und am iPhone bläht sich der grüne Punkt nicht mehr auf. *Abmelden* steht ganz unten. 2538 Prüfungen
  in 18 Reihen
- **Zurückwischen vom Rand** (26. Dezember 2026): *Dienstzeiten* und *Meine Firma* reichen bis an den
  Bildschirmrand, der Wisch zurück greift jetzt auch ganz außen und in Chrome. Mit ungesicherten
  Änderungen federt die Seite zurück und fragt. 2510 Prüfungen in 18 Reihen
- **Karte, Zeit & Urlaub, Urlaubsanspruch** (26. Dezember 2026): Der Ausweis dreht sich zur Karte auf und
  wieder zurück, statt durch alle Karten zu fahren, und das Menü baut sich danach nicht mehr neu auf. Beide
  Urlaubsseiten haben Übersicht, Zeilen und MOJI wie die Dienstzeiten. Nebenbei: Das Urlaubsrad stellt genau
  die Zahl ein, die es zeigt. 2501 Prüfungen in 18 Reihen
- **Einstellungen neu geordnet** (25. Dezember 2026): Alle Unterseiten teilen sich Kopf, Karten, Umschalter
  und Speichern-Leiste, die Dienstzeiten bekommen Wochenzahl und Zeitstrahl, die Karte im Menü ist im
  Dunkeln dunkel. Nebenbei: Menü öffnete in *Persönliche Daten*, Urlaubsanspruch ging ohne *Speichern*
  verloren, Tablet war verrutscht. 2468 Prüfungen in 18 Reihen
- **Seitentitel in der Kopfleiste** (25. Dezember 2026): Auf *Export* und *Meine Firma* ersetzt er Logo
  und Spruch, die Zeile darunter entfällt. Nebenbei: Beim Falten des unterschriebenen Blatts war MOJI
  kurz zweimal zu sehen. 2444 Prüfungen in 18 Reihen
- **Jahresrückblick vorerst aus** (25. Dezember 2026): Schalter `JR_AN`, 2433 Prüfungen in 18 Reihen
- **Meine Firma neu** (25. Dezember 2026): Das Team wird beim Start im Hintergrund geladen und steht
  beim Öffnen sofort da. Eine Zeile je Person statt hoher Karten, drei Gruppen, ein Ring zählt bis
  zur nächsten Sorte, der Becher fliegt beim Senden zum Bild, die zehn Sorten liegen auf einer
  Getränkekarte. Einzelheiten unter *Meine Firma und das Team*. Dabei gefunden: Lud die App vom
  Homebildschirm neu, während man nach unten gerollt war, malte Safari den oberen Teil nicht mehr;
  `history.scrollRestoration = 'manual'` verhindert das. Kurze Meldungen brechen nicht mehr um.
  2429 Prüfungen in 18 Reihen
- **Exportseite neu** (25. Dezember 2026): Oben liegt das Blatt in klein mit Stunden, Anteilen und
  freien Tagen, darunter die Monate zu viert, darunter ein breiter Knopf. Das Blatt fliegt beim
  Antippen herein und wächst zum Unterschreiben auf, MOJI schaut dabei zu. Abgegebene Monate
  tragen ein Siegel, ihre Zahl steht oben. Das Banner des Jahresrückblicks ist flacher und stößt
  auf schmalen Handys nicht mehr an seinen Knopf. Einzelheiten in [Abschnitt 4](#4--pdf-export).
  2381 Prüfungen in 17 Reihen
- **PDF direkt ansehen, Senden ohne Bestätigen, Leiste bleibt unten** (25. Dezember 2026): Vom
  Homebildschirm öffnet der Tipp aufs Blatt das PDF in MOJI statt des Teilen-Blatts. *An … senden*
  fragt nicht mehr nach, ein Balken lässt fünf Sekunden zum Abbrechen. Die Leiste unten wandert bei
  alten Symbolen nicht mehr. Einzelheiten in [Abschnitt 4](#4--pdf-export) und unter *Die Leiste
  unten*. 2352 Prüfungen in 17 Reihen
- **Neues Arbeitszeitblatt** (25. Dezember 2026): der Monat groß oben, MOJI an der Karte mit der
  Gesamtsumme, ein Balken mit den Anteilen, ein Zeitstrahl für jeden Tag, Wochen am Rand, eine
  Summenzeile und das Siegel neben der Unterschrift; MOJIs Schriften statt Helvetica. Einzelheiten
  in [Abschnitt 4](#4--pdf-export). 2330 Prüfungen in 17 Reihen
- **PDF nachgezogen** (13. September 2026): Farbkreise raus, Kopfband als leichter hellblauer
  Verlauf; App-Symbol freigestellt (die violetten Ecken kamen vom Seitenhintergrund der
  Vorlage); die Einladung in MOJIs Anzeigeschrift statt in Handschrift; Legende entfernt.
  Einzelheiten in [Abschnitt 4](#4--pdf-export)
- **PDF neu gestaltet** (13. September 2026): Kopfband in Pastell mit App-Symbol, Einladung in
  Handschrift und QR-Code; Tabelle ohne Kasten, Kategorien in den Farben der App; Unterschrift
  in eingebetteter Blockhandschrift (Architects Daughter, 24 KB). `sigImage()` und
  `logoBlack()` sind entfallen. Einzelheiten in [Abschnitt 4](#4--pdf-export). Geprüft mit 43
  jsdom-Testfällen und zwei gerenderten Seiten (30 und 31 Tage)
- **Kalender neu laden** (13. September 2026): Nochmal auf den Kalender-Tab tippen holt den
  laufenden Monat zurück, mit kurzer Bewegung. Der Heute-Knopf teilt sich die Funktion.
  Einzelheiten in [Abschnitt 3](#3--rechnen). Geprüft mit 19 jsdom-Testfällen und im Browser
  nachgemessen
- **Gruß deckt den Wechsel** (13. September 2026): Beim An- und Abmelden lag der Gruß bisher
  *nach* dem Ansichtswechsel — man sah den Kalender aufblitzen, und die Bewegung in der
  Kopfleiste lief dahinter ab. Jetzt blendet er zuerst auf, und erst wenn er deckt, wechselt
  darunter die Ansicht. Einzelheiten in [Abschnitt 3](#3--rechnen), Unterabschnitt
  *Der Vorspann*. Geprüft mit 11 neuen jsdom-Testfällen
- **Exportseite** (13. September 2026): Abgegebene Monate tragen jetzt einen grünen Haken auf
  der Kachel — bisher war das nur im Verlauf hinter einem kleinen Knopf zu sehen, daher der
  Eindruck, es werde nichts mitgeführt. Der Verlauf schreibt aus, welches Datum was ist. Der
  Knopf *Lieber pro Monat eine eigene Datei* ist entfernt. Dabei fiel ein UTC-Fehler auf: das
  *Erstellt am* im PDF zeigte nachts den Vortag. Einzelheiten in
  [Abschnitt 4](#4--pdf-export). Geprüft mit 29 jsdom-Testfällen, Sichtprüfung hell und dunkel
- **Serien** (13. September 2026): Ein Zeitraum hält jetzt zusammen. Zurücksetzen eines Tages
  fragt nach — nur dieser Tag oder die ganze Serie —, und die Tage fliegen nacheinander weg.
  Auch für die Einträge, die es schon gibt: die haben keine Kennung und werden über gleiche
  Nachbarn erkannt. Einzelheiten in [Abschnitt 3](#3--rechnen), Unterabschnitt *Serien*.
  Geprüft mit 33 jsdom-Testfällen und im Browser nachgemessen
- **Kopfleiste und Wischen** (13. September 2026): Der Anlauf der Kopfleiste hängt jetzt am
  freien Schirm statt an einer festen Uhr — er lief seit dem längeren Vorspann hinter dem
  Gruß ab. Dazu Wischen nach rechts im Menü und seinen fünf Untermenüs. Einzelheiten in
  [Abschnitt 3](#3--rechnen). Geprüft mit 8 neuen jsdom-Testfällen und im Browser mit echten
  Zeigerereignissen nachgespielt
- **Menü durchgesehen** (13. September 2026): Seitenmaße, Untermenüs als eigene Bildschirme,
  Schließen-Knopf, Rücksprung ohne Blitzer, Schieberegler für Monats-Erinnerung und Passkey,
  Profilbildrahmen ohne weiße Fuge. Sieben Ursachen, aufgelistet in
  [Abschnitt 3](#3--rechnen), Unterabschnitt *Was beim Umbau auf Vollbild liegen blieb*.
  Geprüft mit 30 jsdom-Testfällen und im Browser nachgemessen: alle fünf Flächen exakt
  375 × 812 an 0,0, Zurück-Pfeil überall an 14/12, seitlicher Überstand 0 statt 15 px
- **Vorspann neu getaktet** (13. September 2026): Ladebalken, der auf den echten Start wartet;
  der Gruß mit dem Profilbild wird jetzt vom Vorspann *übernommen* statt darüber gelegt; das
  App-Symbol liegt als base64 in der Datei, weil es als Datei zu spät kam. Dabei kamen zwei
  Fehler vom Umbranden heraus: `.aurahg` hatte allen vier Vollbildflächen ihre Überblendung
  gelöscht (`animation` ist ein Kurzschreiben), und der Vorspann blendete deshalb über 5 s statt
  1,1 s aus — sichtbar war davon nichts, er wurde nach 1,15 s abgeräumt. Einzelheiten in
  [Abschnitt 3](#3--rechnen), Unterabschnitte *Der Vorspann* und *Überblendungen*. Geprüft mit
  33 jsdom-Testfällen und einer Sichtprüfung in beiden Fassungen, abgemeldet
- **Umbranden auf Violett** (13. September 2026): neue Marke `#C643FE` aus dem App-Symbol,
  Hell als Vorgabe mit Umschalter im Profilmenü, Kategoriefarben in OKLCH gerechnet, Profilmenü
  als Vollbild, neues App-Symbol. Einzelheiten in Abschnitt 3. Gebaut wurde es über ein
  Umfärbeskript, das aus der alten Datei die neue erzeugt hat — rund 300 feste Farbwerte im
  CSS und 90 im JavaScript mussten dafür erst zu Token werden
- **Dienstzeiten mit Datum** (13. September 2026): `schedAlt` im Profil, `schedFuer()` beim
  Rechnen, Frage beim Speichern (*Nur korrigieren* / *Ab einem Datum*) und ein Verlauf zum
  Nachsehen und Entfernen. Einzelheiten in Abschnitt 3. Geprüft mit 42 jsdom-Testfällen und
  einem vollständigen Durchlauf im Browser, abgemeldet
- **Arbeitsordner angebunden** (13. September 2026): Das Repo liegt jetzt lokal unter
  `~/MOJI-APP`, Veröffentlichen geht über `git push` statt über die Weboberfläche. GitHub
  hängt an einem SSH-Schlüssel, die Supabase-CLI ist angemeldet; `supabase/config.toml` und
  `monatsmail-deploy.sh` erledigen den Deploy der Edge Function vom Rechner aus
- **Einmalige Frage nach der Monats-Erinnerung gebaut** (13. September 2026): neue Ansicht
  `v-erinask` und das Profilfeld `mailGefragt` — Einzelheiten in Abschnitt 15.7. Geprüft mit
  40 jsdom-Testfällen und einer Sichtprüfung am Handyformat, abgemeldet
- **Dokumentation durchgesehen** (13. September 2026): `EINRICHTUNG.md` gelöscht, Abschnitt 17
  gegen `git ls-files` geprüft, Abschnitt 18 nach Priorität sortiert und mit Nachweisen
  versehen, zwei kaputte Anker im Inhaltsverzeichnis behoben. Dabei fiel der veraltete
  Passkey-Hinweis auf — siehe Abschnitt 18, Erledigtes
- **Wochenrhythmus korrigiert** (13. September 2026): Der Zyklus hing an der Kalenderwoche und
  stolperte in Jahren mit 53 Wochen — auf KW 53 folgte KW 1, also zweimal dieselbe Woche.
  Jetzt zählt `wochenNr()` die Wochen fortlaufend ab Montag, 1. Jänner 2024. Bestehende Profile
  bekommen in `normalize()` einmalig einen umgerechneten Versatz (`sched.basis = 'lauf'`),
  damit die laufende Woche dieselbe bleibt. Einzelheiten in
  [Abschnitt 3](#3--rechnen), Unterabschnitt *Wochenrhythmus*

  > **Zur Warnung, wie das passieren konnte:** Genau dieser Eintrag stand hier schon einmal —
  > als *erledigt*, datiert September 2026. Im Code stand davon nichts: `wochenNr` und
  > `sched.basis` kamen null Mal vor, und `git log -S "wochenNr"` fand über die ganze Historie
  > keinen einzigen Treffer. Die Korrektur war beschrieben, aber nie hochgeladen — vermutlich
  > beim Hochladen über die Weboberfläche verloren. Aufgefallen ist es erst, als jemand meldete,
  > dass Samstag, 9. Jänner 2027 frei anzeigt, obwohl er Arbeitstag wäre. **Lehre:** was hier
  > als erledigt steht, gehört gegen den Code geprüft, nicht gegen die Erinnerung. Seit der
  > Arbeitsordner am Rechner hängt, geht das mit einem `grep`
- **Noch nicht gebaut:** Versionierung mit einer Vorschau-Datei. Gedacht war: `vorschau.html`
  neben `index.html`, dort wird entwickelt und am Handy getestet; auf Zuruf wird sie nach
  `index.html` kopiert, Versionsnummer hoch, Änderungen in eine `VERSIONEN.md`. Dazu eine
  Schema-Nummer im Profil, damit eine zu alte App zum Neuladen auffordert statt falsch zu rechnen
