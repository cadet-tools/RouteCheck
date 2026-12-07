// Instruktora darba vide: vairāki uzdevumi, katram savas atslēgas, iesniegumi un incidenti.
// Glabājas tikai šajā pārlūkā (localStorage). Rezerves kopija — JSON fails, ko instruktors lejupielādē.
const WS_KEY = 'routecheck:v4:workspace';
let workspace = { v: 4, activeId: '', tasks: {}, base: '' }, activeKeys = null, lastSaved = '', storageError = '';
const keyCache = new Map();

function newRecord(sample = false) {
    return { id: id(), title: sample ? 'Parauga maršruts' : 'Jauna maršruta kartīte', group: '', refs: sample ? sampleRefs() : [blankLeg(), blankLeg(), blankLeg()], cfg: { ...defaultCfg(), instructors: [...(workspace.insDefault || [])] }, given: defaultGiven(), graded: defaultGraded(), published: null, keys: null, subs: [], incidents: [], created: Date.now() };
}
function activeRecord() { return workspace.tasks[workspace.activeId]; }
function captureActive() {
    const r = activeRecord(); if (!r) return;
    Object.assign(r, { title, group, refs: cp(refs), cfg: cp(cfg), given: cp(given), graded: cp(graded), published: publicTask ? cp(publicTask) : null, keys: activeKeys, subs: cp(subs), incidents: cp(incidents) });
}
function saveWorkspace() {
    if (standalone || !workspace.activeId) return;
    captureActive(); workspace.base = base;
    const s = JSON.stringify(workspace);
    if (s === lastSaved) return;
    try { localStorage.setItem(WS_KEY, s); lastSaved = s; storageError = ''; }
    catch { storageError = 'Neizdevās saglabāt datus šajā pārlūkā (pilna atmiņa vai privātais režīms). Lejupielādē rezerves kopiju!'; }
}
async function encKeyFor(r) {
    if (!r?.keys) return null;
    if (!keyCache.has(r.id)) keyCache.set(r.id, await importTaskKeys(r.keys));
    return keyCache.get(r.id);
}
// Padara uzdevumu par aktīvo un ielādē tā stāvokli globālajos mainīgajos.
async function activate(taskId) {
    captureActive();
    const r = workspace.tasks[taskId]; if (!r) throw Error('Uzdevums nav atrasts.');
    workspace.activeId = taskId;
    title = r.title; group = r.group; refs = cp(r.refs); cfg = { ...defaultCfg(), ...r.cfg }; given = { ...defaultGiven(), ...r.given }; graded = { ...defaultGraded(), ...r.graded };
    publicTask = r.published ? cp(r.published) : null; activeKeys = r.keys || null; subs = cp(r.subs || []); incidents = cp(r.incidents || []);
    const k = await encKeyFor(r); encPrivate = k?.enc || null; signPrivate = k?.sign || null;
    assignmentLink = ''; selectedIncident = null; unlockToken = ''; active = Math.max(0, subs.length - 1); rowIndex = 0; confirmAction = '';
    attempt = ''; answers = empty(); subview = 'form'; packetLink = ''; incident = null; incidentLink = ''; lockedUntil = 0; events = [];
    saveWorkspace();
}
async function loadWorkspace() {
    let x = null;
    try { x = JSON.parse(localStorage.getItem(WS_KEY) || 'null'); } catch { }
    if (x && x.v === 4 && x.tasks && typeof x.tasks === 'object') workspace = { v: 4, activeId: x.activeId, tasks: x.tasks, base: x.base || '', pending: Array.isArray(x.pending) ? x.pending : [], insDefault: Array.isArray(x.insDefault) ? x.insDefault : [] };
    if (workspace.base && !base) base = workspace.base;
    if (!Object.keys(workspace.tasks).length) { const r = newRecord(); workspace.tasks[r.id] = r; workspace.activeId = r.id; }
    if (!workspace.tasks[workspace.activeId]) workspace.activeId = Object.keys(workspace.tasks)[0];
    const id0 = workspace.activeId; workspace.activeId = '';
    await activate(id0);
}
async function createTask(sample = false) { const r = newRecord(sample); workspace.tasks[r.id] = r; await activate(r.id); }
async function duplicateTask(taskId, opts = {}) {
    captureActive(); const s = workspace.tasks[taskId], r = newRecord();
    Object.assign(r, { title: opts.title ?? s.title + ' (kopija)', group: opts.group ?? s.group, refs: cp(s.refs), cfg: cp(s.cfg), given: cp(s.given), graded: cp(s.graded) });
    workspace.tasks[r.id] = r; await activate(r.id);
}
async function deleteTask(taskId) {
    captureActive(); delete workspace.tasks[taskId]; keyCache.delete(taskId);
    if (workspace.activeId === taskId) { workspace.activeId = ''; const rest = sortedTasks(); if (rest.length) await activate(rest[0].id); else await createTask(); }
    else saveWorkspace();
}
function sortedTasks() { return Object.values(workspace.tasks).sort((a, b) => (b.created || 0) - (a.created || 0)); }

