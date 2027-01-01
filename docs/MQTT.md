# MQTT-Schnittstelle des WLAN-Addons

Gilt für Mini und Addon ab Firmware 1.0.0, auch für Addon 1.0.1. Angaben wie „ab Addon 0.1.14“ betreffen nur ältere Vorabversionen, in 1.0.0 ist alles
enthalten. `<p>` ist das Topic-Präfix aus der Weboberfläche (Standard `arxd/<ID>`, `<ID>` =
letzte vier Hex-Ziffern der MAC). MQTT ist **standardmäßig nur lesend**. Befehle gehen erst, wenn in der
Weboberfläche „Befehle über MQTT erlauben“ eingeschaltet ist. Ohne Heim-WLAN (Betriebsart „Nur Access Point“) gibt es
kein MQTT.

Temperaturen in °C mit einer Nachkommastelle, `null` = Fühler unplausibel oder nicht umrechenbar. Rohwerte in
ADC-Counts 0..1023 (höher = wärmer). Die °C-Werte hängen an der Kalibrierung
(R25, B, Widerstand der Daikin-Platine). Bis zur Kalibrierung stimmen sie nur ungefähr, die Rohwerte bleiben gültig.

## Übersicht

| Topic | Inhalt | Retained | Wann |
|---|---|---|---|
| `<p>/status` | `online` / `offline` (Last Will) | ja | beim Verbinden, `offline` bei Verbindungsverlust |
| `<p>/state` | JSON mit allen Messwerten | nein | alle *Sendeintervall* s (Standard 5 s) |
| `<p>/config` | JSON mit den Einstellungen der Mini | ja | beim Verbinden und bei jeder Änderung |
| `<p>/defrost` | `ON` / `OFF`: Abtauung läuft | ja | beim Verbinden und sofort bei Änderung |
| `<p>/event` | JSON je Ereignis | nein (QoS 1) | sofort |
| `<discovery-präfix>/device/arxd_<MAC>/config` | Anmeldung bei Home Assistant (ab Addon 0.1.14) | ja | nur wenn auf der Seite „System“ eingeschaltet (ab Werk aus): einige Sekunden nach dem Verbinden und bei Änderung der Freigaben. Wird beim Ausschalten gelöscht |

## `<p>/state`

```json
{"conn":true,"ver":"1.0.0","t":12345,"mode":"E","op":"emulation","status":"emulation","flags":0,
 "real":330,"node":341,"s2":352,"s6":610,"target":341,"dac":1366,"max":341,"thr":350,"byp":0,
 "tOut":1.4,"tEvap":-0.6,"tSees":0.2,"tHot":38.5,"tMax":0.2,"tThr":1.0,
 "df":{"total":17,"h24":9,"lastS":312,"sinceMin":48,"active":false},
 "link":{"ok":12034,"bad":1,"rep":0,"fail":0,"over":0},
 "vcc":{"avg":4.99,"min":4.98,"max":5.00,"minMini":4.96,"lo":4.96,"loTs":1798353957,"loAgoS":5657,"cal":true}}
```

