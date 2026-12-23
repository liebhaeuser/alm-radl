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
- Im hohen Rampensprung nach oben wischen: Salto vorwärts (+100)
- Im hohen Rampensprung nach unten wischen: freihändig (+50)
- Im hohen Rampensprung zweimal nach unten wischen: Rückwärtssalto (+150)

Fertig vor dem Aufsetzen = saubere Landung (+25 % Punkte, 0,8 s lang 15 % mehr Tempo), sonst wackelig (halbe Punkte). In Rennen sind alle Tricks frei; dort zählt nur das Tempo der sauberen Landung.

## Rampen und Holzstege
Kurz vor der Rampenkante nach oben wischen (oder tippen), sonst gibt es nur einen kleinen Hopser. Mit dem hohen Sprung landet man bei manchen Rampen auf einem Holzsteg.

## Gegeneinander
- **Reihum auf einem Handy:** 2 bis 6 Personen fahren nacheinander dieselben 300 m, jeder gegen den Geist des Schnellsten. 3 Runden, Punkte 3/2/1.
- **Herausfordern per Link:** 600 m fahren und den Link schicken. Der andere fährt dieselbe Strecke gegen den Geist, ohne Verbindung zueinander. Beide brauchen dieselbe Spielversion.
- **Vorsprung:** Wer verliert, startet beim nächsten Mal 0,5 s früher (höchstens 3 s, abschaltbar).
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
Im Menü wählt man „Alm“ (Wiesenweg) oder „Trail“. Der Trail ist ein Waldweg mit engeren Kurven, ohne Ducken und mit mehr Sprüngen (Wurzeln, Felsen, Rampen, Gräben, Holzstamm über einem Bach). Jedes Level hat seine eigene Bestweite.

## Tricks freischalten
Tricks werden mit Punkten (Strecke, Äpfel, Trickpunkte, über alle Fahrten gesammelt) nach und nach frei: Wheelie 100, Freihändig 500, Drehung 1200, Salto 2500, Rückwärtssalto 5000. Die Erklärung steht auf `tricks.html` (aus dem Menü verlinkt).

## Wetter, Kühe und Wild
- Kühe haben verschiedene Felle (gefleckt, Tiroler Grauvieh, braun, Pinzgauer). Der Bulle schnaubt manchmal Dampf aus den Nüstern.
- Es kann Nebel aufziehen.
- Ein Baumstamm über einer trockenen Erdrinne liegt längs der Fahrtrichtung: einfach hinüberfahren (Bonus), seitlich abrutschen kostet ein Herz.
- Ein Weiderost (Kuhgitter) liegt flach auf dem Weg: drüberspringen.
- Ab etwa 100 m (Trail ab 50 m) huschen Rehe über den Weg, später auch Hirsche; ab 100 m kann ein Jäger queren. Rehe kann man überspringen, Hirsch und Jäger nicht.

## Kleinigkeiten am Weg
- Manche Hühner legen ein Ei auf den Weg, das dort liegen bleibt (wer drüberfährt, zerdrückt es, das tut nicht weh). Hühner gibt es braun, weiß und dunkel.
- Wanderer haben nicht immer Stöcke und tragen verschiedene Hemden.
- Kleine Bäche mit Holzbrücke queren den Weg: auf der Brücke bleiben oder drüberspringen.
- Rehe und Hirsche springen über den Zaun. Ganz selten steht ein Tier abseits des Wegs auf der Wiese.
- Der Randzaun wechselt (Latten, gekreuzte Bretter, Trockenmauer, selten ein kaputter Zaun).

## Veröffentlichen mit GitHub Pages
1. Repository auf GitHub anlegen und diesen Ordner hochladen.
2. Im Repository: Settings > Pages > Deploy from a branch > `main`, Ordner `/ (root)`.
3. Die angezeigte HTTPS-Adresse am Handy öffnen.

Die Neigungssteuerung funktioniert nur über HTTPS.


