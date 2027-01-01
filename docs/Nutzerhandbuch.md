# Nutzerhandbuch ARXD Anti-defrost

Stand 2027-01-01. Gilt für die Hardware v0.1 mit Mini-Firmware 1.0.0 und Addon-Firmware 1.0.1.

> Getestet am Tisch und seit dem 24.12.2026 an einer Anlage im Heizbetrieb: Messung, Bypass, Bedienung, Updates und MQTT.
> Emulation und Abtauung werden an dieser Anlage weiter aufgezeichnet.

## 1. Sicherheit

- **Die Masse (GND) der Daikin-Platine liegt auf Netzpotential.** Alles, was mit ihr verbunden ist,
  also Mini, Addon und die Kabel dazwischen, ist im Betrieb **lebensgefährlich berührbar**.
- Einbau, Ausbau und jedes Öffnen der Gehäuse nur bei **spannungsfreier Anlage**: Sicherung bzw.
  Hauptschalter aus, gegen Wiedereinschalten sichern, mindestens 10 Minuten warten (Kondensatoren der
  Daikin entladen sich).
- Mini und Addon nur in **geschlossenen, isolierenden Gehäusen** betreiben. Keine Verbindung zu Metallteilen oder
  zum Gehäuse der Wärmepumpe.
- **USB an der Mini** nur am Tisch oder im eingebauten Zustand **ausschließlich über eine galvanische
  USB-Trennung** (z. B. ADuM3160), siehe Abschnitt 5a. Ohne Trennung besteht **Lebensgefahr**.
- Die **Flash-Schnittstelle des Addons** nur am Tisch benutzen, nie im eingebauten Zustand.
- Eingriffe in die Anlage können Garantie oder Gewährleistung beeinträchtigen. Nutzung auf eigene
  Verantwortung.

## 2. Lieferumfang

| Teil | Hinweis |
|---|---|
| Mini | programmiert |
| Gehäuse der Mini (Unterteil und Deckel) | 3D-Druck, Kunstharz |
| Kabel 1, 6-polig | Mini → Daikin-Platine, Buchse S90 |
| Kabel 2, 2-polig | Mini → Daikin-Platine, Buchse S50 |
| WLAN-Addon (optional) | programmiert, **ohne Gehäuse** (siehe Abschnitt 6) |
| Kabel 3, 8-polig, ummantelt (optional) | Mini → WLAN-Addon |
| 4 Schrauben M3 × 25 | halten Deckel und Platine (schneiden ihr Gewinde selbst) |
| Handzettel | Zustand genau dieses Moduls und was vor dem Einbau noch zu tun ist |

**Zuerst den Handzettel lesen.** Er gehört zu genau diesem Modul und nennt z. B., ob ein Firmware-Update nötig ist, den
Zustand der Kabel und ob die 5-V-Messung kalibriert ist.

**Alle Kabel sind 1:1 belegt:** Pin 1 führt auf Pin 1, Pin 2 auf Pin 2 und so weiter.

## 2a. Firmware-Version prüfen (vor dem Einbau)

**Aktuell sind Addon 1.0.1 und Mini 1.0.0.** Zeigt die Mini schon 1.0.0, ist an ihr nichts zu ändern; für ein Addon mit 1.0.0 wird
das Update auf 1.0.1 empfohlen. Version 1.0.0 war das erste öffentliche Release. Zeigt ein Gerät eine kleinere Version
(0.x), bitte **vor dem Einbau aktualisieren**. Ob das bei diesem Modul nötig ist, steht auch auf dem Handzettel. Versionen unter 1.0.0 sind Vorabstände aus der Entwicklung.

**Version ablesen**

- Mit WLAN-Addon: Weboberfläche, Seite „Status“, Abschnitt „Verbindung“. Die Versionen von Mini und Addon stehen dort
  jeweils unter „Erweiterte Infos“.
- Ohne WLAN-Addon: am Tisch über USB mit dem Befehl `$VER` (Abschnitt 5a).

**Was passt zusammen?**

Die Version hat drei Zahlen, zum Beispiel 1.2.3. **Die ersten beiden Zahlen von Mini und Addon müssen gleich sein**, die
letzte darf sich unterscheiden.

| Mini | Addon | Passt zusammen? |
|---|---|---|
| 1.0.0 | 1.0.0 | ja |
| 1.0.0 | 1.0.1 | ja |
| 1.0.1 | 1.1.0 | nein, Mini auf 1.1.x aktualisieren |
| 0.x | 1.0.0 | nein, Mini aktualisieren |

- Letzte Zahl höher (1.0.0 → 1.0.1): Fehler behoben, Update empfohlen.
- Mittlere Zahl höher (1.0 → 1.1): neue Funktionen, Mini und Addon zusammen aktualisieren.

**Welche Datei wofür?** Jedes Release enthält immer alle drei Dateien, auch wenn sich nur eine geändert hat.

| Datei im Release | Wofür |
|---|---|
| `arxd_addon_<Version>_web` | Update des Addons über die Weboberfläche |
| `arxd_mini_<Version>_web` | Update der Mini über die Weboberfläche des Addons (der normale Weg) |
| `arxd_mini_<Version>_usb` | Update der Mini über USB, ohne Addon (nur für Erfahrene, Abschnitt 5a) |

Die Dateien sind **Updates für die gelieferten Module**, diese sind bereits fertig programmiert. Für die Erstprogrammierung
leerer Chips reichen das Addon-Update und die USB-Datei der Mini nicht aus. Eine leere Mini braucht zwingend ein
ISP-Programmiergerät (z. B. USBasp) mit zusätzlichen Konfigurationseinstellungen.

**Aktualisieren (am Tisch, nicht an der Daikin)**

