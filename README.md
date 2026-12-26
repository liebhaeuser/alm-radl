# Alm-Radl

3D-Radlspiel fürs Handy (Babylon.js).

## Steuerung
- Wischen: lenken
- Tippen oder nach oben wischen: springen
- Nach unten wischen: ducken
- Zweimal kurz nacheinander nach oben wischen: Wheelie, es bleibt bis zum nächsten Wischen oder bis man seitlich lenkt
- Am Computer: Pfeiltasten (unten = ducken) und Leertaste

## Ton
Die Töne werden im Browser erzeugt (keine Audiodateien). Mit 🔊 oben rechts stumm schalten; die Einstellung bleibt gespeichert.

## Fahrer
Bei jedem Start wird zufällig ein Mädchen oder ein Bub gewählt. Zu zweit fahren immer beide verschieden.

## Tricks
- Wheelie: 6 Punkte pro Sekunde (höchstens 60), gutgeschrieben beim Absetzen per Wisch; bei einem Sturz sind sie weg
- Im hohen Rampensprung seitlich wischen: Drehung (+80)
- Im hohen Rampensprung nach oben wischen: Salto vorwärts (+100)
- Im hohen Rampensprung nach unten wischen: freihändig (+50)
- Im hohen Rampensprung zweimal nach unten wischen: Rückwärtssalto (+150)
- Hohe Sprünge gibt es von Rampe, Holzsteg, Milchlaster und Wippe (hoch wischen, wenn das Brett kippt)
- Jeder Trick zählt beim ersten Mal in einer Fahrt doppelt. Neben einer Kuh oder vor Wanderern und Förstern, die zum Fahrer schauen, zählt er auch doppelt, die Leute winken; beides zusammen dreifach

Fertig vor dem Aufsetzen = saubere Landung (+25 % Punkte, 0,8 s lang 15 % mehr Tempo), sonst wackelig (halbe Punkte). In Rennen sind alle Tricks frei; dort zählt nur das Tempo der sauberen Landung.

## Rampen und Holzstege
Kurz vor der Rampenkante nach oben wischen (oder tippen), sonst gibt es nur einen kleinen Hopser. Mit dem hohen Sprung landet man bei manchen Rampen auf einem Holzsteg.

## Gegeneinander
- **Reihum auf einem Handy:** 2 bis 6 Personen fahren nacheinander dieselben 300 m, jeder gegen den Geist des Schnellsten. 3 Runden, Punkte 3/2/1.
- **Herausfordern per Link:** 600 m fahren und den Link schicken. Der andere fährt dieselbe Strecke gegen den Geist, ohne Verbindung zueinander. Beide brauchen dieselbe Spielversion.
- **Vorsprung:** Wer verliert, startet beim nächsten Mal 0,5 s früher (höchstens 3 s, abschaltbar). Beim Reihum merkt sich das Handy den Vorsprung je Name.
- **Zwei Handys gleichzeitig:**
1. Auf einem Handy „Gegeneinander“ > „Zwei Handys gleichzeitig“ > „Rennen eröffnen“.
2. Mit dem zweiten Handy den QR-Code scannen oder dort „Zwei Handys gleichzeitig“ wählen und den Code eingeben.
3. Beide tippen auf „Bereit“. Wer zuerst 600 m schafft, gewinnt. Stürze kosten nur Zeit.

Die Verbindung läuft über den kostenlosen Dienst PeerJS (WebRTC). Beide Handys brauchen Internet; manche Netze blockieren die Verbindung, dann hilft ein gemeinsames WLAN.

### Verbindung debuggen
Die Adresse mit `?debug` öffnen (`https://liebhaeuser.github.io/alm-radl/?debug`). Im Menü erscheint dann ein Protokoll des Verbindungsaufbaus. QR-Code und Link des Gastgebers geben `debug` weiter.

## Tiere und Heuballen
Kühe, Bullen und Schafe laufen manchmal auf dem Weg dem Radl entgegen oder von ihm weg. Hühner mit einem krähenden Hahn picken am Weg. Heuballenstapel kippen um, wenn man darüber springt oder sie rammt (der Rammstoß kostet trotzdem ein Herz).

Jede Fahrt würfelt neu aus, welche Tiere, Fahrzeuge, Leute und Hindernisse überhaupt vorkommen und wann sie dazukommen (Schwierigkeit steigt mit der Strecke, neue Dinge kommen etwa 2,5-mal später als früher). Dasselbe Hindernis kommt nie direkt zweimal hintereinander; zwei Pfützen nebeneinander werden zu einer großen. Im Zwei-Geräte-Rennen ist alles (auch der Nebel) auf beiden Handys gleich. Der Traktor bremst, wenn etwas Großes vor ihm steht, und überfährt keine Tiere.

## Traktor, Wippe und schmale Stege
- Ab und zu fährt ein Traktor (manchmal mit Heuanhänger) langsam vor dir her. Man überholt ihn auf einer anderen Spur; ein Zusammenstoß kostet ein Herz.
- Die Wippe (blau-gelb bemalt, auf einer Stahltrommel, damit man sie nicht mit der Holzrampe verwechselt) liegt auf dem Weg: Man fährt unten auf, in der Mitte kippt sie und man rollt auf der anderen Seite hinunter. Sie tut nicht weh, gibt aber einen kleinen Hüpfer.
- Später werden manche Holzstege schmal (nur etwa 1 m breit). Rutscht man seitlich hinunter, kostet das ein Herz.