## Neu (Dezember)
- Die Wippe gibt 10 Punkte; Tricks sind auch beim Sprung von der Plattform möglich.
- Neues HUD und Menü (runde cremefarbene Elemente), überarbeiteter Helm und Wanderer mit Händen.
- Strohballen auch zu dritt gestapelt; der Hahn hat korrigierte Schwanzfedern.
- Regen: Streifen, dunklerer Himmel, kürzere Sicht und Geräusch; kommt wie der Nebel nach Strecke (in beiden Rennspielern gleich).
- Die Schlucht unter dem Baumstamm reicht über die ganze Straße.
- Gameplay: Herz erst nach 40 Äpfeln, Rollstein etwas langsamer und später, im Nebel etwas langsamer, das Tempo steigt auch nach der Obergrenze weiter.
- Grafik: wärmeres Sonnenlicht, mattere Strohfarbe, Traktordach in Creme.
- Der Bach zieht sich quer durch das ganze Feld; die gewölbte Brücke ist so breit wie die Straße, man fährt hinauf und hinunter (kleiner Hüpfer bei hohem Tempo).
- Auf dem Holzsteg (erhöhte Strecke) sitzen manchmal Hühner und ein Hahn; man springt über sie.
- Power-ups auf dem Weg: Magnet (lila, zieht Äpfel an, 12 s), Sprungschuhe (gelb, höherer Sprung, 12 s) und Schutzschild (blau, fängt einen Treffer ab, bis 20 s). Die Restzeit steht oben in der Mitte.
- Tagesaufgaben im Menü: drei Aufgaben pro Tag (gleich für alle), je +50 Punkte; sie zählen für die Trick-Freischaltung.
- Baumstamm-Schlucht: reicht über die ganze Straße; es gibt eine kurze (4 m, überspringbar) und die lange mit Stamm. Daneben steht der Stumpf mit Wurzeln, davor Steine und ein Schild. Nach einem Sturz wird man hinter der Schlucht abgesetzt. Bei Regen ist der Stamm rutschiger.
- Pro Runde kommen nur 3 bis 5 der beweglichen Gruppen (Hühner, Schafe, Wanderer, Wild, Jäger, Stier, Hirsch, Hund, Traktor, Anhänger) vor.
- Neu (Testbericht-Korrekturen): Wisch-Drift beim Sprung entfernt, Sprungpuffer vor Wheelie, Sicht bei Regen+Nebel begrenzt, Rampen-Äpfel und Zielzeit fair im Rennen, Schlucht mit sichtbarem Sturz, Warnschild davor, Hinweis, lange Variante bei hohem Tempo, Wippe nur ohne Sprung, Power-ups nicht über Hindernissen, Meldungs-Warteschlange, lesbare Trick-Zeile, Menü für kleine Handys, neue Power-up-Münzen, Herz alle 60 Äpfel, TEST-Button "Zurücksetzen".
- Neu: Sprungschuhe: große Objekte (Kuh, Bulle, Heu, Wanderer, Traktor) ohne Schaden überspringbar; Optik: Gesichter bei Wanderern, Gewehr, Hirsch-Bauch, Bullen-Streifen, Schlucht im Zaun, dickeres Wasser und Geländer am Bach.
- Neu: Start 3-2-1 steil bergauf, dann bergab und Fahrt aufnehmen; Trail immer gerade; Mitteltext kleiner und leicht transparent.
- Neu: Wisch-Erklärung aus dem Starttext entfernt.
- Neu: Countdown: bei 3 und 2 steil bergauf (Pedale drehen), bei 1 kippt die Straße nach unten.
- Neu: Schutzschild hält 3 Treffer, größer, Anzeige mit Resttreffern; schnelleres Treten bei höherem Tempo; Vorderrad schwenkt beim Lenken mit; START-Transparent beim Countdown; Power-ups weichen Hindernissen (auch beweglichen) aus und sind nie unerreichbar; Countdown-Anstieg wieder entfernt.
- Fix: Fahrer wackelte nach Kollision mit Heuballen (Schluchtsturz-Animation wurde fälschlich ausgelöst).
- Test-Schalter im Menü: Schlucht am Anfang (3 Schluchten nach 40, 110, 180 m). Später entfernen.
- Geändert: Baumstamm liegt einfach auf der Straße (keine Schlucht mehr): drauf springen = Balancieren +20, direkt hineinfahren = Herz weg. Schlucht, Warnschild und Schlucht-Test-Schalter entfernt.
- Neu: Trick Drehung (im hohen Sprung seitlich wischen, ab 350 Punkten), Kombi-Bonus bei mehreren Tricks pro Sprung, stärkere Schräglage in Kurven.
- Neu: Trackstand beim Countdown (Rad wippt, Vorderrad eingedreht); Vorderrad dreht sich beim Wheelie nicht
- Neu: Fahrer steht beim Trackstand (Countdown) auf den Pedalen
- Trackstand überarbeitet: Beine strecken sich, Pedale waagrecht, Fahrer steht wirklich auf
- Trackstand: Kamera schwenkt beim Countdown zur Seite (Profilansicht)
- Trackstand: Fahrer lehnt sich nach vorn statt nach hinten
- Trackstand nach Foto-Vorlage (Vorderrad stark eingeschlagen, Knie gebeugt); Feinschliff: wärmeres Licht, wärmerer Zaun (Gemini-Vorschläge)
- Optik-Feinschliff (Gemini): Tannen-Farbverlauf, Wiese mit Gelbgrün-Tupfen, dunklere Reifenspuren, kühlere Berge, Bachfarbe
- Schatten: Schattenbereich enger (18 statt 24), weiches Ausblenden am Rand (Babylon)
- Countdown-Kamera: sanfterer Schwenk, etwas höher
- Schatten: nur Radler wirft echte Schatten, Bäume/Hütte bekommen feste Bodenschatten (kein Wandern mehr)
- Gameplay: Sprung-Toleranz 0,14 s (Coyote), Sprungschuhe 10 s mit Landestaub, Schild-Aufleuchten bei Treffer, Vorderrad dreht beim Wheelie langsam aus
- Neue Objekte: Murmeltier, Wegweiser, Steinmännchen, Holzbank (Deko), Edelweiß (+25 Punkte), Milchkanne und Kiste (Hindernisse)
- Dichte: Ruhephasen (ca. 10 s alle 45-60 s), höchstens 5 Hindernisarten gleichzeitig, Power-ups mindestens ca. 20 s Abstand
- Testmodus fürs Rennen: in der Lobby „Test: Gerät A“ und „Test: Gerät B“ (fester Code, keine Eingabe, Strecke 150 m); B sucht, bis A bereit ist.
- Endlicher Abstieg (Stufe 0): 2000 m von 2200 auf 700 m, Wegart wechselt (Schotter, Wiesenweg, Erde, Asphalt), Hindernisse nach Abschnitt, Zielbanner, Zielbildschirm mit Zeit und Fracht (übrige Herzen, +50 Punkte je Stück), Bestzeit. Rennen und Trail unverändert.
- Hintergrund nach Höhe: Wiesenfarbe, Dunstfarbe und Berghöhe ändern sich weich vom kalten Fels oben zum warmen Grün im Tal (nur Abstieg).
- Fracht sichtbar: drei Kisten auf dem Gepäckträger, jedes verlorene Herz lässt eine abspringen. Im Abstieg verläuft die Straße überwiegend bergab (kein Anstieg mehr).
- Bach wird im Abstieg mit der Höhe breiter (Brücke 2,4 m oben bis 5,2 m im Tal).
- Natürliche Rampen im Abstieg: Felsplatte mit Schnee (oben), Wiesenkuppe, Baumstamm, Holzrampe im Dorf; gleiche Form und Flugbahn wie bisher.
- Schwererer nächster Abtrieb: jede Ankunft im Tal erhöht die Stufe (bis 5): schneller, mehr Hindernisse, eigene Bestzeit je Stufe; Knopf heißt dann „Nächster Abtrieb“.
- Trail-Elemente im Abstieg: Rollers (4 Bodenwellen mit Äpfeln auf den Kuppen, Wiese und Wald), Wurzelteppich (Wald, rüttelt ohne Schaden), Rockgarden (oben, Felsen mit wandernder freier Gasse). Noch offen: Landezonen-Markierung und Anlieger.
- Rollende Steine liegen am Wegrand und rollen quer über den Weg (statt dem Fahrer entgegen); sie starten so, dass sie ihre Spur genau dann kreuzen, wenn der Fahrer ankommt.
- Baumgrenze bei ca. 1900 m (400 m nach dem Start): oben Felsbrocken, Latschen und Lärchen statt Tannen; ab dort Tannen und Hütten. Wippe jetzt natürlich: Steinplatte auf Felsblock mit Moos.
- Neustart: die drei Kisten sind beim Countdown wieder da. Nach einer Pause kurzer Countdown (2, 1) ohne Startbanner und ohne Balancieren im Stand.
- 11.12. Edelweiß nach Foto, Alpenrosen im Gelände, Texte: Lieferung statt Abtrieb
- 11.12. Blumen-Zonen (14 Arten), Testmodus: Gerät B fährt autonom, Edelweiß-Icon, Steine abwechslungsreicher
- 11.12. Testspieler-Fixes (Zielschirm, Fracht im HUD, Traktor, Toasts am Ziel, Doppeltipp), Steine nie gleichartig nebeneinander
- 11.12. Stufe 1: Rang aus Gesamtpunkten und Stempelkarte (Lieferungen) im Menü
- 11.12. Schnee verfeinert (gezackte Schneegrenze, kühle Schatten, Schneeflecken, Schneepolster), Pfützen (nasser Rand, Wassertiefe, Himmelsreflex, Wellen bei Regen und Durchfahrt)
- 11.12. Tonengine neu (Hall, Kompressor, Wind/Rad/Regen/Vögel/Kuhglocken), Äpfel neu, Edelweiß-Icon als Grafik, sechs Felsformen (Modelle wurden vorher gecacht), Lenken nach Wisch/Wheelie
- 11.12. Almhütten als Etappenziele (500/1000/1500 m): Bogen, Hütte am Rand, +40 Punkte und ein Herz zurück, Zählung im Zielbildschirm
- 11.12. Landezonen-Markierung nach Rampen ohne Steg, Rollers mit hellem Kamm
- 11.12. Äpfel wieder einfach (Kugel, Stiel, Blatt)
- 11.12. Deko ausgedünnt (Blumen, Alpenrosen, Schneeflecken näher am Weg); kurzes Antippen beendet das Wheelie nicht mehr
- 11.12. Schnee als gewölbte Polster statt flacher Platten (Felsen, Latschen, Rampe), Moos passt zur Felsform
- 11.12. Prototyp proto-welt.html: Fahrer fährt durch echte Serpentinenstrecke (Hütte, Dorf mit Kirche fest in der Welt)
- 11.12. Murmeltiere schauen mitten auf dem Weg aus ihrem Bau (Hindernis: ausweichen oder springen)
- 11.12. Kein Lenken im Wheelie; Prototyp: Lenkrichtung korrigiert
- 11.12. Experten-Fixes Stufe 1: Bögen höher (Kamera fährt nicht mehr durchs Banner), Einblendungen unter dem HUD, Felsen dunkler bzw. warm auf Asphalt/Erde mit kräftigerem Schatten, Wiesenweg heller, Steg unten weniger durchsichtig, Moos sitzt auf
- 11.12. 16:10 GlowLayer for apples/edelweiss/power-ups (Babylon), power-up 'Rückenwind' (+40 % speed, apples x2, 5 s, wider FOV), HUD reworked (status strip above popups, altitude label, bold empty hearts)
- 11.12. 16:20 simple collectible look instead of GlowLayer (gloss spot, bob, ground shadow, apples max 1.9 m), step 2: orange stripes on all ramps, brighter landing marker, marmot earlier/larger with light ring, no cairn rock as obstacle, thinner rain, lower camera looking further
- 11.12. 16:50 step 2 finished: thin separate roots, apple rows of 4-6
- 11.12. 17:15 marmot no longer jitters (phase no longer tied to position), collectibles no longer bob, apple gloss spot removed
- 11.12. 17:30 step 2 finished: power-up/combo chips bottom-left, orange warning bands on the fallen tree, marmot '!' warning
- 11.12. 18:00 milk tanker (rideable catwalk, launches you over the cab, +30), fallen tree: 4 species, mirrored, no warning bands, apple glow as child mesh
- 11.12. 18:15 spin from elevated surfaces only after a real jump (no trick time when rolling off decks)
- 13.12. apple glow now bent with the world (did not follow the apples in the distance)
- 14.12. marmot '!' removed; new wildlife chamois, ibex, golden eagle; Sammelbuch page (23 entries: animals by sighting, plants by altitude zone, edelweiss by pickup)
- 14.12. 'Lieferung' renamed to 'Botenfahrt' in goal and menu texts
- 14.12. Mute now really silences everything (context suspended), crowd cheer at the finish, tidier daily-task layout
- 14.12. Fixes: heart at 60 apples with tailwind, arrival counts on simultaneous hit, wheelie banked at goal, honest titles, FOV reset, shoes end on ground, race rnd aligned, free lane never behind slow vehicle, milk tanker easier, landscape card compact
- 14.12. Balance: wheelie 6/s max 60, features later, wider gesture windows, heart per 40 apples, shield 15 s/2 hits, tailwind +30 %, power-up spacing by speed, 6 ranks, tasks +100 with trick task, trick gestures explained, points breakdown, difficulty ramps over 1200 m
- 14.12. Goats (4 coats, in book, 24 entries), puddles redrawn with working ripples and water spray left/right, apples on the bridge cast their shadow on the deck
- 14.12. 'Botenfahrt' shortened to 'Fahrt'
- 14.12. Puddle only slows (no damage), goats nibble, Sammelbuch shows free Wikimedia Commons photos with credits, hens on the bridge marked orange and larger
- 14.12. nachts: seltene Tiermarken (Sterne im Sammelbuch), Tiere grasen, Murmeltier kommt von der Wiese ins Loch, Adler stößt auf Murmeltier, Wikipedia-Link im Sammelbuch
- 14.12. Zurücksetzen-Knopf: Zwei-Tipp-Bestätigung statt confirm() (im Artefakt blockiert)
- 14.12. Startbildschirm (Fahrerin im Wheelie von hinten), Name Alm-X-Press, Murmeltier läuft auf vier Beinen. three.js-Fassung wird ab jetzt nicht mehr synchron gehalten (Stand dieser Lieferung)
- 14.12. Sammelbuch: Tiere erst nach 3 Tiermünzen freigeschaltet (gesichtet = Name + Sterne), Münzen häufiger; nur index.html
- 14.12. Tester-Fixes: Hühner auf dem Steg treffen nicht mehr darunter, rollender Stein früher, Murmeltier früher sichtbar, größerer Countdown, Hinweis zum Ducken
- 14.12. Steuerungshinweis in den ersten 3 Fahrten, Sturzkarte mit Ursache und nächstem Ziel (ohne Level/Aufgaben/Reset), mehr Power-ups (garantiert nach ca. 40-60 s), Trick-Meldungen sofort
- 14.12. abends: Meldungen kleiner und seltener, pro Runde nur eine Tier-Sichtung und max. ein neuer Trick, Murmeltier trabt natürlicher
- 14.12. spät: Welt wächst mit gewonnenen Fahrten (Tiere, Fahrzeuge, Menschen, Blumenarten), 3 Hüttenarten, 4 Schafvarianten, Murmeltier/Adler nach Fotos, Adler fliegt nie rückwärts
- Alm-X-Press: Bergkulisse als Nordkette (Frau Hitt, Seegrube, Hafelekar) statt generischer Gipfel
- Alm-X-Press: Babylon.js, PeerJS und QR-Generator werden als eigene Dateien mitgeliefert (CDN nur noch Fallback)
- Alm-X-Press: Nordkette verfeinert (Bergwald mit Baumgrenze, Schuttfächer, Rinnen mit Schnee, Felsrippen)
- Alm-X-Press: Nordkette nach Panoramakarte und Foto angepasst (dunkler Block, hoher Bergwald, Karwendel dahinter, Nordkettenbahn)
- Alm-X-Press: Nordkette jetzt als freigestelltes Panorama-Bild (nordkette.webp, 75 KB) hinter der Szene; gebaute Nordkette bleibt als Fallback
- Alm-X-Press: Nordkette-Kulisse dunstiger und flacher (weniger ablenkend), alte Dreiecksberge dahinter ausgeblendet
- Alm-X-Press: Hintergrund vereinfacht: schlichte dunstige Nordkette-Silhouette (Frau Hitt, Hafelekar-Gipfel), Foto-Kulisse entfernt (nordkette.webp nicht mehr benutzt)
- Alm-X-Press: Hintergrund Variante 17: ruhige Facetten-Berge nur an den Rändern, Mitte frei, entsättigt, leichter Dunst (nach Grafik- und UX-Experten)
- 15.12. Startpaket + Punkt 2: Elternbereich mit Rechenaufgabe, Menü im Querformat, erste 40 m frei, Graben-Warnung, Lautstärke, Anfänger-Hilfe, Zielgnade, Konfetti/Jodel, Wusstest-du-Zeilen, Sammelbuch-Korrekturen; Tanklaster-Kabine ohne Schaden begehbar, Murmeltiere nur noch aus dem Loch, Power-ups bleiben liegen (Tiere warten davor), Sturzkarte statt Todeskarte
- 16.12. Paket C und Wow-Momente: Stufen 1–10 (ab 5 Wetter, ab 6 Hütten ohne Herz, ab 7 dichter, ab 8 ohne Zielgnade), Abzeichen Sieg ohne Sturz, Almserie x1–x5 (Knapp/Drüber/Tricks), Kurzfahrt und Ab Hütte weiter, Tagesfahrt mit Tagesserie, Trail-Ziel 1500 m, Tricks erst ab 100/500/1200/2500/5000 Punkten, Endspurt mit Speedlines, Sonnenstrahl, Foto-Blitz
- 16.12. Oberfläche im Wanderwegschild-Look: gelbe Tafeln mit dunkler Schrift, weiß-rot-weiße Markierung am Rang, Schrift Fredoka (fredoka.woff2, SIL Open Font License 1.1, lokal), Sieg-/Sturzkarte mit Kennzahl-Feldern, Meldungen als dunkles Schild, Sammelbuch mit besserem Kontrast
- 17.12. Sammelbuch überarbeitet (Zähler Tiere/Pflanzen, gesehene Tiere mit Münzstand, NEU-Marke, mehr Tier-Münzen, korrigierte Namen und Fundorte); Graben-Schilder zur Fahrspur gedreht
- 17.12. Oberfläche Variante D (Creme-Karten mit gelbem Kopf, gelbe Meldungen), HUD als eine Leiste, natürlichere Lenkneigung, neue Hüttendächer (Giebel, Schindelbänder, Schnee), Lighthouse: Barrierefreiheit/Best Practices/SEO 100 (Viewport-Zoom erlaubt, Favicon, Beschreibung)
- 17.12. Startbildschirm als Wegweiser, Sieg-/Sturzkarte, Wildwechsel-, Kuh- und Gefahrenschilder, Dorf im Ziel, Countdown ohne Scheibe
- 17.12. Sammelbuch mit Marken: Briefmarken-Marken mit Bild fuer Tiere und Pflanzen, Briefmarken-Felder und graue Umrisse im Buch, neue Baenke (einfach und rustikal)
- 17.12. Huette: Funken, Wimpel und Kuhglocken statt Konfetti; Ziel: mehr Konfetti, makellos zusaetzlich Goldregen
- 17.12. Ton-Schalter dauerhaft im HUD sichtbar
- 17.12. UI-Pruefung: Rahmen/Schatten vereinheitlicht, Querformat-Fuss, Lautstaerkeregler, Fokus; Marken kleiner; Wegweiser holz/gelb; Pakete mit Trenner
- 17.12. Neige-Steuerung entfernt, Zahnrad statt Elternschutz, Hoehenzaehler feste Breite, Schweinegehege und Hahn auf Huettendach, Kirche im Ziel, Felsentiere (Gams, Steinbock, Auerhahn, Baer, Luchs) mit Hoehenzonen
17.12 Magnet zieht auch vertikal, Murmeltierkopf in Koerperfarbe, 3-7 Huehner, Tiroler Kennzeichen am Tanklaster, Wegweiser nie vor Baenken, Standbild 3,6 s im Ziel, Tiroler Fahne, Tier-Hoehenzonen, Tanklaster-Sprung ohne Schaden
17.12 Startbildschirm vereinfacht (Aufgaben einklappbar, kurzer Text, ohne Rang/Tricks-Link), Steinbock-Zone ab 1600 m
17.12 UI-Pruefung: ruhigere Pause/Sturzkarte, Schliessen-Buttons, lesbare Buchschrift, Schweine hinter dem Zaun, Auerhahn/Baer/Luchs/Schwein im Sammelbuch
17.12 PWA: manifest, Icons, sw.js (Offline + Update-Pruefung, Meldung 'Neue Version bereit'). WICHTIG: VERSION in sw.js bei jeder Auslieferung erhoehen, sonst kommt keine Update-Meldung
17.12 Mobile-Optimierung: Speicher -22 MB (Vorlage-Mesh wiederverwendet, RGB-Kopie freigegeben), Einstellung 'Grafik: Sparsam' (81 statt 143 Draw Calls, weniger Pixel); sw.js VERSION 2026-12-17-2
17.12 Drehungen ohne Speicheranlage (-35 % Muell pro Bild); sw.js VERSION 2026-12-17-3
17.12 Screen-Pruefung: Meldungen unter dem HUD, Querformat-Menue, Schliessen ohne Unterstrich, Pause ohne Zu-zweit, Lobby nie in Solo-Fahrt; sw.js VERSION 2026-12-17-4
17.12 Screen-Pruefung in Paket-Fassung uebernommen: Meldungen unter dem HUD, Querformat-Menue, Schliessen ohne Unterstrich, Pause ohne Zu-zweit, Lobby nie in Solo-Fahrt; sw.js VERSION 2026-12-17-pakete-3
17.12 Versionsnummer: sw.js VERSION jetzt 1.2.0 (Fehlerbehebung +0.0.1, Neues +0.1.0); das Spiel zeigt 'Version x.y.z' unten im Menue und in den Einstellungen, abgefragt beim laufenden Service Worker; die Update-Meldung nennt die neue Nummer
17.12 1.2.1: Wackeln bleibt nach einer Zustellung erhalten (das naechste Paket wackelt weiter, faellt beim naechsten Wurzelfeld); Hinweis, dass in Stufe 1 nichts faellt; Browser-Leiste dunkel (#1c1a10) statt gelb
17.12 1.2.2: pro Huehnergruppe legt hoechstens ein Huhn ein Ei (bei etwa 40 % der Gruppen)
17.12 1.2.3: HUD zeigt die aktuelle Stufe (oder Tagesfahrt) in der zweiten Zeile vor den Punkten
17.12 1.2.4: Siegkarte: Sammelbuch-Knopf mit durchgehendem Rand wie die anderen Papier-Knoepfe, Start-Knopf verdeckt den Knopf darunter nicht mehr
17.12 1.2.5: Zurueck-Geste (Wisch vom Rand) pausiert waehrend der Fahrt statt das Spiel zu verlassen (Verlaufseintrag bei Start/Weiter); overscroll-behavior:none gegen Ziehen zum Neuladen
17.12 1.2.6: ein wackelndes Paket faellt auch bei einem Sturz herunter (ausser in Stufe 1); ein noch liegendes Paket geht verloren, wenn ein weiteres faellt
17.12 1.2.7: neuer Knopf "Menue" auf Sieg- und Sturzkarte und "Fahrt beenden" in der Pause (mit Nachfrage) fuehrt zurueck ins Hauptmenue
22.12 1.9.2: Rennen und Tagesfahrt haben fuer alle wirklich dieselbe Strecke (unabhaengig von Fortschritt, Tempo und Stuerzen; Tagesfahrt immer mit der Welt nach 2 erreichten Zielen); Tagesserie und Aufgaben wechseln auch bei offener App um Mitternacht; ein einzelner Ruckler senkt die Aufloesung nicht mehr; Meldung 'Zugestellt!' wieder da; Aufgabe 'Fahre n m' zaehlt erst ab dem Startpunkt; Gegner im Rennen halb durchsichtig; Speicher von Stegen und Revanchen wird frei; Flamme am Monatsersten; Endspurt-Meldung in richtiger Farbe
23.12 1.12.2: Test prueft den aktuellen Code und die Herausforderungs-Links; falscher Rennen-Code behaelt seine Meldung; Zeit im Hintergrund zaehlt im Rennen zu zweit; 'Fahrt beenden' behaelt die Punkte; keine Update-Meldung in der Pause; Versionspruefung im Rennen deckt mehr ab; im Trail zaehlt die Ankunft auch mit dem letzten Herz; kein CDN mehr

### Streckentest
Prueft, ob Rennen und Tagesfahrt fuer alle dieselbe Strecke liefern und ob Herausforderungs-Links sich wieder lesen lassen. Nach Aenderungen an `rules.js` oder `life.js` ausfuehren: im Projektordner `python3 -m http.server`, dann `http://localhost:8000/test/strecke.html` oeffnen. Oben muss "OK: alle Strecken gleich" stehen (dauert ein paar Minuten).

### Leistung messen
Die Adresse mit `?perf` öffnen (`…/alm-radl/?perf`): unten links zeigt ein kleines Feld Bilder pro Sekunde, Frame-Zeit, aktive Meshes, Dreiecke und die Render-Auflösung. Damit lässt sich auf dem Handy vorher/nachher vergleichen.

## Aufbau des Codes
- `index.html`: nur das Gerüst (Menüs, Anzeige), lädt die Dateien unten der Reihe nach.
- `style.css`: alle Stile des Spiels (Bootstrap liegt extra in `bootstrap.min.css`).
- `js/*.js`: klassische Skripte, die sich einen Namensraum teilen. **Die Reihenfolge in `index.html` zählt.**
  `icon-data` (Sammelbuch-Bilder) · `scene` (Szenen-Schicht) · `engine` (Babylon.js) · `scenery` (Landschaft) · `models` (Rad, Tiere, Hindernisse) · `rules` (Regeln, Power-ups, Trail, Spawnen) · `book` (Sammelbuch) · `life` (Adler, Wild, Strecke, Tempo) · `audio` · `play` (Steuerung, Tricks, Menü) · `net` (Zu zweit) · `loop` (Hauptschleife) · `pwa` (Offline und Update).
- `sw.js`: Offline-Speicher. Neue Dateien dort in `ASSETS` eintragen und `VERSION` erhöhen.
