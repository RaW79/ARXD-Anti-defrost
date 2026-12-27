// ================================================================
// Stand 25.12.2026: Betriebsart und Status getrennt; liest auch JSON-Topics, die der mqtt-client in einzelne States aufteilt
// ARXD Anti-defrost Alias-Generator für ioBroker (JavaScript-Adapter)
//
// Dieses Script einmalig ausführen, danach wieder stoppen. Nach jeder
// Änderung der Konfiguration erneut ausführen.
// Es legt unter alias.0.<ALIAS_NAME> lesbare Datenpunkte an und, nur wenn
// WRITE_ENABLE = true, zusätzlich Datenpunkte zum Steuern.
// Vorhandene Logging-Einstellungen (History, InfluxDB, SQL) an den Aliasen
// bleiben bei erneutem Ausführen erhalten.
//
// VORAUSSETZUNGEN:
//   1. Das WLAN-Addon ist per MQTT verbunden, und unter Admin → Objekte gibt es
//        mqtt-client.0.arxd.GERAETE_ID.state   mit Daten. Dafür in der Instanz unter
//      "Zusätzliche subscriptions" eintragen:  arxd/#
//      Ob "JSON für diese Topics in States aufteilen" benutzt wird, erkennt das Script.
//   2. Admin → Instanzen → javascript.X → "Kommando setObject erlauben" = EIN
//   3. Nur zum Steuern: in der Weboberfläche des Addons
//      "Befehle über MQTT erlauben" einschalten.
//
// KONFIGURATION – nur diese Werte anpassen:
// ================================================================
const MQTT_INSTANCE = 'mqtt-client.0';  // MQTT-Adapter-Instanz
const MQTT_PREFIX   = 'arxd';           // Topic-Präfix ohne Geräte-ID
const DEVICE_ID     = 'XXXX';           // Geräte-ID (letzte 4 Stellen der MAC)

const ALIAS_NAME    = 'ARXD';           // Ordner:       alias.0.ARXD
const DIAG_NAME     = 'Diagnose';       // Unterordner:  alias.0.ARXD.Diagnose
const CONTROL_NAME  = 'Steuerung';      // Unterordner:  alias.0.ARXD.Steuerung

const CREATE_DIAG   = true;             // Rohwerte, Fehlerbits, 5 V, Firmware anlegen

// ---- Steuern über ioBroker ----
// false = nur lesen. Vorhandene Steuer-Datenpunkte dieses Scripts werden entfernt.
// true  = Unterordner CONTROL_NAME mit schreibbaren Datenpunkten anlegen.
const WRITE_ENABLE  = false;

// Manuelle Abtauung (ALPHA, auf eigene Gefahr). Wirkt nur zusammen mit WRITE_ENABLE = true
// und nur, wenn sie auch in der Weboberfläche des Addons freigeschaltet ist.
const MDF_ENABLE    = false;
// ================================================================
// Hinweis: Wird ein Ordnername geändert, bleiben die Aliase unter dem alten
// Namen stehen und müssen von Hand gelöscht werden.
// ================================================================

const TOPIC_BASE = [MQTT_PREFIX, DEVICE_ID].filter(Boolean).join('/');
const ID_BASE    = `${MQTT_INSTANCE}.${TOPIC_BASE.replace(/\//g, '.')}`;
const ROOT       = `alias.0.${ALIAS_NAME}`;
const MARKER     = 'arxd-alias-generator';   // kennzeichnet selbst angelegte Sende-Datenpunkte

// Leseregel: Feld im JSON und Umrechnung (v = Wert des Feldes, null bleibt null).
// Daraus entsteht je nach Einstellung des mqtt-client die passende Formel, siehe readRule().
const J   = (path, conv = 'v') => ({ path, conv });
const BIT = bit => J('flags', `(v&${bit})!==0`);
const TEXT = map => `(${JSON.stringify(map)}[v]??v)`;

