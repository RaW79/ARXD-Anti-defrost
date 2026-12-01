# Nutzerhandbuch ARXD Anti-defrost

Version 0.1, Stand 2026-11-30. Gilt für Mini v0.1 und WLAN-Addon v0.1.

> Die Version 0.1 ist an der Anlage noch nicht erprobt. Angaben, die erst bei der Inbetriebnahme
> festgelegt werden, sind mit **[offen]** markiert.

## 1. Sicherheit

- **Die Masse (GND) der Daikin-Platine liegt auf Netzpotential.** Alles, was mit ihr verbunden ist,
  also Mini, Addon und die Kabel dazwischen, ist im Betrieb **lebensgefährlich berührbar**.
- Einbau, Ausbau und jedes Öffnen der Gehäuse nur bei **spannungsfreier Anlage**: Sicherung bzw.
  Hauptschalter aus, gegen Wiedereinschalten sichern, mindestens 10 Minuten warten (Kondensatoren der
  Daikin entladen sich).
- Mini und Addon nur in ihren **geschlossenen Gehäusen** betreiben. Keine Verbindung zu Metallteilen oder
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
| WLAN-Addon (optional) | programmiert |
| Kabel 3, 8-polig, ummantelt (optional) | Mini → WLAN-Addon |
| 4 Schrauben M3 × 25 | halten Deckel und Platine (schneiden ihr Gewinde selbst) |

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

1. **Deckel des Außengeräts** abnehmen. Der Schaltplan der Anlage klebt meist auf der Unterseite des Deckels.
   Ein Foto davon hilft später bei der Zuordnung der Fühler.
2. **Buchse S90** auf der Daikin-Platine suchen. Sie ist weiß, 6-polig und mit „S90“ beschriftet.
   Den Stecker des Fühler-Kabelbaums abziehen und in die Mini-Buchse **J5 „FUEHLER (vom Kabel)“** stecken.
3. **Kabel 1** von Mini **J6 „→ DAIKIN S90“** zur Buchse **S90** der Daikin-Platine stecken.
4. **Buchse S50** auf der Daikin-Platine suchen (2-polig). Den Stecker abziehen und in Mini **J9 „S50“** stecken.
5. **Kabel 2** von Mini **J10 „→ S50“** zur Buchse **S50** der Daikin-Platine stecken.
   **Wichtig:** S50 ist die einzige Masseverbindung der Mini. Beide S50-Stecker müssen eingerastet sein.
6. **Schalter SW1 auf ON** (Normalbetrieb). Mit OFF bleibt die Mini dauerhaft im Originalzustand.
7. Mit WLAN-Addon: **Kabel 3** in Mini **J8** stecken und durch den vorbereiteten Ausbruch unten im
   Gehäuse führen (siehe Abschnitt 6).
8. **Deckel** aufsetzen und die 4 Schrauben M3 × 25 durch Deckel und Platine in die Dome des Unterteils
   drehen, gleichmäßig über Kreuz, nicht überdrehen.
9. Die Mini im Außengerät befestigen: **Kabelseite nach unten**, nicht auf Metall, mit Kabelbindern
   durch die Laschen. **[offen: empfohlene Einbauposition]**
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

Ohne Addon arbeitet die Mini mit ihren **festen Einstellungen**: dem Werksstandard (Schwelle 1,0 °C,
Pufferzeit 21 min, Hysterese 0 K) bzw. den zuletzt gespeicherten Werten. Für den normalen Betrieb ist
nichts weiter nötig.

Änderungen ohne Addon sind über die **USB-Buchse** der Mini möglich, erfordern aber **Detailkenntnis**
(serielle Befehle) und sind nicht Teil dieses Handbuchs.

> ⚠️ **Lebensgefahr:** Die Mini liegt im eingebauten Zustand auf Netzpotential. Ein USB-Kabel verbindet
> dieses Potential direkt mit dem angeschlossenen Rechner und dessen Gehäuse. Im eingebauten Zustand darf
> USB **nur über eine galvanische USB-Trennung** (z. B. ein Modul mit ADuM3160) angeschlossen werden.
> Auch dann bleiben Mini, Trennmodul-Eingangsseite und Kabel bis zum Trennmodul berührungsgefährlich.
> Ohne Trennung nur am Tisch, mit der Mini **nicht** an der Daikin.

Für Einstellungen im laufenden Betrieb ist das WLAN-Addon vorgesehen.

## 6. WLAN-Addon

### Anschließen

Das Addon wird mit Kabel 3 an die Mini angeschlossen (Addon-Buchse **J1**) und von der Mini versorgt.
Es liegt ebenfalls auf Netzpotential und gehört in sein geschlossenes Gehäuse.
**[offen: Gehäuse und Montage des Addons]**

### Ersteinrichtung

1. Nach dem Einschalten öffnet das Addon einen eigenen WLAN-Hotspot. **[offen: Name des Hotspots]**
2. Mit dem Handy oder Laptop verbinden und die Einrichtungsseite öffnen. **[offen: Adresse]**
3. Heim-WLAN auswählen und das Passwort eingeben.
4. **Ein eigenes Passwort für die Weboberfläche festlegen.** Ohne Passwort geht es nicht weiter.
5. Das Addon verbindet sich mit dem Heim-WLAN. Danach ist die Weboberfläche im Heimnetz erreichbar.
   **[offen: Adresse/Name im Heimnetz]**

### Seite „Status“

