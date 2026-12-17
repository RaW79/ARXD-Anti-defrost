# MQTT-Schnittstelle des WLAN-Addons

Gilt ab Addon-Firmware 0.1.2 (Felder `emu`, `ramp`, `timerEnd` und Timer-Ereignisse brauchen Mini 0.1.5; manuelle Abtauung `mdf*` braucht Addon 0.1.3 und Mini 0.1.6). `<p>` ist das Topic-Präfix aus der Weboberfläche (Standard `arxd/<ID>`, `<ID>` =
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

## `<p>/state`

```json
{"conn":true,"ver":"0.1.4","t":12345,"mode":"E","flags":0,
 "real":330,"node":341,"s2":352,"s6":610,"target":341,"dac":1366,"max":341,"thr":350,"byp":0,
 "tOut":1.4,"tEvap":-0.6,"tSees":0.2,"tHot":38.5,"tMax":0.2,"tThr":1.0,
 "df":{"total":17,"h24":9,"lastS":312,"sinceMin":48,"active":false}}
```

| Feld | Bedeutung |
|---|---|
| `conn` | Mini antwortet (letzte Telemetrie jünger als 3 s). Antwortet sie nicht, kommt ab Addon 0.1.4 im selben Takt eine kurze Nachricht mit `conn` = false, `mode` = `-` und allen Temperaturen `null`, ohne die übrigen Felder |
| `ver` | Firmware der Mini |
| `t` | Laufzeit der Mini in s |
| `mode` | `B` Bypass (Daikin sieht den echten Fühler), `E` Emulation, `F` Fehler |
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
| `timerEnd` | zuletzt beendeter Timer seit Start des Addons: `kind` (`byp`/`emu`), `expired` (abgelaufen oder vorzeitig beendet), `ts`, `agoS`; `null` = noch keiner |
| `mdf` | manuelle Abtauung (ALPHA, ab Mini 0.1.6): `0` aus, `1` Absenken, `2` Halten an der Untergrenze |
| `mdfS` | Sekunden seit ihrem Start |
| `mdfLast` | letzte manuelle Abtauung seit Start des Addons: `res` (`R` Daikin hat abgetaut, `T` Timeout, `A` abgebrochen, `F` Fehler), `durS`, `tSeesReact`, `tEvapMin`, `tSeesEnd`, `tOut`, `ts`, `agoS` (Bedeutung wie bei den Ereignissen); `null` = noch keine |
| `df.total` | Abtauungen seit Werksreset des Addons (dauerhaft gespeichert) |
| `df.h24` | Abtauungen der letzten 24 h (−1 = Uhrzeit unbekannt) |
| `df.lastS` | Dauer der letzten Abtauung in s |
| `df.sinceMin` | Minuten seit dem Ende der letzten Abtauung (65535 = seit dem Start der Mini noch keine) |
| `df.active` | Abtauung läuft (wie `<p>/defrost`) |

**Für Diagramme:** `tSees` ist der Wert, mit dem die Daikin tatsächlich regelt. `tEvap` ist der echte Fühler.
Während einer Abtauung ist die Mini im Bypass, dann sind beide gleich. Wer nur den vorgespielten Wert aufzeichnet,
sieht die Abtauung nicht (Forum #417).

**Bits in `flags`** (mehrere gleichzeitig möglich, Werte addieren sich):

| Wert | Bedeutung |
|---|---|
| 1 | echter Fühler unplausibel (offen oder Kurzschluss) |
| 2 | Wert an der Daikin folgt der Vorgabe nicht (SW1 auf OFF, Relais, Steckverbindung) |
| 4 | Automatik per Einstellung aus |
| 8 | Umschaltung läuft (3 s) |
| 16 | Ausgang der Mini antwortet nicht |
| 32 | Bypass auf Zeit aktiv |
| 64 | Abtauung erkannt und läuft |
| 128 | Übergang läuft (Rampe zwischen echtem Fühler und Puffer-Maximum) |

## `<p>/config`

```json
{"en":0,"thr":350,"smp":5,"bufMin":21,"tThr":1.0}
```

`en` Automatik (0 = immer Bypass, also nur messen), `thr` Schwelle in Counts, `smp` Abtastintervall in s,
`bufMin` Pufferlänge in min, `tThr` Schwelle in °C. Die Hysterese wird ab Addon 0.1.3 weder angezeigt noch per MQTT
eingestellt, die Weboberfläche setzt sie beim Speichern auf 0.

## `<p>/defrost`

`ON`, sobald die Mini eine Abtauung erkennt, und `OFF` an deren Ende. Erkennung (fest in der Mini): Der
Verdampfer steigt von unter ca. +1 °C innerhalb von 10 min auf über ca. +8 °C und fällt danach wieder unter
+1 °C. **`ON` kommt also erst einige Minuten nach dem tatsächlichen Abtaubeginn**, sobald der Tauscher über
+8 °C liegt. Bleibt er länger als 20 min warm, gilt das nicht als Abtauung, und es kommt `OFF` ohne Zählung.

Die Erkennung läuft in jeder Betriebsart, auch im Bypass und bei Automatik aus. Verliert das Addon die Verbindung zur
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
| `mdf_aborted` | wie `mdf_reacted` | abgebrochen (Weboberfläche, `cmd/mdf` = 0, Wechsel der Automatik, Werkseinstellung der Mini) |
| `mdf_fault` | wie `mdf_reacted` | wegen eines Fehlers beendet (Fühler, DAC, Knoten folgt nicht) |
| `cmd_rejected` | `topic` | Befehl nicht ausgeführt, der Wert war keine gültige Zahl (ab Addon 0.1.4) |
| `cmd_dropped` | `count` | So viele Befehle gingen verloren, weil zu viele auf einmal kamen (ab Addon 0.1.4) |
| `mdf_refused` | `source`, `check` | Start abgelehnt. `check` = erste nicht erfüllte Bedingung (`show`, `mini`, `idle`, `fault`, `df`, `cold`, `out`, `heat`) |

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
| `<p>/set/en` | `0` / `1` | Automatik aus (nur messen) / an |
| `<p>/set/thr` | °C | Schwelle (Grenze in der Mini: ca. +5 °C) |
| `<p>/set/smp` | 1..10 | Abtastintervall in s |
| `<p>/cmd/byp` | Minuten | Bypass auf Zeit, danach Emulation (stellt die Automatik auf an). `0` beendet ihn. Vor Mini 0.1.8 nur bei Automatik an |
| `<p>/cmd/emu` | Minuten | Emulation auf Zeit, danach Bypass (stellt die Automatik auf aus). `0` beendet sie. Vor Mini 0.1.8 nur bei Automatik aus |
| `<p>/cmd/clr` | beliebig | Ringpuffer mit dem aktuellen Wert füllen |
| `<p>/cmd/mdf` | `1` / `0` | Manuelle Abtauung starten / abbrechen (ALPHA, auf eigene Gefahr). Nur wenn sie auf der Systemseite freigeschaltet ist. Alle Bedingungen müssen erfüllt sein. Ablehnung kommt als Ereignis `mdf_refused` |

Die Mini prüft alle Grenzen selbst. Unzulässige Werte lehnt sie ab.

Ab Addon 0.1.4 gilt außerdem:

- Die Nachricht muss eine Zahl sein, bei `set/en` und `cmd/mdf` genau `0` oder `1`. Texte wie `ON` oder leere
  Nachrichten werden abgelehnt (`cmd_rejected`). Ausnahme ist `cmd/clr`.
- **Befehle ohne Retain senden.** Gespeicherte (retained) Befehle beachtet das Addon nicht, sonst liefen sie bei jedem
  Verbinden erneut.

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
