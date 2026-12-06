async function openUnlockLink() { try {
    const raw = extract(location.hash, 'unlock'), [p, sig] = raw.split('.');
    if (!p || !sig)
        throw Error('Nederīgs atbloķēšanas QR.');
    const data = decodeObj(p);
    if (!incident || !publicTask || publicTask.id !== data.task) {
        const x = JSON.parse(localStorage.getItem('rc32-lock-' + data.task) || 'null');
        if (!x || !x.publicTask || x.publicTask.id !== data.task || !x.incident || x.lockedUntil <= Date.now())
            throw Error('Šajā pārlūkā nav atbilstoša bloķēta darba.');
        publicTask = x.publicTask;
        standalone = true;
        page = 'student';
        restoreLock();
    }
    if (!standalone) {
        standalone = true;
        page = 'student';
    }
    await verifyUnlock(raw);
    history.replaceState(null, '', location.pathname + location.search + '#task=' + encodeObj(publicTask));
    render();
}
catch (e) {
    notice = e.message;
    if (!incident) {
        standalone = true;
        page = 'unlockError';
    }
    render();
} }
window.addEventListener('hashchange', () => { if (location.hash.startsWith('#unlock='))
    openUnlockLink(); });
window.addEventListener('storage', async (e) => { if (standalone && page === 'student' && incident && lockedUntil > Date.now() && e.key === lockKey() && e.newValue) {
    try {
        const x = JSON.parse(e.newValue);
        if (x.resumed && x.attempt === attempt && x.unlockProof) {
            await verifyUnlock(x.unlockProof, { persist: false });
            render();
        }
    }
    catch { }
} });
function lockKey() { return 'rc32-lock-' + task().id; }
function persistLock() { try {
    localStorage.setItem(lockKey(), JSON.stringify({ lockedUntil, incident, incidentLink, name, studentGroup, attempt, answers, step, events, tutorialDone, subview, startedAt, timeExtra, lockStart, timeUpLogged, publicTask: task().ek ? task() : null }));
}
catch { } }
function persistResume(token) { try {
    let key = lockKey(), old = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ lockedUntil: 0, incident: null, incidentLink: '', name, studentGroup, attempt, answers, step, events, tutorialDone, subview, startedAt, timeExtra, lockStart, timeUpLogged, publicTask: task(), resumed: true, unlockProof: token || old.unlockProof || '' }));
}
catch { } }
function refreshResume() { if (standalone && resumedAttempt === attempt && attempt && lockedUntil === 0 && subview !== 'sent')
    persistResume(); saveDraft(); }
// Skolēna melnraksts: atbildes pārdzīvo lapas pārlādi vai nejaušu aizvēršanu.
const draftKey = () => 'routecheck:draft:' + task().id;
function saveDraft() { if (!standalone || page !== 'student' || !attempt || !task().ek) return; try {
    localStorage.setItem(draftKey(), JSON.stringify({ attempt, name, studentGroup, answers, step, events, tutorialDone, subview: subview === 'tutorial' ? tutorialReturn : subview, packetLink, startedAt, timeExtra, lockStart, timeUpLogged, saved: Date.now() }));
} catch { } }
function loadDraft() { if (!standalone) return; try {
    const x = JSON.parse(localStorage.getItem(draftKey()) || 'null');
    if (!x || !Array.isArray(x.answers) || x.answers.length !== task().n || typeof x.attempt !== 'string') return;
    ({ attempt, name, studentGroup, answers, step } = x); startedAt = +x.startedAt || 0; timeExtra = +x.timeExtra || 0; lockStart = +x.lockStart || 0; timeUpLogged = !!x.timeUpLogged; events = Array.isArray(x.events) ? x.events : []; packetLink = x.packetLink || '';
    if (x.tutorialDone) { tutorialDone = true; tutorialHelp = false; subview = x.subview === 'sent' && packetLink ? 'sent' : x.subview === 'preview' ? 'preview' : 'form'; if (subview !== 'sent') events.push({ time: dt(), type: 'Darbs atvērts no jauna; atbildes atjaunotas no ierīces' }); }
} catch { } }
function clearDraft() { try { localStorage.removeItem(draftKey()); } catch { } }
function restoreLock() { try {
    const raw = localStorage.getItem(lockKey());
    if (!raw)
        return;
    const x = JSON.parse(raw);
    if (x.lockedUntil <= Date.now() && !x.resumed) {
        localStorage.removeItem(lockKey());
        return;
    }
    ({ lockedUntil, incident, incidentLink, name, studentGroup, attempt, answers, step, events, tutorialDone, subview } = x); startedAt = +x.startedAt || startedAt; timeExtra = +x.timeExtra || 0; lockStart = +x.lockStart || 0; timeUpLogged = !!x.timeUpLogged;
    if (x.resumed) {
        resumedAttempt = attempt;
        violationCount = 0;
        return;
    }
    violationCount = 1;
    if (!incidentLink && incident && task().ek)
        encryptPacket(incident).then(l => { incidentLink = l; persistLock(); render(); }).catch(() => { });
}
catch { } }
function resetStudent() { if (lockedUntil > Date.now())
    return; resumedAttempt = ''; name = ''; studentGroup = ''; attempt = id(); answers = empty(); step = 0; events = []; violationCount = 0; lockedUntil = 0; unlockCode = ''; incident = null; incidentLink = ''; tutorialDone = false; subview = 'form'; packetLink = ''; startedAt = 0; timeExtra = 0; lockStart = 0; timeUpLogged = false; startTutorial(); loadDraft(); restoreLock(); }