const READ_OP = J('op', TEXT({ bypass: 'Bypass', emulation: 'Emulation', bypass_timer: 'Bypass auf Zeit', emulation_timer: 'Emulation auf Zeit' }));
const READ_STATUS = J('status', TEXT({ bypass: 'Bypass', bypass_wait: 'Bypass – wartet auf Kälte', bypass_defrost: 'Bypass – Abtauung läuft',
    transition: 'Übergang', emulation: 'Emulation aktiv', manual_defrost: 'Manuelle Abtauung', fault: 'Fehler – Bypass', offline: 'Mini nicht verbunden' }));

// Umbenannte Datenpunkte: alter Name → neuer Name. Die Logging-Einstellungen werden übernommen.
const RENAMED = { betriebsart_nr: 'status_nr' };

// ----------------------------------------------------------------
// Lesbare Datenpunkte.  src = state | config | defrost | event | status
// ----------------------------------------------------------------
const FIELDS = {
    aussenluft:          { src: 'state', name: 'Außenluft',                         type: 'number',  role: 'value.temperature', unit: '°C', read: J('tOut') },
    waermetauscher:      { src: 'state', name: 'Wärmetauscher (echter Fühler)',     type: 'number',  role: 'value.temperature', unit: '°C', read: J('tEvap') },
    daikin_sieht:        { src: 'state', name: 'Ausgabe an Daikin',                 type: 'number',  role: 'value.temperature', unit: '°C', read: J('tSees') },
    heissgas:            { src: 'state', name: 'Heißgas (Druckrohr)',               type: 'number',  role: 'value.temperature', unit: '°C', read: J('tHot') },
    puffer_maximum:      { src: 'state', name: 'Maximum des Ringpuffers',           type: 'number',  role: 'value.temperature', unit: '°C', read: J('tMax') },
    schwelle:            { src: 'state', name: 'Schwelle für Emulation',            type: 'number',  role: 'value.temperature', unit: '°C', read: J('tThr') },

    betriebsart:         { src: 'state', name: 'Betriebsart (eingestellt)',         type: 'string',  role: 'text', read: READ_OP },
    status:              { src: 'state', name: 'Status (was gerade passiert)',      type: 'string',  role: 'text', read: READ_STATUS },
    status_nr:           { src: 'state', name: 'Status als Zahl (für Diagramme)',   type: 'number', role: 'value',
                           read: J('mode', '({B:0,E:1,F:2}[v]??null)'),
                           states: { 0: 'Bypass', 1: 'Emulation', 2: 'Fehler' } },
    automatik:           { src: 'config', name: 'Betriebsart Emulation eingestellt', type: 'boolean', role: 'indicator', read: J('en', 'v===1') },
    bypass_rest:         { src: 'state', name: 'Bypass auf Zeit, Restzeit',         type: 'number',  role: 'value.interval', unit: 'min', read: J('byp') },
    emulation_rest:      { src: 'state', name: 'Emulation auf Zeit, Restzeit',      type: 'number',  role: 'value.interval', unit: 'min', read: J('emu') },
    rampe:               { src: 'state', name: 'Übergang (Rampe) läuft',            type: 'boolean', role: 'indicator', read: J('ramp') },

    abtauung:            { src: 'defrost', name: 'Abtauung läuft',                  type: 'boolean', role: 'indicator', read: 'val==="ON"' },
    abtauungen_gesamt:   { src: 'state', name: 'Abtauungen gesamt',                 type: 'number',  role: 'value', read: J('df.total') },
    abtauungen_24h:      { src: 'state', name: 'Abtauungen letzte 24 h',            type: 'number',  role: 'value', read: J('df.h24', '(v<0?null:v)') },
    abtauung_dauer:      { src: 'state', name: 'Dauer der letzten Abtauung',        type: 'number',  role: 'value.interval', unit: 's',   read: J('df.lastS') },
    abtauung_her:        { src: 'state', name: 'Zeit seit der letzten Abtauung',    type: 'number',  role: 'value.interval', unit: 'min', read: J('df.sinceMin', '(v===65535?null:v)') },
    manuelle_abtauung:   { src: 'state', name: 'Manuelle Abtauung (ALPHA)',         type: 'number',  role: 'value', read: J('mdf'),
                           states: { 0: 'aus', 1: 'Absenken', 2: 'Halten' } },

    ereignis:            { src: 'event', name: 'Letztes Ereignis',                  type: 'string',  role: 'text',       read: J('ev') },
    ereignis_zeit:       { src: 'event', name: 'Letztes Ereignis, Zeitpunkt',       type: 'number',  role: 'value.time', read: J('ts', 'v*1000') },
    ablehnung:           { src: 'event', name: 'Letztes Ereignis, Grund einer Ablehnung', type: 'string', role: 'text',     read: J('reason') },
    ereignis_json:       { src: 'event', name: 'Letztes Ereignis, alle Angaben',    type: 'string',  role: 'json',       read: 'val' },

    online:              { src: 'status', name: 'Addon online',                     type: 'boolean', role: 'indicator.reachable', read: 'val==="online"' },
    mini_verbunden:      { src: 'state',  name: 'Mini antwortet',                   type: 'boolean', role: 'indicator.connected', read: J('conn', 'v===true') },
};