| Feld | Bedeutung |
|---|---|
| `conn` | Mini antwortet (letzte Telemetrie jünger als 6 s, vor Addon 0.1.13: 3 s). Antwortet sie nicht, ist `conn` = false, `mode` = `-` und `status` = `offline`, alle übrigen Werte sind `null` (vor Addon 0.1.14 fehlten diese Felder zum Teil). Nur `link` zählt weiter |
| `ver` | Firmware der Mini |
| `t` | Laufzeit der Mini in s |
| `mode` | `B` Bypass (Daikin sieht den echten Fühler), `E` Emulation, `F` Fehler |
| `op` | **Betriebsart** = was eingestellt ist (ab Addon 0.1.13): `bypass`, `emulation`, `bypass_timer`, `emulation_timer` (auf Zeit) |
| `status` | **Status** = was die Mini gerade tut (ab Addon 0.1.13): `bypass`, `bypass_wait` (Betriebsart Emulation, wartet auf Kälte), `bypass_defrost` (Abtauung läuft), `transition` (Rampe), `emulation`, `manual_defrost`, `fault`, `offline` |
| `flags` | Bitfeld, dezimal, Bedeutung der Bits siehe unten |
| `real` / `tEvap` | **echter** Verdampferfühler |
| `node` / `tSees` | **Wert, den die Daikin gerade sieht** (in Emulation der vorgespielte, sonst der echte) |
| `s2` / `tOut` | S90 Pin 1-2, Außenluft (R1T) |
| `s6` / `tHot` | S90 Pin 5-6, Heißgas/Druckrohr (R3T; wird nur gemessen) |
| `target` | Sollwert der Emulation |
| `dac` | Ausgangscode des DAC (0..4095) |
| `max` / `tMax` | Maximum des Ringpuffers |
| `thr` / `tThr` | eingestellte Schwelle |
| `byp` | Restzeit „Bypass auf Zeit“ in min (0 = aus) |
| `emu` | Restzeit „Emulation auf Zeit“ in min (0 = aus) |
| `ramp` | Übergang läuft (Rampe zwischen echtem Fühler und Puffer-Maximum, Flag 128) |
| `timerEnd` | zuletzt beendeter Timer seit Start des Addons: `kind` (`byp`/`emu`), `expired` (abgelaufen oder vorzeitig beendet), `ts`, `agoS`; alle Felder `null` = noch keiner (vor Addon 0.1.14: `timerEnd` selbst `null`) |
| `mdf` | manuelle Abtauung (ALPHA, ab Mini 0.1.6): `0` aus, `1` Absenken, `2` Halten an der Untergrenze |
| `mdfS` | Sekunden seit ihrem Start |
| `mdfLast` | letzte manuelle Abtauung seit Start des Addons: `res` (`R` Daikin hat abgetaut, `T` Timeout, `A` abgebrochen, `F` Fehler), `durS`, `tSeesReact`, `tEvapMin`, `tSeesEnd`, `tOut`, `ts`, `agoS` (Bedeutung wie bei den Ereignissen); alle Felder `null` = noch keine (vor Addon 0.1.14: `mdfLast` selbst `null`) |
| `df.total` | Abtauungen seit Werksreset des Addons (dauerhaft gespeichert) |
| `df.h24` | Abtauungen der letzten 24 h (−1 = Uhrzeit unbekannt) |
| `df.lastS` | Dauer der letzten Abtauung in s |
| `df.sinceMin` | Minuten seit dem Ende der letzten Abtauung (65535 = seit dem Start der Mini noch keine) |
| `df.active` | Abtauung läuft (wie `<p>/defrost`) |
| `vcc` | Versorgung der Mini (= Daikin-5V) in V, ab Mini 0.1.9 / Addon 0.1.12: `avg`, `min`, `max` der letzten 5 s, `minMini` seit Start der Mini, `lo` tiefster Wert seit Start des Addons bzw. seit der Kalibrierung (`loTs` Zeitpunkt), `cal` = kalibriert. Ohne Kalibrierung nur relativ (±10 %). Alle Felder `null` = keine Messung, z. B. ältere Mini (vor Addon 0.1.14: `vcc` selbst `null`) |
| `link` | Übertragung Mini → Addon seit Start des Addons (ab Addon 0.1.13): `ok` gültige Zeilen, `bad` fehlerhafte Zeilen, `rep` wiederholte Befehle, `fail` Befehle ohne Antwort, `over` Pufferüberläufe im Addon |

