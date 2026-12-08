// Saglabā tikai atļautos notikumu kodus un laikus, atsevišķi no uzdevumiem un rezerves kopijām.
const DIAGNOSTIC_LOG_KEY = 'routecheck:diagnostics:v1';
const DEVELOPER_MODE_KEY = 'routecheck:developer-mode';
const DIAGNOSTIC_LIMIT = 200;
const DIAGNOSTIC_OUTCOMES = {
    copy: ['created', 'backup_imported'],
    share: ['card_created', 'session_created', 'card_opened', 'session_opened', 'session_merged', 'session_timing_unchanged', 'open_error'],
    transfer: ['device_created', 'results_created', 'device_opened', 'device_merged', 'results_opened', 'expired', 'open_error'],
    submission: ['received', 'updated', 'duplicate', 'pending', 'pending_duplicate', 'other_instructor', 'other_accepted', 'other_declined', 'incident_received', 'incident_duplicate', 'invalid', 'read_error'],
    scanner: ['already_seen', 'already_declined', 'other_declined', 'camera_unavailable'],
    unlock: ['signed', 'no_signing_key', 'no_active_lock', 'no_saved_lock', 'invalid_code', 'invalid_signature', 'wrong_task', 'wrong_attempt', 'wrong_incident', 'expired', 'unlocked', 'camera_unavailable']
};

let developerMode = false, aboutTaps = 0;
let diagnosticEntries = [], diagnosticMemoryOnly = false;
try { developerMode = localStorage.getItem(DEVELOPER_MODE_KEY) === '1'; } catch { }

function setDeveloperMode(enabled) {
    developerMode = enabled;
    aboutTaps = 0;
    try {
        if (enabled) localStorage.setItem(DEVELOPER_MODE_KEY, '1');
        else localStorage.removeItem(DEVELOPER_MODE_KEY);
    } catch { }
}
function tapAbout() {
    if (developerMode || ++aboutTaps < 5) return false;
    setDeveloperMode(true);
    return true;
}
function knownDiagnostic(event, outcome) {
    return typeof event === 'string' && Object.hasOwn(DIAGNOSTIC_OUTCOMES, event) &&
        DIAGNOSTIC_OUTCOMES[event].includes(outcome);
}
function readDiagnostics() {
    if (diagnosticMemoryOnly) return diagnosticEntries;
    let raw;
    try { raw = localStorage.getItem(DIAGNOSTIC_LOG_KEY); } catch { diagnosticMemoryOnly = true; return diagnosticEntries; }
    let entries;
    try { entries = JSON.parse(raw); } catch { return []; }
    if (!Array.isArray(entries)) return [];
    return entries.slice(-DIAGNOSTIC_LIMIT).filter(x => x && knownDiagnostic(x.event, x.outcome) &&
        Number.isSafeInteger(x.at) && x.at >= 0 && x.at <= 8.64e15)
        .map(({ at, event, outcome }) => ({ at, event, outcome }));
}
function logDiagnostic(event, outcome) {
    if (previewMode || presentWin || !knownDiagnostic(event, outcome)) return;
    const entries = readDiagnostics(), at = Date.now(), last = entries.at(-1);
    // Vienu un to pašu skenera ziņojumu kamera var atkārtot vairākos kadros.
    if (last?.event === event && last.outcome === outcome && at >= last.at && at - last.at < 5000) return;
    diagnosticEntries = [...entries, { at, event, outcome }].slice(-DIAGNOSTIC_LIMIT);
    if (!diagnosticMemoryOnly) {
        try { localStorage.setItem(DIAGNOSTIC_LOG_KEY, JSON.stringify(diagnosticEntries)); }
        catch { diagnosticMemoryOnly = true; }
    }
}
function diagnosticsJSON() {
    return JSON.stringify({
        format: 'routecheck-diagnostics',
        v: 1,
        appVersion: VERSION,
        exportedAt: new Date().toISOString(),
        events: readDiagnostics().map(({ at, event, outcome }) => ({ time: new Date(at).toISOString(), event, outcome }))
    }, null, 2);
}
