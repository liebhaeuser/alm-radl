# Alm-Radl

3D-Radlspiel fürs Handy (Babylon.js). Alles steckt in `index.html`; Babylon.js wird von jsDelivr geladen. Die frühere three.js-Fassung liegt als `index-three.html` daneben.

## Steuerung
- Neigen oder Wischen: lenken
- Tippen oder nach oben wischen: springen
- Nach unten wischen: ducken
- Zweimal kurz nacheinander nach oben (oder zweimal tippen): Wheelie, es bleibt bis zum nächsten Wischen
- Am Computer: Pfeiltasten (unten = ducken) und Leertaste

## Ton
Die Töne werden im Browser erzeugt (keine Audiodateien). Mit 🔊 oben rechts stumm schalten; die Einstellung bleibt gespeichert.

## Fahrer
Bei jedem Start wird zufällig ein Mädchen oder ein Bub gewählt. Zu zweit fahren immer beide verschieden.

## Tricks
- Wheelie: 20 Punkte pro Sekunde, gutgeschrieben beim Absetzen per Wisch; bei einem Sturz sind sie weg
- Im hohen Rampensprung nach oben wischen: Salto vorwärts (+100)
- Im hohen Rampensprung nach unten wischen: freihändig (+50)
- Im hohen Rampensprung zweimal nach unten wischen: Rückwärtssalto (+150)

Trickpunkte beeinflussen das Rennen zu zweit nicht.

## Rampen und Holzstege
Kurz vor der Rampenkante nach oben wischen (oder tippen), sonst gibt es nur einen kleinen Hopser. Mit dem hohen Sprung landet man bei manchen Rampen auf einem Holzsteg.

## Zu zweit
1. Auf einem Handy „Zu zweit spielen“ > „Rennen eröffnen“.
2. Mit dem zweiten Handy den QR-Code scannen oder dort „Zu zweit spielen“ wählen und den Code eingeben.
3. Beide tippen auf „Bereit“. Wer zuerst 600 m schafft, gewinnt. Stürze kosten nur Zeit.

Die Verbindung läuft über den kostenlosen Dienst PeerJS (WebRTC). Beide Handys brauchen Internet; manche Netze blockieren die Verbindung, dann hilft ein gemeinsames WLAN.

### Verbindung debuggen
Die Adresse mit `?debug` öffnen (`https://liebhaeuser.github.io/alm-radl/?debug`). Im Menü erscheint dann ein Protokoll des Verbindungsaufbaus. QR-Code und Link des Gastgebers geben `debug` weiter.

## Tiere und Heuballen
Kühe, Bullen und Schafe laufen manchmal auf dem Weg dem Radl entgegen oder von ihm weg. Springst du mit der Rampe über einen Heuballenstapel, kippt er um (+10 Punkte).

## Traktor, Wippe und schmale Stege
- Ab und zu fährt ein Traktor (manchmal mit Heuanhänger) langsam vor dir her. Man überholt ihn auf einer anderen Spur; ein Zusammenstoß kostet ein Herz.
- Die Wippe liegt auf dem Weg: Man fährt unten auf, in der Mitte kippt sie und man rollt auf der anderen Seite hinunter. Sie tut nicht weh, gibt aber einen kleinen Hüpfer.
- Später werden manche Holzstege schmal (nur etwa 1 m breit). Rutscht man seitlich hinunter, kostet das ein Herz.

## Veröffentlichen mit GitHub Pages
1. Repository auf GitHub anlegen und diesen Ordner hochladen.
2. Im Repository: Settings > Pages > Deploy from a branch > `main`, Ordner `/ (root)`.
3. Die angezeigte HTTPS-Adresse am Handy öffnen.

Die Neigungssteuerung funktioniert nur über HTTPS.
