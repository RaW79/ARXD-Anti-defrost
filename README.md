# ARXD Anti-defrost

Nachrüstmodul gegen unnötige Abtauzyklen der Daikin-Außeneinheit **ARXD 25/35** (Innengerät ATXD) im Heizbetrieb.

> **Status:** Version 0.1. Eine erste Kleinserie ist gefertigt, die Inbetriebnahme an der Anlage steht aus.
> Dieses Repository informiert über Funktion und Bedienung. Fertigungsdaten und Firmware werden derzeit nicht
> veröffentlicht.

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

## Komponenten

### Mini

Das eigentliche Modul. Es wird aus der 5-V-Versorgung der Daikin-Fühler gespeist (ca. 20–25 mA) und arbeitet
eigenständig, auch ohne WLAN. Platine 64 × 50 mm.

**Ohne WLAN-Addon** läuft die Mini mit ihren festen Einstellungen (Werksstandard bzw. zuletzt gespeicherte
Werte). Änderungen über die USB-Buchse sind möglich, erfordern aber Detailkenntnis und im eingebauten Zustand
zwingend eine **galvanische USB-Trennung, z. B. mit einem ADuM3160**. Ohne Trennung besteht **Lebensgefahr**,
weil die Mini auf Netzpotential liegt. Für Einstellungen im Betrieb ist das WLAN-Addon vorgesehen.

![Mini](docs/bilder/mini_platine.png)

Gehäuse aus Kunstharz (3D-Druck), Kabelausgänge unten, Warnhinweis auf dem Deckel:

![Gehäuse der Mini](docs/bilder/mini_gehaeuse.png)

### WLAN-Addon (optional)

Wird per Kabel an die Mini gesteckt. Es zeigt alle Messwerte an, erlaubt Einstellungen und Firmware-Updates
und sendet die Daten per MQTT. Platine 56 × 42 mm.

![WLAN-Addon](docs/bilder/addon_platine.png)

## Weboberfläche (Entwurf)

| Status | Regelung |
|---|---|
| ![Status](docs/bilder/webui_1_status.png) | ![Regelung](docs/bilder/webui_2_regelung.png) |

| System | Anmeldung |
|---|---|
| ![System](docs/bilder/webui_3_system.png) | ![Anmeldung](docs/bilder/webui_4_anmeldung.png) |

## Nutzerhandbuch

Einbau, Bedienung, Weboberfläche und Fehlersuche: **[docs/Nutzerhandbuch.md](docs/Nutzerhandbuch.md)**

## Firmware

Die Regelung basiert auf dem Prinzip aus
[DIYDaveJ/Daikin-anti-defrost](https://github.com/DIYDaveJ/Daikin-anti-defrost).

## Sicherheit

- **Die Masse der Daikin-Platine liegt auf Netzpotential.** Mini und Addon sind im eingebauten Zustand
  **nicht berührungssicher**. Sie werden nur in den geschlossenen, isolierenden Gehäusen betrieben.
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