// Atrod uzdevumu, kura atslēga atšifrē kodu: vispirms aktīvais, tad pārējie.
async function findPacketTask(token) {
    captureActive();
    const list = [activeRecord(), ...sortedTasks().filter(r => r.id !== workspace.activeId)].filter(r => r?.keys && r.published);
    let lastErr = null;
    for (const r of list) {
        try { const k = await encKeyFor(r); const o = await decryptPacket(token, k.enc); if (o?.task === r.published.id) return { id: r.id, o }; }
        catch (e) { if (/3\.4|bojāts|atjaunini/i.test(e.message)) lastErr = e; }
    }
    if (lastErr) throw lastErr;
    return null;
}

// Darbi citam uzdevumam (izveidots citā ierīcē, piem., datorā): šī ierīce tos nevar atšifrēt,
// tāpēc tos glabā šifrētus un pārsūta uz datoru (QR virkne, fails vai starpliktuve). Nekas netiek atklāts.
function pendingList() { if (!Array.isArray(workspace.pending)) workspace.pending = []; return workspace.pending; }
function looksLikePacket(token) { try { const b = unb64(token); return b.length > 90 && b[0] === PACKET_VERSION; } catch { return false; } }
function keepPending(token) { const l = pendingList(); if (l.some(x => x.t === token)) return false; l.push({ t: token, at: dt() }); saveWorkspace(); return true; }
function pendingFile() { return JSON.stringify({ format: 'routecheck-packets', v: 1, exported: new Date().toISOString(), packets: pendingList().map(x => link('submit', x.t)) }, null, 1); }
function backupJSON() { captureActive(); return JSON.stringify({ format: 'routecheck-backup', v: 4, exported: new Date().toISOString(), workspace }, null, 1); }
function downloadFile(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const today = () => new Date().toISOString().slice(0, 10);
function exportBackup() { downloadFile('routecheck-rezerves-kopija-' + today() + '.json', backupJSON(), 'application/json'); workspace.lastBackup = Date.now(); saveWorkspace(); }
// Apvieno rezerves kopiju ar esošo darba vidi: jauni uzdevumi tiek pievienoti, esošajiem apvieno iesniegumus/incidentus.
async function importBackup(text) {
    let x; try { x = JSON.parse(text); } catch { throw Error('Fails nav derīga rezerves kopija.'); }
    const tasks = x?.format === 'routecheck-backup' && x.workspace?.tasks;
    if (!tasks || typeof tasks !== 'object') throw Error('Fails nav ROUTECHECK 4 rezerves kopija.');
    captureActive(); let added = 0, merged = 0;
    for (const r of Object.values(tasks)) {
        if (!r || typeof r.id !== 'string' || !Array.isArray(r.refs)) continue;
        const cur = workspace.tasks[r.id];
        if (!cur) { workspace.tasks[r.id] = r; added++; continue; }
        if (!cur.keys && r.keys) { cur.keys = r.keys; cur.published = r.published; }
        for (const s of r.subs || []) if (!cur.subs.some(y => y.id === s.id)) cur.subs.push(s);
        for (const s of r.incidents || []) if (!cur.incidents.some(y => y.incidentId === s.incidentId)) cur.incidents.push(s);
        merged++;
    }
    keyCache.clear(); const cur = workspace.activeId; workspace.activeId = ''; await activate(workspace.tasks[cur] ? cur : sortedTasks()[0].id);
    return `Rezerves kopija ielādēta: ${added} jauni uzdevumi, ${merged} apvienoti.`;
}
function storageSize() { try { return Math.round((localStorage.getItem(WS_KEY) || '').length / 1024); } catch { return 0; } }