async function violation(kind) { if (page !== 'student' || !task().strict || subview === 'sent' || !tutorialDone || lockedUntil > Date.now())
    return; events.push({ time: dt(), type: kind }); violationCount = 1; lockedUntil = Date.now() + 86400000; lockStart = Date.now(); unlockCode = ''; incidentLink = ''; incident = { kind: 'incident', incidentId: id(), id: attempt, task: task().id, name: name.trim(), group: studentGroup.trim(), type: kind, time: dt(), until: lockedUntil, pos: seg(step, task().n), view: subview }; notice = ''; persistLock(); render(); try {
    if (!task().ek) {
        if (standalone)
            throw Error('Nav uzdevuma atslēgas.');
        const oldKey = lockKey();
        await publish(true);
        incident.task = task().id;
        try {
            localStorage.removeItem(oldKey);
        }
        catch { }
    }
    incidentLink = await encryptPacket(incident);
    persistLock();
    saveDraft();
    render();
}
catch (err) {
    notice = 'Incidenta QR neizdevās sagatavot. Vērsies pie instruktora.';
    render();
} }
for (const event of ['copy', 'cut', 'paste', 'contextmenu', 'dragstart'])
    document.addEventListener(event, e => { if (page === 'student' && task().strict && subview !== 'sent') {
        e.preventDefault();
        if (['copy', 'cut', 'paste'].includes(event))
            violation('Bloķēts ' + ({ copy: 'kopēšanas', cut: 'izgriešanas', paste: 'ielīmēšanas' }[event]) + ' mēģinājums');
    } }, true);
const guarding = () => page === 'student' && task().strict && subview !== 'sent' && tutorialDone && subview !== 'tutorial';
let lastBlurLog = 0;
const infoEvent = type => { if (Date.now() - lastBlurLog < 15000) return; lastBlurLog = Date.now(); events.push({ time: dt(), type }); saveDraft(); };
document.addEventListener('keydown', e => {
    if (page === 'student' && task().strict && subview !== 'sent' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); violation('Drukāšanas īsceļš'); }
    // Datora ekrānuzņēmuma īsceļi (Windows: Win+Shift+S, macOS: Cmd+Shift+3/4/5). Ne visos datoros pārlūks tos saņem.
    if (guarding() && e.shiftKey && e.metaKey && ['s', '3', '4', '5'].includes(e.key.toLowerCase())) { $('blackout').hidden = false; violation('Ekrānuzņēmuma īsceļš'); }
    if (e.key === 'Enter' && e.target.dataset?.a === 'detail') e.target.click();
});
document.addEventListener('keyup', e => { if (guarding() && e.key === 'PrintScreen') { $('blackout').hidden = false; violation('Ekrānuzņēmuma taustiņš'); } });
// Kad lapa nav aktīva (cita lietotne, paziņojumu panelis, lietotņu pārslēdzējs), saturs tiek paslēpts. Tas nav pārkāpums.
document.addEventListener('visibilitychange', () => {
    if (page === 'student' && task().strict && subview !== 'sent') { $('blackout').hidden = !document.hidden; if (document.hidden && guarding()) infoEvent('Lapa paslēpta (informatīvi)'); }
    else $('blackout').hidden = true;
});
window.addEventListener('blur', () => { if (guarding()) { $('blackout').hidden = false; infoEvent('Lapa zaudēja fokusu (informatīvi)'); } });
window.addEventListener('focus', () => { if (!document.hidden) $('blackout').hidden = true; });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && guarding()) infoEvent('Iziets no pilnekrāna (informatīvi)'); });
window.addEventListener('beforeprint', () => { if (page === 'student' && task().strict) { $('blackout').hidden = false; violation('Drukāšanas mēģinājums'); } });
window.addEventListener('afterprint', () => $('blackout').hidden = true);