1. Firmware herunterladen: [Releases](https://github.com/RaW79/ARXD-Anti-defrost/releases)
2. **Zuerst**, noch ohne Spannung, Mini und Addon mit Kabel 3 verbinden. **Erst danach** die Mini über ihre USB-Buchse
   versorgen und die Ersteinrichtung durchführen (Abschnitt 6).
3. Seite „System“, „Firmware-Updates“: zuerst das **Addon**, dann die **Mini** aktualisieren. Währenddessen nicht ausstecken.
4. Auf der Seite „Status“ prüfen, ob beide Versionen zusammenpassen. Erst dann einbauen.

Mini ohne WLAN-Addon: Abschnitt 5a, „Firmware-Update der Mini über USB“ (nur für Erfahrene).

Das Addon lässt sich später auch im eingebauten Zustand über WLAN aktualisieren, die Anlage bleibt dabei geschlossen.

## 3. So funktioniert es

Die Mini sitzt zwischen dem Fühler-Kabelbaum und der Daikin-Platine. Sie misst den echten Verdampfer-Fühler
und gibt der Daikin den **wärmsten Wert der letzten Minuten** weiter (Standard: 21 Minuten). Kurze
Temperatureinbrüche, die die Daikin sonst als Vereisung deutet, verschwinden dadurch.

- Liegt dieser Wert **über der Schwelle** (Standard 1 °C), also wenn es warm ist oder gerade abgetaut wird,
  sieht die Daikin den **echten Fühler**.
- Eine **echte Vereisung** wird nach spätestens der Pufferzeit durchgereicht. Die Daikin taut dann wie
  gewohnt ab.
- Ohne Strom, bei Fehlern, während eines Updates und mit **SW1 auf OFF** ist immer der **Originalzustand**
  geschaltet: Der Fühler ist direkt mit der Daikin verbunden.

## 4. Einbau der Mini

Alle Arbeiten nur bei spannungsfreier Anlage (siehe Abschnitt 1).

> ⚠️ **Kabel 1 und 2 vor der Montage in Form bringen:** An der Mini ist wenig Platz. Beide Kabel deshalb schon
> **vor dem Einstecken** in ihre endgültige Form biegen, z. B. mit einem 90°-Verlauf. Sonst drücken die Kabel
> durch die Enge auf die Buchsen. Diese unnötige mechanische Belastung kann die Buchsen oder ihre Lötstellen
> beschädigen.

1. **Deckel des Außengeräts** abnehmen. Der Schaltplan der Anlage klebt meist auf der Unterseite des Deckels.
   Ein Foto davon hilft später bei der Zuordnung der Fühler.
2. **Buchse S90** auf der Daikin-Platine suchen. Sie ist weiß, 6-polig und mit „S90“ beschriftet.
   Den Stecker des Fühler-Kabelbaums abziehen und in die Mini-Buchse **J5 „FUEHLER (vom Kabel)“** stecken.
3. **Kabel 1** von Mini **J6 „→ DAIKIN S90“** zur Buchse **S90** der Daikin-Platine stecken.
4. **Buchse S50** auf der Daikin-Platine suchen (2-polig). Den Stecker abziehen und in Mini **J9 „S50“** stecken.
5. **Kabel 2** von Mini **J10 „→ S50“** zur Buchse **S50** der Daikin-Platine stecken.
   **Wichtig:** S50 ist die einzige Masseverbindung der Mini. Beide S50-Stecker müssen eingerastet sein.
6. **Schalter SW1 auf ON** (Normalbetrieb). Mit OFF bleibt die Mini dauerhaft im Originalzustand.
7. Mit WLAN-Addon: **Kabel 3** in Mini **J8** stecken und durch den vorbereiteten Ausbruch auf der
   Kabelseite des Gehäuses führen (siehe Abschnitt 6).
8. **Deckel** aufsetzen und die 4 Schrauben M3 × 25 durch Deckel und Platine in die Dome des Unterteils
   drehen, gleichmäßig über Kreuz, nicht überdrehen.
9. Die Mini im Außengerät befestigen, nicht auf Metall, mit Kabelbindern durch die Laschen. **Kabelseite nach
   links** bietet sich an (Blick auf den Deckel), nach unten ist ebenfalls möglich. In beiden Lagen sitzt das
   Ablaufloch für Kondenswasser unten. Nicht mit der Kabelseite nach rechts oder oben einbauen.
10. Deckel des Außengeräts schließen, Anlage einschalten.

Die Mini arbeitet sofort nach dem Einschalten. Ohne Addon gibt es keine sichtbare Rückmeldung, weil die
Status-LED im geschlossenen Gehäuse sitzt. Die Funktion prüft man am Abtauverhalten oder mit dem Addon.

### Rückbau

Spannungsfrei schalten, Kabel 1 und 2 abziehen, die Original-Stecker aus J5 und J9 wieder in S90 und S50
der Daikin-Platine stecken. Danach ist die Anlage im Auslieferungszustand.

## 5. Status-LED der Mini (nur bei geöffnetem Gehäuse am Tisch sichtbar)

| LED | Bedeutung |
|---|---|
| kurzer Blitz alle 2 s | Originalzustand (Bypass) |
| dauerhaft an | Emulation aktiv |
| schnelles Blinken | Fehler, z. B. Fühler nicht angeschlossen |

## 5a. Betrieb ohne WLAN-Addon

Für Einstellungen im laufenden Betrieb ist das **WLAN-Addon** vorgesehen.

Ab Werk ist die Betriebsart **Bypass** eingestellt: Die Mini misst nur, die Daikin sieht den echten Fühler. Die
Betriebsart **Emulation** wird über das WLAN-Addon eingestellt. Danach arbeitet die Mini mit den gespeicherten Einstellungen auch **ohne Addon** dauerhaft
weiter, auch nach einem Stromausfall.

> ⚠️ **Lebensgefahr:** Die Mini liegt im eingebauten Zustand auf Netzpotential. Ein USB-Kabel verbindet
> dieses Potential direkt mit dem angeschlossenen Rechner und dessen Gehäuse. Im eingebauten Zustand darf
> USB **nur über eine galvanische USB-Trennung** (z. B. ein Modul mit ADuM3160) angeschlossen werden.
> Auch dann bleiben Mini, Trennmodul-Eingangsseite und Kabel bis zum Trennmodul berührungsgefährlich.
> Ohne Trennung nur am Tisch, mit der Mini **nicht** an der Daikin.

Änderungen ohne Addon sind über die **USB-Buchse** der Mini möglich, erfordern aber **Detailkenntnis**
(serielle Befehle).

**Verbinden:** Die Mini meldet sich am Rechner als serielle Schnittstelle. Mit einem seriellen Terminal öffnen
(z. B. dem seriellen Monitor der Arduino IDE, 115200 Baud, Zeilenende „Neue Zeile“). Die Mini sendet jede Sekunde
eine Messzeile, die mit `$AD` beginnt.

**Befehle:** Jeder Befehl beginnt mit `$` und wird mit der Eingabetaste abgeschickt, in Großbuchstaben und ohne
Leerzeichen.

| Einstellung | Befehl | Bereich | Werksstandard |
|---|---|---|---|
| Betriebsart | `$SET,EN,1` (Emulation) / `$SET,EN,0` (Bypass) | 0 oder 1 | 0 (Bypass) |
| Schwelle | `$SET,THR,350` | 0 … 400 (Rohwert, höher = wärmer; 350 ≈ 1 °C, 400 ≈ 5 °C) | 350 |
| Pufferzeit | `$SET,SMP,5` | 1 … 10 (5 ≈ 21 min, 10 ≈ 43 min) | 5 |

| Aktion | Befehl |
|---|---|
| Einstellungen anzeigen | `$GET` |
| Firmware-Version anzeigen | `$VER` |
| Bypass auf Zeit, danach Betriebsart **Emulation** | `$BYP,120` (1 … 1440 min, `$BYP,0` beendet) |
| Emulation auf Zeit, danach Betriebsart **Bypass** | `$EMU,120` (1 … 1440 min, `$EMU,0` beendet) |
| Werksstandard wiederherstellen (Betriebsart Bypass) | `$DEF` |

**Antwort:** Auf `$GET`, `$DEF` und jede geänderte Einstellung antwortet die Mini mit
`$CFG,<Betriebsart>,<Schwelle>,<Hysterese>,<Pufferwert>`, ab Werk also `$CFG,0,350,0,5`, gefolgt von `*` und einer
Prüfsumme. Die Hysterese bleibt auf 0. `$ERR` bedeutet: Befehl unbekannt, Wert außerhalb des Bereichs oder gerade
nicht möglich. Einstellungen werden sofort dauerhaft gespeichert, die Restzeit von Bypass und Emulation auf Zeit nicht.

Am Tisch ohne angeschlossene Fühler zeigt die Mini in der Betriebsart Emulation einen Fehler (schnelles
Blinken). Das ist dort normal.

### Firmware-Update der Mini über USB (nur für Erfahrene)

> ⚠️ **Detailwissen nötig.** Vorgesehen ist das Update über das WLAN-Addon. Dieser Weg richtet sich an Nutzer, die mit
> Arduino-Werkzeugen und der Kommandozeile vertraut sind und wissen, was sie tun. Es gibt hier nur das Nötigste.
> **Nur am Tisch, die Mini ausgebaut und nicht mit der Daikin verbunden.**

1. Unter [Releases](https://github.com/RaW79/ARXD-Anti-defrost/releases) die Mini-Datei mit **„usb“** im Namen laden. Die Datei mit
   „web“ im Namen ist nur für das Update über das Addon.
2. [Arduino CLI](https://arduino.github.io/arduino-cli/) installieren, dann einmalig `arduino-cli core install arduino:avr`.
3. Mini per USB anschließen. `arduino-cli board list` zeigt den Anschluss (z. B. `COM5`), die Mini erscheint als
   „Arduino Leonardo“. Andere Programme, die den Anschluss benutzen, schließen.
4. Aufspielen: `arduino-cli upload -b arduino:avr:leonardo -p COM5 -i <Datei>`. Währenddessen nicht ausstecken.
5. Mit `$VER` die Version und mit `$GET` die Einstellungen prüfen, siehe oben.

Startet das Aufspielen nicht, den Befehl wiederholen. Nie „Hochladen mit Programmer“ verwenden, das löscht den Bootloader.

## 6. WLAN-Addon

### Anschließen

Das Addon wird mit Kabel 3 an die Mini angeschlossen (Addon-Buchse **J1**) und von der Mini versorgt.
Es liegt ebenfalls auf **Netzpotential** und muss vor der Inbetriebnahme in ein geschlossenes, isolierendes Gehäuse.

> ⚠️ **Kabel 3 nur ohne Spannung stecken oder abziehen.** An der Daikin heißt das: Anlage spannungsfrei. Am Tisch: USB der
> Mini abgezogen. Immer zuerst Kabel 3 an beiden Enden stecken, dann die Versorgung einschalten.

> ⚠️ **Kabel 3 ohne mechanische Belastung montieren:** Weder das Kabel noch die Steckkontakte an Mini (J8) und
> Addon (J1) dürfen unter Zug, Druck oder Biegespannung stehen. Über Kabel 3 läuft im Betrieb die serielle
> Verbindung zwischen Mini und Addon. Schadhafte Kontakte stören diese Kommunikation.

**Gehäuse (nicht im Lieferumfang):** Das Gehäuse für das Addon wählt und montiert der Käufer selbst, z. B.:

- einen **Abzweigkasten** aus Kunststoff mit Kabelverschraubung, oder
- eine **Abzweigdose** aus Kunststoff mit weichen Membran-Einführungen: Die Membran **unten** einschneiden und das
  Kabel hindurchführen. Ist die Einführung groß genug, passt der Stecker durch den Schnitt und muss nicht zerlegt
  werden. Den Schnitt nur so groß wie nötig machen, damit die Membran am Kabel anliegt. Sie hält das Kabel nicht
  fest, deshalb innen z. B. mit einem Kabelbinder gegen Zug sichern.

Darauf achten:

- **Nur Kunststoff**, auch bei Verschraubung und Befestigung. Metall schirmt das WLAN ab und könnte Netzpotential
  führen.
- Innen genug Platz für die Platine (56 × 42 mm) samt Stecker und Kabel. Die Platine so befestigen, dass sie sich
  nicht bewegt und nicht am Boden aufliegt.
- Das Kabel gegen Zug sichern, Kabeleinführung nach unten.
- **Kondenswasser:** Auch in einem dichten Gehäuse (z. B. IP65) schlägt sich bei Temperaturwechseln Feuchtigkeit
  nieder und kann dann nicht ablaufen. Besser ist oft eine kleine Bohrung (2–3 mm) an der tiefsten Stelle des
  Gehäuses. Durch sie darf nichts im Inneren berührbar sein. Die angegebene Schutzart gilt mit Bohrung nicht mehr.

**Kabel 3 durch eine Kabelverschraubung führen** (bei der Abzweigdose meist nicht nötig): Der 8-polige Stecker (JST XA) ist gut 20 mm breit und passt nicht
durch eine kleine Verschraubung. Er lässt sich aber an einem Ende abnehmen, sodass z. B. eine M16-Verschraubung
reicht (Klemmbereich passend zum Kabel, Außendurchmesser ca. 5 mm):

1. Das Kabel an beiden Enden abziehen, nur bei **spannungsfreier Anlage**.
2. **Reihenfolge der Aderfarben notieren** und den Stecker von beiden Seiten fotografieren, mit Lage der Rastnase.
   Das andere Kabelende bleibt unverändert und dient als Vergleich.
3. Den schwarzen Sicherungsclip auf der Kabelseite des weißen Steckergehäuses vorsichtig abziehen und aufheben.
   Dann mit einer Stecknadel die kleine Rastzunge jedes Kontakts eindrücken und die Ader mit dem aufgecrimpten
   Kontakt nach hinten aus dem Steckergehäuse ziehen. Nicht mit Gewalt ziehen.
4. Das Kabel durch Verschraubung und Bohrung führen.
5. Die Kontakte in **derselben Reihenfolge und Richtung** wieder einschieben, bis sie einrasten. Sitzt einer locker,
   die Rastzunge vorsichtig etwas aufbiegen. An jeder Ader leicht ziehen, sie darf sich nicht lösen.
   Danach den Sicherungsclip wieder aufstecken.
6. **Vor dem Anschließen prüfen:** Das Kabel ist 1:1 belegt, Pin 1 führt also auf Pin 1 bis Pin 8 auf Pin 8. Mit
   einem Durchgangsprüfer kontrollieren. Vertauschte Adern können Mini und Addon zerstören.

**Montageort:** Für guten WLAN-Empfang möglichst nicht an oder in Metallgehäusen. Das Addon ist dauerhaft der
Witterung ausgesetzt, daher möglichst geschützt vor Schlagregen und direkter Sonne anbringen.

### Ersteinrichtung

1. Anlage einschalten. Das Addon öffnet einen eigenen WLAN-Hotspot **`ARXD-XXXX`** (XXXX = letzte vier
   Stellen der Gerätekennung). Er ist offen und nimmt höchstens zwei Geräte an.
2. Mit dem Handy oder Laptop verbinden und **`http://192.168.4.1`** öffnen.
3. **Ein eigenes Passwort für die Weboberfläche festlegen.** Ohne Passwort geht es nicht weiter. Das geht nur
   in den ersten 15 Minuten nach dem Einschalten. Ist die Zeit abgelaufen, die Anlage aus- und wieder einschalten.
4. Betriebsart wählen: **Heim-WLAN (empfohlen)**, dann auf der Seite „System“ das Heim-WLAN mit „Netze suchen“ auswählen
   oder von Hand eintragen, Passwort eingeben und speichern. Während der Suche kann die Verbindung zum Hotspot kurz abreißen; dann wieder
   mit `ARXD-XXXX` verbinden und noch einmal suchen. „Nur Access Point“ ist für Anlagen ohne erreichbares WLAN gedacht: Der Hotspot bleibt dann dauerhaft
   an und braucht deutlich mehr Strom aus der Daikin als der Betrieb im Heim-WLAN.
   In beiden Betriebsarten ist **802.11b generell deaktiviert**, weil es lange mit hohem Strom sendet. Router
   und Handys, die nur 802.11b können, verbinden sich daher nicht; aktuelle Geräte (802.11g/n) sind nicht betroffen.
   Die Statusseite zeigt dazu „ohne 802.11b“.
5. Das Addon verbindet sich mit dem Heim-WLAN. Dort ist es unter seinem Gerätenamen erreichbar, ab Werk also
   unter `http://arxd-xxxx.local`. Klappt das nicht, zeigt der Router die IP-Adresse. Findet es das Heim-WLAN nicht, öffnet es nach dem Einschalten für höchstens 30 Minuten
   wieder den Hotspot.

### Seite „Status“

![Status](bilder/webui_1_status.png)

- **Betriebsart** (was eingestellt ist: Bypass oder Emulation, auch auf Zeit) und darunter der **Status** (was die
  Mini gerade tut), mit kurzer Erklärung. In der Betriebsart Emulation kann der Status „Bypass – wartet auf Kälte“
  sein: Es ist noch zu warm, emuliert wird von selbst, sobald das Puffer-Maximum unter der Schwelle liegt.
- **Meldungen:** „keine“ in Grün oder die aktuelle Störung in Rot. Aufgeklappt steht dort, wie oft jede Störung seit dem Start der
  Mini und insgesamt vorkam.
- **Fühler** in der Reihenfolge der Pins am Stecker S90: Außenluft (Pin 1-2), Verdampfer (Pin 3-4, echter
  Wert und der Wert, den die Daikin sieht), Heißgas/Druckrohr (Pin 5-6). Die Belegung folgt
  dem Daikin-Schaltplan (R1T, R2T, R3T), die Namen sind unter „System“ änderbar. Der Heißgasfühler wird bei
  laufendem Verdichter deutlich wärmer als außen.
- **Verlauf** der letzten 6, 4, 2 oder 1 Stunden, wählbar direkt unter der Zeitachse. Die Temperaturachse passt sich den Werten an. Liegt
  die Schwelle weit außerhalb, steht sie nur als Text mit Pfeil am Rand.
- **Auf Zeit:** Läuft ein Bypass oder eine Emulation auf Zeit, zeigt die Statusseite die Restzeit und einen
  Knopf zum Beenden. Nach Ablauf steht dort 24 h lang ein Hinweis, wann der Timer geendet hat.
- **Access Point offen:** Läuft der Hotspot des Addons nur als Ersatz, weil das Heim-WLAN nicht erreichbar ist, läuft hier die
  Restzeit ab. Er schließt 30 min nach dem Einschalten, bei angemeldetem Nutzer erst nach dem Abmelden. Bei „Nur Access Point“
  steht dort „dauerhaft“.
- **Verbindung:** in der Zeile „Mini“, ob sie verbunden ist, in der Zeile „Addon“ das Heim-WLAN mit Signal, Hostname, IP-Adresse
  sowie MQTT und HA (Home Assistant), wenn sie eingerichtet sind (grün = verbunden bzw. angemeldet, sonst orange). Läuft nur der Access Point, steht dort er mit der Restzeit. Alles Weitere
  steht jeweils unter „Erweiterte Infos“: bei der Mini Verbindung, Firmware, 5-V-Versorgung und Übertragung, beim Addon
  WLAN, Adresse und MQTT, Firmware, Laufzeit, letzter Neustart, Strombegrenzung und Uhrzeit. Fällt dort etwas auf, steht „Auffälligkeit“ daneben. Passen
  die Versionen von Mini und Addon nicht zusammen, steht oben auf der Seite ein Hinweis.

### Seite „Regelung“

![Regelung](bilder/webui_2_regelung.png)

| Einstellung | Bereich | Werksstandard | Wirkung |
|---|---|---|---|
| Betriebsart | Bypass / Emulation | Bypass | Umschalter, die dunkle Hälfte zeigt, was gerade gilt. Umgeschaltet wird sofort nach einer Rückfrage, ein laufender Timer endet dabei. Bypass = Originalzustand, es wird nur gemessen. Emulation erst einstellen, wenn die Messwerte einige Tage plausibel aussehen |
| Schwelle | −10 … +5 °C | 1,0 °C | emuliert wird nur unterhalb |
| Pufferzeit | 4 … 43 min | 21 min | so lange wird der wärmste Wert gehalten |
| Bypass auf Zeit | 1 … 1440 min | – | jederzeit startbar; danach gilt die Betriebsart Emulation, auch nach Stromausfall |
| Emulation auf Zeit | 1 … 1440 min | – | jederzeit startbar; danach gilt die Betriebsart Bypass (Werkszustand), nach Stromausfall sofort |
| Puffer leeren | – | – | füllt den Puffer nach einer Rückfrage mit dem aktuellen Wert |

Schwelle und Pufferzeit öffnen sich beim Antippen von „Parameter“. Der Werksstandard steht am Feld, beide gelten nach „Speichern“. Die Einstellungen werden in der Mini gespeichert und gelten
auch ohne WLAN. Die Grenzen sind fest in der Mini hinterlegt.

#### Alpha: manuelle Abtauung (auf eigene Gefahr)

![Manuelle Abtauung](bilder/webui_6_manuelle_abtauung.png)

Standardmäßig ausgeblendet. Erst auf der Seite „System“ freischalten, dann erscheint die Karte auf der Seite
„Regelung“. Mit „Abtauung anstoßen“ senkt die Mini den Wert, den die Daikin sieht, langsam ab (Standard 0,5 K/min,
höchstens bis 8 K unter den echten Wert, nicht unter −15 °C), bis die Daikin selbst abtaut. Sobald der Tauscher
wärmer wird, sieht die Daikin sofort den echten Fühler und beendet die Abtauung selbst. Reagiert sie nicht, geht
der Wert nach 25 min ohne Sprung zurück. Den Ablauf steuert die Mini, auch wenn das WLAN ausfällt.

Gestartet werden kann nur, wenn die Mini keinen Fehler meldet, die letzte Abtauung mindestens 20 min her ist,
der Tauscher kälter als die Schwelle ist, es außen höchstens 3 °C hat (einstellbar) und die Anlage im
Heizbetrieb läuft. Läuft gerade ein Bypass oder eine Emulation
auf Zeit, läuft der Timer weiter. Nach der Abtauung gilt wieder, was er vorgibt.

Die Werte sind unerprobte Startwerte aus dem Forum. Nur ausprobieren, wenn Sie danebenstehen und das Außengerät
beobachten können. Nach jedem Versuch zeigt die Statusseite, ob und bei welchem Wert die Daikin reagiert hat.

### Seite „System“

![System](bilder/webui_3_system.png)

Erklärungen zu den Einstellungen öffnen sich beim Antippen der blauen Hinweise mit dem „i“. Selten
Benötigtes ist eingeklappt und öffnet sich beim Antippen des Titels.

- **WLAN:** Betriebsart (Heim-WLAN empfohlen, siehe Ersteinrichtung), Netzwerk, Passwort, Sendeleistung
  (Standard: niedrig. Höher braucht mehr Strom aus der Daikin. Der Access Point sendet immer mit niedriger
  Leistung) und **Gerätename (Hostname)**: Unter `http://<Gerätename>.local` ist die Weboberfläche neben der
  IP-Adresse erreichbar. Erlaubt sind Buchstaben ohne Umlaute, Ziffern und Bindestriche. Manche Netze (z. B.
  Gast-WLAN, VPN) leiten `.local` nicht weiter.
  - **Netze suchen** zeigt die erreichbaren Netze mit Signalstärke, das stärkste zuerst. Antippen übernimmt den Namen. Gefunden werden nur
    2,4-GHz-Netze, versteckte Netze von Hand eintragen. Die Seite kann während der Suche einige Sekunden hängen, die Mini regelt weiter.
  - **Neue Zugangsdaten werden getestet:** Ist das Addon gerade im Heim-WLAN und kommt mit den neuen Daten binnen 30 s keine Verbindung
    zustande, gelten wieder die bisherigen. Die Seite nennt dann den Grund, z. B. „Netz nicht gefunden“. Klappt es, ist das Addon
    eventuell unter einer anderen Adresse erreichbar. Bei der Ersteinrichtung und im Hotspot werden die Daten ohne diesen Test gespeichert.
- **MQTT:** Broker, Zugangsdaten, Topic-Präfix, Sendeintervall. **Standard: nur lesen.** Mit „Befehle über
  MQTT erlauben“ lassen sich die Einstellungen auch über MQTT ändern. Dann kann das jeder mit Zugang zum
  Broker.
- **Home Assistant Discovery** (Standard: aus): Eingeschaltet meldet sich das Addon über MQTT
  selbst bei Home Assistant an. Ohne Home Assistant ausgeschaltet lassen. Welches Topic dabei entsteht und was
  damit zu tun ist, steht unter „Home Assistant“.
- **Firmware-Updates** für Addon und Mini. **Zuerst das Addon, dann die Mini aktualisieren.** Während eines Mini-Updates (ca. 30 s) sieht die Daikin den echten
  Fühler, die Einstellungen bleiben erhalten.
- **Passwort** für die Weboberfläche ändern. Ohne Bedienung endet die Anmeldung nach 30 Minuten, im Hotspot nach 5 Minuten. Nur Zusehen zählt
  nicht als Bedienung.
- **Fühler und Kalibrierung:** Namen und Kennwerte der Fühler, nur für die Anzeige in °C.
- **Versorgung der Mini (5 V):** Anzeige und Kalibrierung, siehe „5-V-Messung kalibrieren“.
- WLAN, MQTT und Fühler haben je einen eigenen Knopf zum Speichern. Gespeichert wird nur die jeweilige Karte.
- **Alpha: manuelle Abtauung:** freischalten (Standard: aus), Absenkrate, Untergrenze,
  Timeout und Freigabebedingungen.
- **Neustart und Werkseinstellung** (ganz unten): Neustart von Addon und Mini, siehe nächster Abschnitt. Die Werkseinstellung
  löscht WLAN, MQTT und Passwort des Addons.

#### Neustart von Addon oder Mini

Nur nötig, wenn etwas hängt. Vor jedem Neustart kommt eine Sicherheitsabfrage. WLAN- und MQTT-Daten, Passwort,
Kalibrierung, Betriebsart, Schwelle und Pufferzeit bleiben erhalten.

| | Addon neu starten | Mini neu starten |
|---|---|---|
| Geht verloren | Verlauf der letzten 6 Stunden, Zähler der Verbindung zur Mini, Anmeldung | Puffer, laufender Bypass oder laufende Emulation auf Zeit, manuelle Abtauung |
| Daikin | merkt nichts, die Mini regelt weiter | sieht ca. 10 s den echten Fühler, ohne sanften Übergang |

- **Update der Mini läuft:** Beide Neustarts sind gesperrt. Nach einem Update des Addons ist sein Neustart etwa eine
  Minute lang gesperrt, bis die neue Firmware geprüft ist. Das gilt auch für die Werkseinstellung.
- **Manuelle Abtauung läuft:** Beim Neustart des Addons läuft sie in der Mini weiter. Beim Neustart der Mini endet sie
  sofort. Der normale Weg ist „Abbrechen“, der Neustart ist nur die Notbremse.
- **Nach dem Neustart der Mini** ist der Puffer mit dem aktuellen Wert gefüllt. Bei kaltem Tauscher kann die Emulation
  deshalb früher einsetzen als sonst.
- Der Neustart der Mini wirkt auch, wenn sie auf keinen Befehl mehr reagiert. Reagiert die **Weboberfläche** selbst nicht
  mehr, hilft nur, die Anlage kurz spannungsfrei zu schalten.
- Über MQTT und Home Assistant gibt es den Neustart absichtlich nicht.

### 5-V-Messung kalibrieren

Die Mini misst ihre eigene Versorgung, im eingebauten Zustand also die 5 V der Daikin. Ohne Kalibrierung ist der Wert nur
auf etwa ±10 % genau, Schwankungen sind trotzdem gut zu sehen. Auf die Regelung hat die Kalibrierung keinen Einfluss. Ob sie
schon erledigt ist, steht auf dem Handzettel und auf der Seite „Status“ („kalibriert“ oder „nur relativ“).

> ⚠️ **Nur am Tisch, nie an der Daikin.** Dort liegen alle Messpunkte auf Netzpotential.

1. Mini **ausgebaut** und ohne Spannung mit Kabel 3 am Addon anschließen, **erst danach** über USB versorgen. J5, J6, J9 und
   J10 bleiben frei.
2. Multimeter auf Gleichspannung (Bereich bis 20 V) stellen und an den Stiften der freien Buchsen messen:

| Messspitze | Messpunkt an der Mini |
|---|---|
| rot (+) | **J5 oder J6, Pin 5** (+5 V) |
| schwarz (−) | **J9 oder J10, Pin 2** (GND) |

3. Nicht abrutschen: Die Messspitze darf keine zwei Stifte gleichzeitig berühren.
4. Auf der Seite „System“ unter „Versorgung der Mini (5 V)“ den gemessenen Wert mit möglichst drei Nachkommastellen eintragen
   und **„Kalibrieren“** drücken.

> **Am Tisch ist der Wert niedriger als später an der Daikin:** Bei Versorgung über USB fallen an einer Schutzdiode der Mini
> etwa 0,3 V ab, typisch sind daher rund 4,6 bis 4,8 V. Das ist normal. Den gemessenen Wert genau so eintragen, die
> Kalibrierung stimmt danach auch im Anlagenbetrieb.

Der Faktor wird im **Addon** gespeichert und gilt nur für die dabei angeschlossene Mini. Nach einem Tausch von Mini oder
Addon neu kalibrieren. Updates ändern ihn nicht, die Werkseinstellung über den Taster BOOT (Abschnitt 7) löscht ihn.

### Handbuch im Addon

Dieses Handbuch ist im Addon gespeichert: Menüpunkt „Handbuch“ in der Weboberfläche,
oder ohne Anmeldung direkt unter `http://<Adresse>/handbuch`. Internet ist nicht nötig. Es passt immer zur installierten Firmware. **Vor Arbeiten an der Anlage als PDF
sichern oder ausdrucken**, denn bei spannungsfreier Anlage ist das Addon nicht erreichbar.

### MQTT-Daten

| Topic | Inhalt |
|---|---|
| `<präfix>/state` | alle Messwerte als JSON, alle 5 s (einstellbar) |
| `<präfix>/defrost` | `ON` / `OFF`: Abtauung läuft (retained, sofort bei Änderung) |
| `<präfix>/event` | ein JSON je Abtauung (Beginn, Ende mit Dauer und Höchsttemperatur), je Wechsel der Betriebsart, je Timer, je manueller Abtauung (Start, Ergebnis mit dem Wert, bei dem die Daikin reagiert hat) und je Neustart der Mini |
| `<präfix>/config` | Einstellungen der Mini (retained) |
| `<präfix>/status` | `online` / `offline` |

Wichtig für eigene Diagramme: `tSees` ist der Wert, den die Daikin tatsächlich sieht, `tEvap` der echte
Fühler. Alle Felder, die Befehle und ein Beispiel-Skript für eine Shelly stehen in [MQTT.md](MQTT.md).

### Home Assistant

Das Addon kann sich selbst als Gerät in Home Assistant anmelden. Ab Werk ist das **aus**.
Voraussetzung: Beide nutzen denselben MQTT-Broker, und die MQTT-Integration ist in Home Assistant eingerichtet
(Home Assistant in einer aktuellen Version, ältere kennen diese Anmeldung nicht). Dann auf der Seite „System“ **„Home Assistant Discovery“ einschalten** und speichern.
Von Hand muss nichts angelegt werden.

| Freigabe im Addon | In Home Assistant sichtbar |
|---|---|
| keine | Temperaturen, Betriebsart, Status, „Abtauung läuft“, Abtauzähler, Störung, letzte Ablehnung |
| „Befehle über MQTT erlauben“ | zusätzlich Schalter „Betriebsart Emulation“ (aus = Bypass), Schwelle, Pufferzeit, Bypass und Emulation auf Zeit |
| manuelle Abtauung freigeschaltet | zusätzlich deren Status |
| beides | zusätzlich Tasten zum Starten und Abbrechen der manuellen Abtauung |

Der Schalter „Home Assistant Discovery“ betrifft nur dieses eine zusätzliche Topic:

| Topic | Inhalt |
|---|---|
| `homeassistant/device/arxd_<MAC>/config` | Beschreibung des Geräts für Home Assistant (retained), keine Messwerte |

| Situation | Was ist zu tun? |
|---|---|
| Home Assistant wird genutzt | einschalten, das Topic nicht löschen oder ändern |
| Home Assistant nutzt ein anderes Discovery-Präfix | dasselbe Präfix im Addon eintragen |
| Broker mit Zugriffsregeln (ACL) | dem Addon das Schreiben auf dieses Topic erlauben |
| nur ioBroker oder eigene Auswertung | ausgeschaltet lassen, das Topic wird nicht gebraucht |
| nach dem Ausschalten | nichts, das Addon löscht das Topic, und das Gerät verschwindet aus Home Assistant |
| Addon defekt oder ausgebaut | Topic von Hand löschen (siehe unten) |

Alle Topics unter `<präfix>/…` (Messwerte, Ereignisse, Befehle) laufen in beiden Stellungen unverändert weiter.

Von Hand löschen, z. B. im MQTT Explorer oder mit Mosquitto (Broker und `<MAC>` einsetzen, bei Bedarf
Zugangsdaten mit `-u` und `-P`):

```
mosquitto_pub -h <broker> -t homeassistant/device/arxd_<MAC>/config -r -n
```

„Letzte Ablehnung“ zeigt, warum ein Befehl oder eine manuelle Abtauung nicht ausgeführt wurde (Bedeutung der
Kürzel in [MQTT.md](MQTT.md)).

**Manuelle Abtauung (Alpha):** Die Taste **nicht in Automationen verwenden**. Es gelten dieselben
Bedingungen und Hinweise wie in der Weboberfläche: nur ausprobieren, wenn jemand danebensteht und das
Außengerät beobachtet.

Die Schwelle speichert die Mini als Rohwert. Der angezeigte Wert kann deshalb geringfügig vom eingegebenen
abweichen.

### MQTT-Broker und ioBroker

Das Addon ist für einen **Standard-MQTT-Broker wie Mosquitto** ausgelegt. Damit arbeiten Home Assistant
und ioBroker (Adapter **MQTT-Client**, `mqtt-client`) am selben Broker, auch gleichzeitig.

In der Instanz des Adapters unter **„Zusätzliche subscriptions“** `arxd/#` eintragen (bei geändertem Topic-Präfix
anpassen). Danach gibt es zwei Wege:

**Weg 1, mit Skript (empfohlen):** Das [Alias-Skript](iobroker/arxd-alias.js) legt fertige Datenpunkte mit Namen,
Einheiten und deutschen Texten an, auf Wunsch auch zum Steuern. Es läuft im JavaScript-Adapter, muss nur einmal
laufen. Oben im Skript stehen die wenigen Einstellungen, mindestens die Geräte-ID eintragen.

**Weg 2, ohne Skript** (`mqtt-client` ab Version 4.1.0): unter **„JSON für diese Topics in States aufteilen“**
`arxd/+/state, arxd/+/config` eintragen. Der Adapter legt dann für jeden Messwert einen eigenen Datenpunkt an. Diese
Datenpunkte lassen sich auch beschreiben, wenn „Befehle über MQTT erlauben“ eingeschaltet ist:
`config.en` (0 = Bypass, 1 = Emulation), `config.tThr` (°C), `config.smp` (s), `state.byp` und `state.emu` (min).
Alle anderen lehnt das Addon ab und sendet wieder den geltenden Wert. Die manuelle Abtauung geht nur über `cmd/mdf`.

> **ioBroker-Adapter `mqtt` als Broker: nicht unterstützt, Nutzung auf eigene Gefahr.**
> Er verhält sich nicht wie ein Standard-Broker: Er speichert auch Befehle und sendet Nachrichten mit
> Retain-Flag. Solche Befehle ignoriert das Addon. Wer ihn trotzdem zum Steuern einsetzt, muss
> **alle drei** Einstellungen setzen und die Funktion selbst prüfen:
>
> - „Nachrichten ohne "retain"-Flag senden“: **ein**
> - „States bei subscribe publizieren“: **aus** (neuere Versionen: „Nichts“)
> - „Eigene States beim Verbinden publizieren“: **aus**
>
> Ist nur die erste gesetzt, kann der Adapter **alte Befehle bei jedem Neuverbinden erneut senden, und das
> Addon führt sie aus**, bei entsprechender Freischaltung auch eine manuelle Abtauung.
> Für Probleme mit diesem Adapter gibt es keine Unterstützung. Abhilfe: Mosquitto verwenden.

## 7. Passwort vergessen

![Passwort zurücksetzen](bilder/webui_5_passwort_zuruecksetzen.png)

1. **Generalpasswort:** Auf der Anmeldeseite „Passwort vergessen?“ wählen. Mit dem Generalpasswort, das du
   bei der Sammelbestellung bekommen hast, setzt du ein neues Passwort. Das Generalpasswort kann nur das,
   es öffnet sonst nichts.
2. **Werkseinstellung (am Tisch):** Anlage spannungsfrei schalten, Addon abstecken und ausbauen, über einen
   USB-UART-Adapter versorgen. **Nach** dem Einschalten den Taster **BOOT** 10 s gedrückt halten. Alle
   Einstellungen des Addons (WLAN, MQTT, Passwörter) werden gelöscht, danach folgt die Ersteinrichtung
   (Abschnitt 6). Die Einstellungen der Regelung liegen in der Mini und bleiben erhalten.
   Home Assistant zeigt das Gerät danach weiter als nicht verfügbar an, bis das Addon wieder mit demselben
   Broker verbunden ist. Soll es ganz verschwinden, das Discovery-Topic von Hand löschen (Abschnitt 6,
   „Home Assistant“).

## 8. Fehlersuche

| Beobachtung | Mögliche Ursache | Abhilfe |
|---|---|---|
| Status „Fehler“, Meldung „Knoten folgt nicht“ | SW1 auf OFF, Stecker J5/J6 lose | SW1 auf ON, Stecker prüfen (spannungsfrei!) |
| Status „Fehler“, Fühler unplausibel | Fühler-Kabelbaum nicht in J5 | Stecker prüfen |
| Addon zeigt „Mini nicht verbunden“ | Kabel 3 lose | Kabel 3 an beiden Enden prüfen |
| Messwerte schwanken stark oder sind falsch | S50 nicht gesteckt (keine Masse) | beide S50-Stecker prüfen |
| Daikin meldet Fühlerfehler | Kabel 1 oder Kabel-Baum nicht richtig gesteckt | Steckverbindungen prüfen, im Zweifel Rückbau |
| Addon kommt nicht ins Heim-WLAN | Passwort falsch, Netz nur mit 5 GHz oder zu schwach | „Netze suchen“ auf der Seite „System“, Passwort mit „Passwort anzeigen“ prüfen |
| Weboberfläche nicht erreichbar | WLAN zu schwach, Addon ohne Verbindung | Sendeleistung erhöhen, Standort prüfen. Hilft das nicht, Anlage kurz spannungsfrei schalten |
| Mini oder Addon reagiert nicht wie erwartet | Gerät hängt | Seite „System“, ganz unten „Neustart“ |
| `http://<Gerätename>.local` geht nicht | das Netz leitet `.local` nicht weiter | IP-Adresse aus dem Router verwenden |
| Home Assistant findet das Addon nicht | Discovery nicht eingeschaltet (ab Werk aus), anderer Broker oder Betriebsart „Nur Access Point“ | Seite „System“ prüfen, denselben Broker verwenden |
| Bedienelemente fehlen in Home Assistant | Befehle über MQTT nicht erlaubt | auf der Seite „System“ freigeben |
| Befehl über MQTT ohne Wirkung | nicht freigegeben, Wert unzulässig oder mit Retain gesendet | „Letzte Ablehnung“ bzw. `<präfix>/event` ansehen, ohne Retain senden |

Im Zweifel: **SW1 auf OFF** oder Rückbau (Abschnitt 4). Dann arbeitet die Anlage wie ab Werk.

## 9. Technische Daten

| | Mini | WLAN-Addon |
|---|---|---|
| Mikrocontroller | ATmega32U4 | ESP32-C3 |
| Versorgung | aus der Daikin-5V, im Mittel ca. 30 mA | über die Mini, im Heim-WLAN im Mittel ca. 20 mA, Spitzen begrenzt auf ca. 120–160 mA |
| Platine | 64 × 50 mm | 56 × 42 mm |
| Anschlüsse | Fühler-Kabelbaum, S90, S50, Addon | Mini |
| Schutzlack | ja | ja |
| Funk | – | WLAN 2,4 GHz |

### Stromaufnahme aus der Daikin-5V

Ungefähre Mittelwerte, am Tisch gemessen, nicht an der Anlage:

| Betrieb | Strom |
|---|---|
| Mini allein | ca. 30 mA |
| Mini und Addon im Heim-WLAN mit MQTT, Sendeleistung „hoch“ | ca. 50 mA |
| Mini und Addon als Access Point | ca. 90 mA |
| während der Emulation zusätzlich | ca. 10 mA (geschätzt) |
| kurze Spitzen des Addons | begrenzt auf ca. 120–160 mA |

Auf der Daikin-Platine der untersuchten ARXD sitzt ein 5-V-Spannungsregler **NJM2884ADL3-05**. Laut Datenblatt liefert
er höchstens 500 mA. Er versorgt sehr wahrscheinlich auch den Fühleranschluss S90, das ist aber nicht nachgemessen.
Wie viel Strom die Daikin selbst davon braucht und wie warm der Regler im Betrieb wird, ist nicht bekannt. Die 500 mA
stehen dem Modul deshalb nicht voll zur Verfügung. Empfohlen ist das Heim-WLAN mit der niedrigsten Sendeleistung, die
zuverlässig funktioniert.