const DIAG_FIELDS = {
    firmware_mini:       { src: 'state', name: 'Firmware der Mini',                 type: 'string',  role: 'text',  read: J('ver') },
    laufzeit_mini:       { src: 'state', name: 'Laufzeit der Mini',                 type: 'number',  role: 'value.interval', unit: 's', read: J('t') },
    flags:               { src: 'state', name: 'Flags (Bitfeld)',                   type: 'number',  role: 'value', read: J('flags') },
    fehler_fuehler:      { src: 'state', name: 'Fehler: Fühler unplausibel',        type: 'boolean', role: 'indicator.alarm', read: BIT(1) },
    fehler_ausgabe:      { src: 'state', name: 'Fehler: Ausgabe folgt der Vorgabe nicht', type: 'boolean', role: 'indicator.alarm', read: BIT(2) },
    fehler_dac:          { src: 'state', name: 'Fehler: Ausgang antwortet nicht',   type: 'boolean', role: 'indicator.alarm', read: BIT(16) },
    roh_waermetauscher:  { src: 'state', name: 'Rohwert Wärmetauscher',             type: 'number',  role: 'value', read: J('real') },
    roh_daikin_sieht:    { src: 'state', name: 'Rohwert Ausgabe an Daikin',         type: 'number',  role: 'value', read: J('node') },
    roh_aussenluft:      { src: 'state', name: 'Rohwert Außenluft',                 type: 'number',  role: 'value', read: J('s2') },
    roh_heissgas:        { src: 'state', name: 'Rohwert Heißgas',                   type: 'number',  role: 'value', read: J('s6') },
    roh_puffer_maximum:  { src: 'state', name: 'Rohwert Puffer-Maximum',            type: 'number',  role: 'value', read: J('max') },
    roh_schwelle:        { src: 'state', name: 'Rohwert Schwelle',                  type: 'number',  role: 'value', read: J('thr') },
    sollwert:            { src: 'state', name: 'Sollwert der Emulation (roh)',      type: 'number',  role: 'value', read: J('target') },
    dac:                 { src: 'state', name: 'DAC-Ausgangscode',                  type: 'number',  role: 'value', read: J('dac') },
    abtastintervall:     { src: 'config', name: 'Abtastintervall',                  type: 'number',  role: 'value.interval', unit: 's',   read: J('smp') },
    pufferlaenge:        { src: 'config', name: 'Pufferlänge',                      type: 'number',  role: 'value.interval', unit: 'min', read: J('bufMin') },
    vcc_mittel:          { src: 'state', name: '5-V-Versorgung, Mittel',            type: 'number',  role: 'value.voltage', unit: 'V', read: J('vcc.avg'), needs: 'vcc' },
    vcc_min:             { src: 'state', name: '5-V-Versorgung, Minimum',           type: 'number',  role: 'value.voltage', unit: 'V', read: J('vcc.min'), needs: 'vcc' },
    vcc_max:             { src: 'state', name: '5-V-Versorgung, Maximum',           type: 'number',  role: 'value.voltage', unit: 'V', read: J('vcc.max'), needs: 'vcc' },
    vcc_tiefster:        { src: 'state', name: '5-V-Versorgung, tiefster Wert',     type: 'number',  role: 'value.voltage', unit: 'V', read: J('vcc.lo'),  needs: 'vcc' },
};