## Levels
Im Menü wählt man „Alm“ (Wiesenweg) oder „Trail“. Der Trail ist ein Waldweg, der nach 1500 m unter dem Zielbogen endet, mit engeren Kurven, ohne Ducken und mit mehr Sprüngen (Wurzeln, Felsen, Rampen, Gräben, Holzstamm über einem Bach). Jedes Level hat seine eigene Bestweite.

## Pannenhilfe
Auf Stufe 1 bis 3 endet eine Fahrt nie: Beim letzten Herz wird das Rad geflickt. Ab Stufe 4 gibt es das auf Wunsch: Nach einem Sturz steht auf der Karte „Mit Pannenhilfe nochmal“. Sie gilt für eine Fahrt. Die Bestzeit zählt nur ohne Hilfe, die nächste Stufe gibt es bei höchstens einer Panne.

## Tricks freischalten
Tricks werden mit Punkten (Strecke, Äpfel, Trickpunkte, über alle Fahrten gesammelt) nach und nach frei, höchstens einer je Fahrt: Wheelie 100, Freihändig 500, Drehung 1200, Salto 2500, Rückwärtssalto 5000. Die Erklärung steht auf `tricks.html` (aus dem Menü verlinkt).

## Wetter, Kühe und Wild
- Kühe haben verschiedene Felle (gefleckt, Tiroler Grauvieh, braun, Pinzgauer). Der Bulle schnaubt manchmal Dampf aus den Nüstern.
- Es kann Nebel aufziehen.
- Ein Baumstamm über einer trockenen Erdrinne liegt längs der Fahrtrichtung: einfach hinüberfahren (Bonus), seitlich abrutschen kostet ein Herz.
- Ein Weiderost (Kuhgitter) liegt flach auf dem Weg: drüberspringen.
- Ab etwa 100 m (Trail ab 50 m) huschen Rehe über den Weg, später auch Hirsche; ab 100 m kann ein Förster queren. Rehe kann man überspringen, Hirsch und Förster nicht.

## Kleinigkeiten am Weg
- Manche Hühner legen ein Ei auf den Weg, das dort liegen bleibt (wer drüberfährt, zerdrückt es, das tut nicht weh). Hühner gibt es braun, weiß und dunkel.
- Wanderer haben nicht immer Stöcke und tragen verschiedene Hemden.
- Kleine Bäche mit Holzbrücke queren den Weg: sie ist so breit wie der Weg, man fährt einfach drüber.
- Rehe und Hirsche springen über den Zaun. Ganz selten steht ein Tier abseits des Wegs auf der Wiese.
- Der Randzaun wechselt (Latten, gekreuzte Bretter, Trockenmauer, selten ein kaputter Zaun).

## Veröffentlichen mit GitHub Pages
1. Repository auf GitHub anlegen und diesen Ordner hochladen.
2. Im Repository: Settings > Pages > Deploy from a branch > `main`, Ordner `/ (root)`.
3. Die angezeigte HTTPS-Adresse am Handy öffnen.

### Streckentest
Prueft, ob Rennen und Tagesfahrt fuer alle dieselbe Strecke liefern, ob Herausforderungs-Links sich wieder lesen lassen, ob Ziel und Sturz den Fortschritt richtig speichern, und ob Schild, Panne, Pakete, Verbindungsaufbau und -abbruch im Rennen, Tagesserie, Fahrtabbruch, Pannenhilfe, Trick-Freischaltung, Vorsprung je Name, Reihum-Wertung und Auflösungs-Anpassung stimmen. Nach Aenderungen an `rules.js`, `life.js`, `play.js`, `net.js` oder `duel.js` ausfuehren: im Projektordner `python3 -m http.server`, dann `http://localhost:8000/test/strecke.html` oeffnen. Oben muss "OK: alle Strecken gleich" stehen (dauert ein paar Minuten).

### Leistung messen
Die Adresse mit `?perf` öffnen (`…/alm-radl/?perf`): unten links zeigt ein kleines Feld Bilder pro Sekunde, Frame-Zeit, aktive Meshes, Dreiecke und die Render-Auflösung. Damit lässt sich auf dem Handy vorher/nachher vergleichen.

## Aufbau des Codes
- `index.html`: nur das Gerüst (Menüs, Anzeige), lädt die Dateien unten der Reihe nach.
- `style.css`: alle Stile des Spiels.
- `js/*.js`: klassische Skripte, die sich einen Namensraum teilen. **Die Reihenfolge in `index.html` zählt.**
  `icon-data` (Sammelbuch-Bilder) · `scene` (Szenen-Schicht) · `engine` (Babylon.js) · `scenery` (Landschaft) · `models` (Rad, Tiere, Hindernisse) · `rules` (Regeln, Power-ups, Trail, Spawnen) · `book` (Sammelbuch) · `life` (Adler, Wild, Strecke, Tempo) · `audio` · `play` (Steuerung, Tricks, Menü) · `net` (Zu zweit) · `duel` (Reihum, Herausfordern per Link) · `loop` (Hauptschleife) · `pwa` (Offline und Update).
- `sw.js`: Offline-Speicher. Neue Dateien dort in `ASSETS` eintragen und `VERSION` erhöhen.