![Status](bilder/webui_1_status.png)

- **Betriebszustand:** Emulation, Originalzustand (Bypass) oder Fehler, mit kurzer Erklärung.
- **Fühler** in der Reihenfolge der Pins am Stecker S90: Außenluft (Pin 1-2), Verdampfer (Pin 3-4, echter
  Wert und der Wert, den die Daikin sieht), Heißgas/Druckrohr (Pin 5-6). Die Namen sind nach Daikin-Handbuch
  vorbelegt und unter „System“ änderbar. Die Zuordnung von Pin 1-2 und 5-6 ist vermutet: Der Heißgasfühler
  wird bei laufendem Verdichter deutlich wärmer als außen.
- **Verlauf** der letzten Stunden.
- **Bypass für 2 Stunden:** Die Daikin sieht für 2 h den echten Fühler, danach läuft die Automatik
  von selbst weiter.

### Seite „Regelung“

![Regelung](bilder/webui_2_regelung.png)

| Einstellung | Bereich | Werksstandard | Wirkung |
|---|---|---|---|
| Automatik | an / aus | an | aus = dauerhaft Originalzustand |
| Schwelle | −10 … +5 °C | 1,0 °C | emuliert wird nur unterhalb |
| Pufferzeit | 4 … 43 min | 21 min | so lange wird der wärmste Wert gehalten |
| Hysterese | 0 … ca. 4 K | 0 K | gegen häufiges Umschalten |
| Bypass auf Zeit | 30 min … 24 h | – | danach automatisch wieder Automatik, auch nach Stromausfall |
| Puffer leeren | – | – | füllt den Puffer mit dem aktuellen Wert |

Der Werksstandard ist an jedem Regler markiert. Die Einstellungen werden in der Mini gespeichert und gelten
auch ohne WLAN. Die Grenzen sind fest in der Mini hinterlegt.

### Seite „System“

![System](bilder/webui_3_system.png)

- **WLAN:** Netzwerk, Passwort, Sendeleistung (Standard: mittel. Höher braucht mehr Strom aus der Daikin).
- **MQTT:** Broker, Zugangsdaten, Topic-Präfix, Sendeintervall. **Standard: nur lesen.** Mit „Befehle über
  MQTT erlauben“ lassen sich die Einstellungen auch über MQTT ändern. Dann kann das jeder mit Zugang zum
  Broker.
- **Fühler und Kalibrierung:** Namen und Kennwerte der Fühler, nur für die Anzeige in °C.
- **Firmware-Updates** für Addon und Mini. Während eines Mini-Updates (ca. 30 s) sieht die Daikin den echten
  Fühler, die Einstellungen bleiben erhalten.
- **Passwort ändern.**

### MQTT-Daten

**[offen: Topics und Datenformat werden mit der Addon-Firmware festgelegt]**

## 7. Passwort vergessen

![Passwort zurücksetzen](bilder/webui_5_passwort_zuruecksetzen.png)

1. **Generalpasswort:** Auf der Anmeldeseite „Passwort vergessen?“ wählen. Mit dem Generalpasswort, das du
   bei der Sammelbestellung bekommen hast, setzt du ein neues Passwort. Das Generalpasswort kann nur das,
   es öffnet sonst nichts.
2. **Werkseinstellung (am Tisch):** Anlage spannungsfrei schalten, Addon abstecken und ausbauen, über einen
   USB-UART-Adapter versorgen. **Nach** dem Einschalten den Taster **BOOT** 10 s gedrückt halten. Alle
   Einstellungen des Addons (WLAN, MQTT, Passwörter) werden gelöscht, danach folgt die Ersteinrichtung
   (Abschnitt 6). Die Einstellungen der Regelung liegen in der Mini und bleiben erhalten.

## 8. Fehlersuche

| Beobachtung | Mögliche Ursache | Abhilfe |
|---|---|---|
| Status „Fehler“, Meldung „Knoten folgt nicht“ | SW1 auf OFF, Stecker J5/J6 lose | SW1 auf ON, Stecker prüfen (spannungsfrei!) |
| Status „Fehler“, Fühler unplausibel | Fühler-Kabelbaum nicht in J5 | Stecker prüfen |
| Addon zeigt „Mini nicht verbunden“ | Kabel 3 lose | Kabel 3 an beiden Enden prüfen |
| Messwerte schwanken stark oder sind falsch | S50 nicht gesteckt (keine Masse) | beide S50-Stecker prüfen |
| Daikin meldet Fühlerfehler | Kabel 1 oder Kabel-Baum nicht richtig gesteckt | Steckverbindungen prüfen, im Zweifel Rückbau |
| Weboberfläche nicht erreichbar | WLAN zu schwach, Addon ohne Verbindung | Sendeleistung erhöhen, Standort prüfen |

Im Zweifel: **SW1 auf OFF** oder Rückbau (Abschnitt 4). Dann arbeitet die Anlage wie ab Werk.

## 9. Technische Daten

| | Mini | WLAN-Addon |
|---|---|---|
| Mikrocontroller | ATmega32U4 | ESP32-C3 |
| Versorgung | aus der Daikin-5V, ca. 20–25 mA | über die Mini, begrenzt auf ca. 120–160 mA |
| Platine | 64 × 50 mm | 56 × 42 mm |
| Anschlüsse | Fühler-Kabelbaum, S90, S50, Addon | Mini |
| Schutzlack | ja | ja |
| Funk | – | WLAN 2,4 GHz |