// ----------------------------------------------------------------
// Schreibbare Datenpunkte. Gelesen wird der vom Gerät gemeldete Wert,
// geschrieben wird auf das Befehls-Topic. Alle Grenzen prüft zusätzlich die Mini.
// ----------------------------------------------------------------
const CONTROL_FIELDS = {
    automatik:         { topic: 'set/en',  src: 'config', name: 'Betriebsart: Emulation (an) / Bypass (aus)', type: 'boolean', role: 'switch',
                         read: J('en', 'v===1'), write: 'val?1:0' },
    schwelle:          { topic: 'set/thr', src: 'config', name: 'Schwelle für Emulation (höchstens 5 °C)', type: 'number', role: 'level.temperature', unit: '°C', max: 5,
                         read: J('tThr'), write: 'Math.min(5,parseFloat(val))' },
    abtastintervall:   { topic: 'set/smp', src: 'config', name: 'Abtastintervall (1–10 s)', type: 'number', role: 'level', unit: 's', min: 1, max: 10,
                         read: J('smp'), write: 'Math.max(1,Math.min(10,Math.round(parseFloat(val))))' },
    bypass_zeit:       { topic: 'cmd/byp', src: 'state', name: 'Bypass auf Zeit (0 = beenden), danach Betriebsart Emulation', type: 'number', role: 'level.timer', unit: 'min', min: 0, max: 1440,
                         read: J('byp'), write: 'Math.max(0,Math.min(1440,Math.round(parseFloat(val))))' },
    emulation_zeit:    { topic: 'cmd/emu', src: 'state', name: 'Emulation auf Zeit (0 = beenden), danach Betriebsart Bypass', type: 'number', role: 'level.timer', unit: 'min', min: 0, max: 1440,
                         read: J('emu'), write: 'Math.max(0,Math.min(1440,Math.round(parseFloat(val))))' },
    puffer_fuellen:    { topic: 'cmd/clr', name: 'Puffer mit aktuellem Wert füllen (Taster)', type: 'boolean', role: 'button', write: '1' },
    manuelle_abtauung: { topic: 'cmd/mdf', src: 'state', name: 'Manuelle Abtauung starten/abbrechen (ALPHA)', type: 'boolean', role: 'switch', mdf: true,
                         read: J('mdf', 'v!==0'), write: 'val?1:0' },
};

// ----------------------------------------------------------------
// Hilfsfunktionen
// ----------------------------------------------------------------
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function readObj(id) {
    try { return (await getObjectAsync(id)) || null; } catch (e) { return null; }
}

async function readState(id) {
    try {
        const s = await getStateAsync(id);
        return s && !s.notExist && s.ts ? s : null;
    } catch (e) { return null; }
}

async function removeObj(id) {
    if (!(await readObj(id))) return false;
    try { await deleteObjectAsync(id); } catch (e) { log(`  ⚠ ${id} konnte nicht entfernt werden: ${e.message || e}`, 'warn'); return false; }
    log(`  🗑 ${id} entfernt`);
    return true;
}

async function writeChannel(id, name) {
    await setObjectAsync(id, { type: 'channel', common: { name }, native: {} });
}

