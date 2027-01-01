# ARXD Anti-defrost

Nachrüstmodul gegen unnötige Abtauzyklen der Daikin-Außeneinheit **ARXD 25/35** (Innengerät ATXD) im Heizbetrieb.

> **Status (1. Januar 2027):** Hardware v0.1, Firmware **1.0.1** für das WLAN-Addon und **1.0.0** für die Mini. Die Dateien liegen unter [Releases](https://github.com/RaW79/ARXD-Anti-defrost/releases).
> Die erste Kleinserie (20 Minis, 20 Addons) ist gefertigt.
>
> **Getestet** am Tisch und seit dem 24. Dezember 2026 an einer Anlage im Heizbetrieb: Messung, Bypass, Bedienung,
> Updates und MQTT. Emulation und Abtauung werden an dieser Anlage weiter aufgezeichnet.
> Die Stromaufnahme ist am Tisch überprüft, empfohlen ist der Betrieb im Heim-WLAN (802.11b ist abgeschaltet).
>
> **Keine Plug-&-Play-Lösung.** Das Modul greift in die Regelung der Außeneinheit ein. Es ist für Nutzer
> gedacht, die ihre Anlage beobachten und die Werte selbst beurteilen können.

## Das Problem

Im Heizbetrieb regelt die Außeneinheit ihr Expansionsventil so, dass die Temperatur am Verdampfer zeitweise
stark schwankt. Die Daikin deutet diese kurzen Einbrüche als Vereisung und startet eine Abtauung, obwohl der
Verdampfer noch eisfrei ist. Jede unnötige Abtauung kostet Energie und Heizleistung.

## Funktionsweise

Das Modul sitzt im Außengerät zwischen dem Fühler-Kabelbaum und der Daikin-Platine. Es misst den echten
Verdampfer-Fühler laufend und gibt der Daikin den **höchsten Wert der letzten Minuten** weiter. Kurze
Einbrüche verschwinden dadurch. Eine echte Vereisung wird nach spätestens der eingestellten Pufferzeit
durchgereicht, und sobald es wärmer wird oder eine Abtauung läuft, sieht die Daikin wieder den echten Fühler.

![Blockschaltbild](docs/bilder/blockschaltbild.png)

![ARXD Anti-defrost – Stromlaufplan der Mini](docs/bilder/stromlaufplan.png)

Sicherheit steht dabei an erster Stelle:

- **Stromlos ist Originalzustand.** Die Umschaltung erfolgt über Halbleiter-Relais. Ohne Versorgung,
  bei einem Reset, Absturz oder Update ist der Fühler direkt mit der Daikin verbunden.
- **Watchdog in Hardware:** Fehlt das Lebenszeichen der Firmware, fällt das Modul nach etwa 2 s in den
  Originalzustand.
- **Schalter SW1:** OFF erzwingt dauerhaft den Originalzustand, unabhängig von der Firmware.
- **Feste Grenzen:** Pufferzeit höchstens 43 min, Schwelle höchstens +5 °C. Sie lassen sich auch über
  das WLAN nicht überschreiten.
- Es wird nichts an der Daikin-Platine verändert oder gelötet. Alle Verbindungen sind gesteckt, der
  Rückbau ist jederzeit möglich.

## Betriebsarten

| Betriebsart | Was die Daikin sieht | Wofür |
|---|---|---|
| **Bypass** (ab Werk) | immer den echten Fühler | Zuerst einige Tage das Abtauverhalten der eigenen Anlage aufzeichnen |
| **Emulation** | das Maximum der letzten Minuten (Standard 21 min), über der Schwelle den echten Fühler | Unnötige Abtauungen unterdrücken |
| **Emulation auf Zeit** | wie Emulation, für 1 bis 1440 min, danach wieder Bypass | Die Emulation ausprobieren, ohne danebenzustehen |
| **Bypass auf Zeit** | den echten Fühler für 1 bis 1440 min, danach wieder Emulation | Vergleich mit dem Werkszustand |
| **Manuelle Abtauung** (Alpha) | einen langsam abgesenkten Wert, bis die Daikin selbst abtaut | Abtauung von Hand anstoßen, auf eigene Gefahr |

Alle Wechsel zwischen echtem und emuliertem Wert laufen **ohne Sprung**: Der Wert wird in höchstens
etwa 2 Minuten nachgeführt. Nur wenn eine Abtauung beginnt, sieht die Daikin sofort den echten Fühler.
Timer und Abläufe steuert die Mini selbst, sie laufen auch weiter, wenn das WLAN ausfällt.

## Komponenten

### Mini

Das eigentliche Modul. Es wird aus der 5-V-Versorgung der Daikin-Fühler gespeist (ca. 30 mA) und arbeitet
eigenständig, auch ohne WLAN. Platine 64 × 50 mm.

Für Einstellungen im laufenden Betrieb ist das **WLAN-Addon** vorgesehen. Ab Werk ist die Betriebsart
**Bypass** eingestellt, die Mini misst dann nur. Einmal über das Addon auf Emulation gestellt, arbeitet sie mit den gespeicherten Einstellungen auch
**ohne Addon** dauerhaft weiter. Änderungen über die USB-Buchse sind möglich, erfordern aber Detailkenntnis und im
eingebauten Zustand zwingend eine **galvanische USB-Trennung, z. B. mit einem ADuM3160**. Ohne Trennung besteht
**Lebensgefahr**, weil die Mini auf Netzpotential liegt.

![Mini](docs/bilder/mini_platine.png)

Gehäuse aus Kunstharz (3D-Druck), Kabelausgänge unten, Warnhinweis auf dem Deckel:

![Gehäuse der Mini](docs/bilder/mini_gehaeuse.png)

### WLAN-Addon (optional)

Wird per Kabel an die Mini gesteckt. Es zeigt alle Messwerte an, erlaubt Einstellungen und Firmware-Updates
und sendet die Daten per MQTT. Platine 56 × 42 mm. Das Addon wird **ohne Gehäuse** geliefert, ein passendes
Kunststoffgehäuse wählt der Käufer selbst (Hinweise im [Nutzerhandbuch](docs/Nutzerhandbuch.md)).

![WLAN-Addon](docs/bilder/addon_platine.png)

## Einbaubeispiel

Beispiel aus einer Anlage, zum Vergrößern anklicken. Maßgeblich ist das [Nutzerhandbuch](docs/Nutzerhandbuch.md). Einbau nur bei
**spannungsfreier Anlage**.

| Mini im Außengerät | Mini mit offenem Deckel (nur zur Ansicht) |
|---|---|
| [<img src="docs/bilder/einbau_1_mini_geschlossen.jpg" width="300" alt="Mini im Außengerät">](docs/bilder/einbau_1_mini_geschlossen.jpg) | [<img src="docs/bilder/einbau_2_mini_offen.jpg" width="300" alt="Mini mit offenem Deckel">](docs/bilder/einbau_2_mini_offen.jpg) |

| WLAN-Addon im Gehäuse am Außengerät | WLAN-Addon von der Seite |
|---|---|
| [<img src="docs/bilder/einbau_3_addon.jpg" width="300" alt="WLAN-Addon am Außengerät">](docs/bilder/einbau_3_addon.jpg) | [<img src="docs/bilder/einbau_4_addon_seite.jpg" width="300" alt="WLAN-Addon von der Seite">](docs/bilder/einbau_4_addon_seite.jpg) |

Das Addon ist hier unter einem Vordach montiert. Im Freien die Kabeleinführung nach unten ausrichten.

## Weboberfläche

Die Bilder zeigen die Oberfläche der Addon-Firmware 1.0.1 mit Beispielwerten.

**[Bedienbare Demo im Browser](https://raw79.github.io/ARXD-Anti-defrost/demo/)**: dieselbe Oberfläche mit
simulierten Werten, ohne Gerät zum Ausprobieren.

| Status | Regelung |
|---|---|
| ![Status](docs/bilder/webui_1_status.png) | ![Regelung](docs/bilder/webui_2_regelung.png) |

| System | Manuelle Abtauung (Alpha) |
|---|---|
| ![System](docs/bilder/webui_3_system.png) | ![Manuelle Abtauung](docs/bilder/webui_6_manuelle_abtauung.png) |

Die Oberfläche ist durch ein eigenes Passwort geschützt, nach 30 Minuten ohne Bedienung (im Access Point nach 5 Minuten)
ist eine neue Anmeldung nötig.

## MQTT

Das Addon sendet alle Messwerte per MQTT, standardmäßig nur lesend. Für eigene Auswertungen wichtig: Es wird
immer der Wert mitgesendet, **den die Daikin tatsächlich sieht**, dazu der echte Fühler, die Betriebsart und
jede erkannte Abtauung mit Dauer und Höchsttemperatur. Ein eigenes Topic meldet „Abtauung läuft“, damit kann
z. B. eine Shelly ein eigenes, zugelassenes Gerät schalten. Die Platine selbst schaltet
keine Netzspannung.

Topics, Felder und Befehle: **[docs/MQTT.md](docs/MQTT.md)**

Das Addon kann sich selbst bei **Home Assistant** anmelden (Discovery, ab Werk aus). Für **ioBroker** ist
der Adapter `mqtt-client` vorgesehen, mit [Alias-Skript](docs/iobroker/arxd-alias.js) oder ohne. Einrichtung im
[Nutzerhandbuch](docs/Nutzerhandbuch.md).

## Nutzerhandbuch

Einbau, Bedienung, Weboberfläche und Fehlersuche: **[docs/Nutzerhandbuch.md](docs/Nutzerhandbuch.md)**

## Firmware

Aktuell sind **Addon 1.0.1** und **Mini 1.0.0**. Jedes Release enthält immer alle Dateien, Download unter
**[Releases](https://github.com/RaW79/ARXD-Anti-defrost/releases)**:

| Datei | Wofür |
|---|---|
| `arxd_addon_1.0.1_web` | Update des Addons über die Weboberfläche |
| `arxd_mini_1.0.0_web` | Update der Mini über die Weboberfläche des Addons (der normale Weg) |
| `arxd_mini_1.0.0_usb` | Update der Mini über USB, ohne Addon (nur für Erfahrene) |

**Zuerst das Addon, dann die Mini aktualisieren.** Zeigt die Mini schon 1.0.0, ist an ihr nichts zu
ändern. Die ersten beiden Zahlen der Version müssen bei Mini und Addon gleich sein. Die Schritte stehen im
[Nutzerhandbuch](docs/Nutzerhandbuch.md), Abschnitt 2a.

Die Dateien sind Updates für die gelieferten, bereits programmierten Module. Eine leere Mini braucht zwingend ein
ISP-Programmiergerät (z. B. USBasp) mit zusätzlichen Konfigurationseinstellungen.

Die Regelung basiert auf dem Prinzip aus
[DIYDaveJ/Daikin-anti-defrost](https://github.com/DIYDaveJ/Daikin-anti-defrost).

## Sicherheit

- **Die Masse der Daikin-Platine liegt auf Netzpotential.** Mini und Addon sind im eingebauten Zustand
  **nicht berührungssicher**. Sie werden nur in geschlossenen, isolierenden Gehäusen betrieben.
- Einbau und Ausbau nur bei **spannungsfreier Anlage**.
- USB an der Mini im eingebauten Zustand **nur über eine galvanische USB-Trennung** (z. B. ADuM3160).
- Die Flash-Schnittstelle des Addons **nur am Tisch**, nie im eingebauten Zustand.
- Eingriffe in die Anlage können Garantie oder Gewährleistung beeinträchtigen. Nutzung auf eigene
  Verantwortung, ohne Gewähr.

## Lizenz

Texte und Bilder in diesem Repository: [CC BY-SA 4.0](LICENSE). Teilen und Bearbeiten ist erlaubt, mit
Namensnennung und unter gleichen Bedingungen.

Dieses Projekt steht in keiner Verbindung zu Daikin Industries, Ltd. „Daikin“, „ARXD“ und „ATXD“ werden nur
zur Bezeichnung der kompatiblen Geräte verwendet.