**Für Diagramme:** `tSees` ist der Wert, mit dem die Daikin tatsächlich regelt. `tEvap` ist der echte Fühler.
Während einer Abtauung ist die Mini im Bypass, dann sind beide gleich. Wer nur den vorgespielten Wert aufzeichnet,
sieht die Abtauung nicht (Forum #417).

**Bits in `flags`** (mehrere gleichzeitig möglich, Werte addieren sich):

| Wert | Bedeutung |
|---|---|
| 1 | echter Fühler unplausibel (offen oder Kurzschluss) |
| 2 | Wert an der Daikin folgt der Vorgabe nicht (SW1 auf OFF, Relais, Steckverbindung) |
| 4 | Betriebsart Bypass eingestellt |
| 8 | Umschaltung läuft (3 s) |
| 16 | Ausgang der Mini antwortet nicht |
| 32 | Bypass auf Zeit aktiv |
| 64 | Abtauung erkannt und läuft |
| 128 | Übergang läuft (Rampe zwischen echtem Fühler und Puffer-Maximum) |

## `<p>/config`

```json
{"en":0,"thr":350,"smp":5,"bufMin":21,"tThr":1.0}
```

`en` Betriebsart (0 = Bypass, 1 = Emulation), `thr` Schwelle in Counts, `smp` Abtastintervall in s,
`bufMin` Pufferlänge in min, `tThr` Schwelle in °C. Die Hysterese wird ab Addon 0.1.3 weder angezeigt noch per MQTT
eingestellt, die Weboberfläche setzt sie beim Speichern auf 0.

## `<p>/defrost`

`ON`, sobald die Mini eine Abtauung erkennt, und `OFF` an deren Ende. Erkennung (fest in der Mini): Der
Verdampfer steigt von unter ca. +1 °C innerhalb von 10 min auf über ca. +8 °C und fällt danach wieder unter
+1 °C. **`ON` kommt also erst einige Minuten nach dem tatsächlichen Abtaubeginn**, sobald der Tauscher über
+8 °C liegt. Bleibt er länger als 20 min warm, gilt das nicht als Abtauung, und es kommt `OFF` ohne Zählung.

Die Erkennung läuft in jeder Betriebsart, auch im Bypass. Verliert das Addon die Verbindung zur
Mini, meldet es `OFF` (ab Addon 0.1.4).

## `<p>/event`

Jedes Ereignis ist ein JSON mit `ev` (Art), `ts` (Unixzeit, `null` solange die Uhrzeit unbekannt ist) und
`miniT` (Laufzeit der Mini in s). Ohne MQTT-Verbindung warten höchstens 8 Ereignisse und gehen nach dem
Wiederverbinden raus.

Die meisten Ereignisse enthalten zusätzlich die aktuellen Temperaturen `tOut`, `tEvap`, `tSees`, `tHot`.

| `ev` | Zusatzfelder | Bedeutung |
|---|---|---|
| `defrost_start` | `cycleMin` + Temperaturen | Abtauung erkannt. `cycleMin` = Minuten seit dem Ende der vorigen (`null` = unbekannt) |
| `defrost_end` | `durS`, `cycleMin`, `tEvapMax`, `total` + Temperaturen | Abtauung beendet und gezählt. `tEvapMax` = wärmster Verdampferwert während der Abtauung |
| `defrost_discarded` | `durS`, `tEvapMax` + Temperaturen | länger als 20 min warm, nicht gezählt (z. B. Stillstand bei mildem Wetter) |
| `mode` | `from`, `to`, `flags` + Temperaturen | Wechsel der Betriebsart (`B`/`E`/`F`) |
| `timer_start` | `kind` (`byp`/`emu`), `min` | Bypass auf Zeit bzw. Emulation auf Zeit gestartet |
| `timer_end` | `kind`, `expired`, `mode` | Timer zu Ende. `expired` = abgelaufen (sonst vorzeitig beendet). `mode` = Betriebsart danach; nach einer Emulation auf Zeit zunächst noch `E` mit Rampe |
| `mini_restart` | `lostDefrost`, `lostTimer`, `lostMdf`, `mode` | Mini neu gestartet (Laufzeit kleiner geworden). `lostDefrost`, `lostTimer` bzw. `lostMdf` = eine laufende Abtauung, ein laufender Timer bzw. eine manuelle Abtauung ging dabei verloren |
| `mdf_start` | `source` (`web`/`mqtt`), `floorC`, `rateK`, `stepS`, `timeoutMin` + Temperaturen | Manuelle Abtauung gestartet (ALPHA). `floorC` = Untergrenze |
| `mdf_reacted` | `durS`, `tSeesReact`, `tEvapMin`, `tSeesEnd`, `tOutReact` + Temperaturen | **Die Daikin hat abgetaut.** `tSeesReact` = was sie sah, als der echte Tauscher am kältesten war (kurz danach hat sie entschieden). `tEvapMin` = kältester echter Tauscher, `tOutReact` = Außenluft zu diesem Zeitpunkt. `durS` = Dauer bis zur Reaktion |
| `mdf_timeout` | wie `mdf_reacted` | Keine Reaktion bis zum Timeout, der Wert geht mit Rampe zurück |
| `mdf_aborted` | wie `mdf_reacted` | abgebrochen (Weboberfläche, `cmd/mdf` = 0, Wechsel der Betriebsart, Werkseinstellung der Mini) |
| `mdf_fault` | wie `mdf_reacted` | wegen eines Fehlers beendet (Fühler, DAC, Knoten folgt nicht) |
| `cmd_rejected` | `topic`, `reason` | Befehl nicht ausgeführt. `reason` (ab Addon 0.1.14): `value` keine gültige Zahl oder kein gültiges JSON, `disabled` Befehle über MQTT nicht erlaubt, `range` außerhalb der Grenzen (Meldung der Mini), `field` Feld oder Topic unbekannt, nicht erlaubt oder mehr als ein Feld, `mini` Mini nicht verbunden, im Update oder ohne Bestätigung |
| `cmd_dropped` | `count` | So viele Befehle gingen verloren, weil zu viele auf einmal kamen (ab Addon 0.1.4) |
| `cmd_failed` | `topic`, `reason` | nur Addon 0.1.13, ab 0.1.14 ersetzt durch `cmd_rejected` mit `reason` = `mini` bzw. `range` |
| `vcc_low` | `min`, `avg`, `cal`, `mode` | Versorgung der Mini unter 4,6 V (mit Kalibrierfaktor; ab Addon 0.1.12). Erneut erst, nachdem sie wieder über 4,7 V lag |
| `mdf_refused` | `source`, `check` | Start abgelehnt. `check` = erste nicht erfüllte Bedingung (`show`, `mini`, `idle`, `fault`, `df`, `cold`, `out`, `heat`, `floor` = Untergrenze läge nicht unter dem aktuellen Wert) |

**Schwelle der Daikin ermitteln:** `mdf_reacted` mit `tSeesReact` und `tOutReact` über mehrere Versuche sammeln. Die
Daikin entscheidet wahrscheinlich nicht nur nach einem festen Wert (Mindestlaufzeit, Zeit unter einer Temperatur oder
eine Kurve über der Außentemperatur können mitspielen), der Wert ist deshalb ein Anhaltspunkt.

Beispiel:

```json
{"ev":"defrost_end","ts":1797250000,"miniT":51234,"durS":312,"cycleMin":48,"tEvapMax":14.8,"total":17,
 "tOut":0.9,"tEvap":0.6,"tSees":0.6,"tHot":41.0}
```

Damit lassen sich Abtauhäufigkeit, Abtaudauer, Laufzeit zwischen den Abtauungen und die maximale
Verdampfertemperatur gegen Außentemperatur auswerten. Leistungsaufnahme und Luftfeuchte misst das Addon nicht.
Die kommen von außen (z. B. Shelly, Wetterstation) in dieselbe Datenbank.

## Befehle (nur mit „Befehle über MQTT erlauben“)

| Topic | Wert | Wirkung |
|---|---|---|
| `<p>/set/en` | `0` / `1` | Betriebsart Bypass / Emulation |
| `<p>/set/thr` | °C | Schwelle (−10 bis ca. +5 °C, sonst `range`) |
| `<p>/set/smp` | 1..10 | Abtastintervall in s |
| `<p>/cmd/byp` | Minuten | Bypass auf Zeit, danach Emulation (stellt die Betriebsart auf Emulation). `0` beendet ihn. Vor Mini 0.1.8 nur in der Betriebsart Emulation |
| `<p>/cmd/emu` | Minuten | Emulation auf Zeit, danach Bypass (stellt die Betriebsart auf Bypass). `0` beendet sie. Vor Mini 0.1.8 nur in der Betriebsart Bypass |
| `<p>/cmd/clr` | beliebig | Ringpuffer mit dem aktuellen Wert füllen |
| `<p>/cmd/mdf` | `1` / `0` | Manuelle Abtauung starten / abbrechen (ALPHA, auf eigene Gefahr). Nur wenn sie auf der Systemseite freigeschaltet ist. Alle Bedingungen müssen erfüllt sein. Ablehnung kommt als Ereignis `mdf_refused` |

Die Mini prüft alle Grenzen selbst. Unzulässige Werte lehnt sie ab.

**JSON-Variante (ab Addon 0.1.14), gedacht für den ioBroker-Adapter `mqtt-client`:** `<p>/config/set` nimmt
`{"en":1}`, `{"tThr":1.5}` oder `{"smp":5}` an, `<p>/state/set` nimmt `{"byp":60}` oder `{"emu":120}` an.
Immer genau ein Feld je Nachricht, höchstens 128 Byte. Wirkung, Freigabe und Grenzen sind dieselben wie oben. `thr`
(Rohwert) und `mdf` werden hier abgelehnt.

**Rückmeldung (ab Addon 0.1.14):** Nach jedem Befehl sendet das Addon `<p>/config` (Einstellungen) bzw. `<p>/state`
(Timer, Puffer, manuelle Abtauung) mit dem Wert, der jetzt gilt, auch nach einer Ablehnung und bei gesperrter
Freigabe. Folgen Befehle schnell aufeinander, höchstens einmal je Sekunde.

Ab Addon 0.1.4 gilt außerdem:

- Die Nachricht muss eine Zahl sein, bei `set/en` und `cmd/mdf` genau `0` oder `1`. Texte wie `ON` oder leere
  Nachrichten werden abgelehnt (`cmd_rejected`). Ausnahme ist `cmd/clr`.
- **Befehle ohne Retain senden.** Gespeicherte (retained) Befehle beachtet das Addon nicht, sonst liefen sie bei jedem
  Verbinden erneut.
- **Der ioBroker-Adapter `mqtt` als Broker wird nicht unterstützt.** Gründe und Risiken stehen im
  [Nutzerhandbuch](Nutzerhandbuch.md), Abschnitt „MQTT-Broker und ioBroker“.

## Beispiel: Shelly schaltet bei Abtauung einen Ausgang

Die Platine schaltet selbst keine Netzspannung. Wer bei Abtauung einen Verbraucher schalten will, nimmt dafür ein
eigenes, zugelassenes Gerät. Skript für Shelly Plus/Pro (Gen2 und neuer), MQTT im Shelly auf denselben Broker
eingestellt:

```js
// Ausgang 0 an, solange die ARXD eine Abtauung meldet.
let P = "arxd/XXXX";      // Topic-Praefix des Addons eintragen
let MAX_S = 1800;         // Sicherheit: spaetestens nach 30 min aus, auch wenn kein OFF kommt

function set(on) {
  Shelly.call("Switch.Set", on ? { id: 0, on: true, toggle_after: MAX_S } : { id: 0, on: false });
}
MQTT.subscribe(P + "/defrost", function (t, msg) { set(msg === "ON"); });
MQTT.subscribe(P + "/status",  function (t, msg) { if (msg === "offline") set(false); });
```

Hinweise:

- `ON` kommt verzögert (siehe oben). Soll der Ausgang früher schalten, ist das mit dieser Erkennung nicht möglich.
- Soll er nach dem Ende noch nachlaufen, im Skript bei `OFF` einen Timer setzen, statt sofort auszuschalten.
- `toggle_after` sorgt dafür, dass der Ausgang auch bei Verbindungsabbruch wieder ausgeht.