async function writeAlias(id, common) {
    // Logging-Einstellungen (History, InfluxDB, SQL) eines vorhandenen Alias behalten
    const old = await readObj(id);
    if (old && old.common && old.common.custom) common.custom = old.common.custom;
    await setObjectAsync(id, { type: 'state', common, native: {} });
    log(`  ✓ ${id}  (${common.name})`);
}

// Alten gespeicherten Wert verfallen lassen. Der mqtt-client sendet beim Einschalten von
// "publish" einen noch vorhandenen Wert einmal ab, das wäre hier ein ungewollter Befehl.
async function dropState(id) {
    if (!(await readState(id))) return true;
    await setStateAsync(id, { val: null, ack: true, expire: 1 });
    for (let i = 0; i < 10; i++) {
        await pause(500);
        if (!(await readState(id))) return true;
    }
    return false;
}

// Teilt der mqtt-client ein Topic in einzelne States auf, wird der Datenpunkt des ganzen JSON nicht mehr aktualisiert.
// Entscheidend ist deshalb, welcher von beiden den neueren Wert hat. probe = Feld, das immer vorhanden ist.
const SPLIT = {};
async function detectSplit(src, probe) {
    const part = await readState(`${ID_BASE}.${src}.${probe}`);
    const whole = await readState(`${ID_BASE}.${src}`);
    SPLIT[src] = !!part && (!whole || part.ts >= whole.ts);
}

// Quelle und Formel für einen Alias
function readRule(src, rule) {
    if (typeof rule === 'string') return { id: `${ID_BASE}.${src}`, read: rule };
    if (SPLIT[src]) {
        const a = { id: `${ID_BASE}.${src}.${rule.path}` };
        if (rule.conv !== 'v') a.read = `val==null?null:(v=>${rule.conv})(val)`;
        return a;
    }
    return { id: `${ID_BASE}.${src}`, read: `val?(v=>v==null?null:${rule.conv})(JSON.parse(val).${rule.path.replace('.', '?.')}):null` };
}

const cmdId = topic => `${ID_BASE}.${topic.replace(/\//g, '.')}`;

// Sende-Datenpunkt im mqtt-client anlegen, ohne dass dabei etwas gesendet wird
async function ensureCommandObject(def) {
    const id = cmdId(def.topic), topic = `${TOPIC_BASE}/${def.topic}`;
    const type = 'number';
    const old = await readObj(id);
    const c = old && old.common && old.common.custom && old.common.custom[MQTT_INSTANCE];
    // Schon richtig angelegt: nicht anfassen. Ältere Adapter-Versionen senden sonst den letzten Wert erneut.
    if (old && old.native && old.native.generator === MARKER && c && c.enabled && c.publish && !c.subscribe && !c.retain && c.topic === topic) return id;

    const obj = {
        type: 'state',
        common: { name: topic, type, role: 'value', read: true, write: true },
        native: { topic, generator: MARKER },
    };
    await setObjectAsync(id, obj);          // zuerst ohne Verbindung zum MQTT
    await pause(500);
    if (!(await dropState(id))) {
        log(`  ❌ ${id}: alter Wert lässt sich nicht löschen. Übersprungen, damit kein alter Befehl gesendet wird.`, 'error');
        return null;
    }
    obj.common = Object.assign({}, obj.common, {
        custom: {
            [MQTT_INSTANCE]: {
                enabled: true, topic,
                publish: true, pubChangesOnly: false, pubAsObject: false, qos: 0, retain: false,
                subscribe: false, subChangesOnly: false, subAsObject: false, subQos: 0,
                setAck: true,
            },
        },
    });
    await setObjectAsync(id, obj);
    log(`  ⬆ ${id}`);
    return id;
}

// Nur Datenpunkte entfernen, die dieses Script angelegt hat
async function removeCommandObject(def) {
    const id = cmdId(def.topic);
    const old = await readObj(id);
    if (!old || !old.native || old.native.generator !== MARKER) return false;
    // zuerst vom MQTT trennen, sonst sendet der Adapter beim Löschen eine leere Nachricht
    await setObjectAsync(id, { type: 'state', common: { name: old.common.name, type: old.common.type, role: 'value', read: true, write: true }, native: old.native });
    await pause(500);
    await dropState(id);
    return removeObj(id);
}

// ----------------------------------------------------------------
// Lesbare Aliase
// ----------------------------------------------------------------
async function buildReadAliases(prefix, fields, state) {
    let count = 0, removed = 0;
    for (const [key, def] of Object.entries(fields)) {
        const id = `${prefix}.${key}`;
        // Feld liefert dieses Addon nicht (ältere Firmware). Ohne Verbindung zur Mini lässt sich das nicht beurteilen.
        if (def.needs && state.conn === true && !(def.needs in state)) {
            if (await removeObj(id)) removed++;
            continue;
        }
        if (def.read === 'val' && SPLIT[def.src]) {     // das ganze JSON gibt es dann nicht
            if (await removeObj(id)) removed++;
            continue;
        }
        const common = {
            name: def.name, type: def.type, role: def.role, read: true, write: false,
            alias: readRule(def.src, def.read),
        };
        if (def.unit)   common.unit = def.unit;
        if (def.states) common.states = def.states;
        await writeAlias(id, common);
        count++;
    }
    return { count, removed };
}

// ----------------------------------------------------------------
// Hauptprogramm
// ----------------------------------------------------------------
(async function main() {
    log('═══════════════════════════════════════════');
    log('ARXD Anti-defrost Alias-Generator');
    log(`  Quelle:    ${ID_BASE}`);
    log(`  Alias:     ${ROOT}`);
    log(`  Steuern:   ${WRITE_ENABLE ? 'JA' : 'nein, nur lesen'}`);
    log('═══════════════════════════════════════════');
    try {
        for (const n of [ALIAS_NAME, DIAG_NAME, CONTROL_NAME]) {
            if (!/^[\wäöüÄÖÜß-]+$/.test(n)) { log(`❌ Ungültiger Ordnername "${n}": nur Buchstaben, Ziffern, _ und - verwenden.`, 'error'); return; }
        }
        if (DIAG_NAME === CONTROL_NAME || DIAG_NAME in FIELDS || CONTROL_NAME in FIELDS) {
            log('❌ DIAG_NAME und CONTROL_NAME müssen verschieden sein und dürfen nicht wie ein Datenpunkt heißen.', 'error'); return;
        }
        const jsObj = await readObj(`system.adapter.javascript.${instance}`);
        if (!jsObj || !jsObj.native || !jsObj.native.enableSetObject) {
            log(`❌ Admin → Instanzen → javascript.${instance} → "Kommando setObject erlauben" einschalten.`, 'error'); return;
        }

        // Quelle prüfen, bevor irgendetwas geändert wird
        await detectSplit('state', 'conn');
        await detectSplit('config', 'en');
        await detectSplit('event', 'ev');
        let state = null;
        if (SPLIT.state) {
            state = {};
            for (const k of ['conn', 'op']) { const s = await readState(`${ID_BASE}.state.${k}`); if (s) state[k] = s.val; }
            if (await readState(`${ID_BASE}.state.vcc.avg`)) state.vcc = {};
        } else {
            const src = await readState(`${ID_BASE}.state`);
            try { state = JSON.parse(src.val); } catch (e) { /* unten gemeldet */ }
        }
        if (!state || typeof state !== 'object') {
            log(`❌ ${ID_BASE}.state fehlt oder enthält kein JSON. Instanz, Präfix und Geräte-ID prüfen. Es wurde nichts geändert.`, 'error'); return;
        }
        if (!('op' in state)) { log('❌ Die Firmware des Addons ist zu alt. Nötig ist mindestens 0.1.13. Es wurde nichts geändert.', 'error'); return; }
        log(`  JSON:      ${SPLIT.state ? 'vom mqtt-client in einzelne States aufgeteilt' : 'als ganzer Text'}`);
        if (state.conn !== true) log('⚠ Die Mini antwortet gerade nicht. Die Aliase werden trotzdem angelegt.', 'warn');

        let count = 0, removed = 0;
        const add = r => { count += r.count; removed += r.removed; };

        // ---- Lesen ----
        await writeChannel(ROOT, `ARXD Anti-defrost – ${ALIAS_NAME}`);
        const custom = {};
        for (const [from, to] of Object.entries(RENAMED)) {
            const old = await readObj(`${ROOT}.${from}`);
            if (old && old.common && old.common.custom) custom[to] = old.common.custom;
        }
        add(await buildReadAliases(ROOT, FIELDS, state));
        for (const [from, to] of Object.entries(RENAMED)) {
            const neu = await readObj(`${ROOT}.${to}`);
            if (custom[to] && neu && !neu.common.custom) {
                neu.common.custom = custom[to];
                await setObjectAsync(`${ROOT}.${to}`, neu);
            }
            if (await removeObj(`${ROOT}.${from}`)) removed++;
        }

        const diag = `${ROOT}.${DIAG_NAME}`;
        if (CREATE_DIAG) {
            await writeChannel(diag, 'Diagnose');
            add(await buildReadAliases(diag, DIAG_FIELDS, state));
        } else {
            for (const key of Object.keys(DIAG_FIELDS)) if (await removeObj(`${diag}.${key}`)) removed++;
            await removeObj(diag);
        }

        // ---- Steuern ----
        let write = WRITE_ENABLE;
        if (write && !MQTT_INSTANCE.startsWith('mqtt-client.')) {
            log('⚠ Steuern wird nur mit dem Adapter mqtt-client unterstützt. Es werden nur lesbare Aliase angelegt.', 'warn');
            write = false;
        }
        if (write) {
            const inst = await readObj(`system.adapter.${MQTT_INSTANCE}`);
            if (inst && inst.native && String(inst.native.outbox || '').trim()) {
                log(`⚠ In ${MQTT_INSTANCE} ist ein Präfix für ausgehende Topics gesetzt ("${inst.native.outbox}"). Damit erreichen die Befehle das Addon nicht. Es werden nur lesbare Aliase angelegt.`, 'warn');
                write = false;
            }
        }
        const ctrl = `${ROOT}.${CONTROL_NAME}`;
        let channelDone = false;
        for (const [key, def] of Object.entries(CONTROL_FIELDS)) {
            const id = `${ctrl}.${key}`;
            const writeId = write && (!def.mdf || MDF_ENABLE) ? await ensureCommandObject(def) : null;
            if (!writeId) {
                if (await removeObj(id)) removed++;
                await removeCommandObject(def);
                continue;
            }
            if (!channelDone) { await writeChannel(ctrl, 'Steuerung'); channelDone = true; }
            const common = {
                name: def.name, type: def.type, role: def.role, read: !!def.read, write: true,
                alias: { id: writeId, write: def.write },
            };
            if (def.read) {
                const rule = readRule(def.src, def.read);
                common.alias.id = { read: rule.id, write: writeId };
                if (rule.read) common.alias.read = rule.read;
            }
            for (const k of ['unit', 'min', 'max']) if (def[k] !== undefined) common[k] = def[k];
            await writeAlias(id, common);
            count++;
        }
        if (!channelDone) await removeObj(ctrl);

        log('');
        log(`✅ Fertig: ${count} Datenpunkte angelegt oder aktualisiert, ${removed} entfernt – ${ROOT}`);
        if (channelDone) log('   Zum Steuern muss im Addon "Befehle über MQTT erlauben" eingeschaltet sein.');
        log('   Das Script kann jetzt gestoppt werden.');
    } catch (err) {
        log(`❌ ${err.message || err}`, 'error');
    }
})();
