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
    localStorage.setItem(lockKey(), JSON.stringify({ lockedUntil, incident, incidentLink, name, studentGroup, attempt, answers, step, events, tutorialDone, subview, publicTask: task().ek ? task() : null }));
}
catch { } }
function persistResume(token) { try {
    let key = lockKey(), old = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ lockedUntil: 0, incident: null, incidentLink: '', name, studentGroup, attempt, answers, step, events, tutorialDone, subview, publicTask: task(), resumed: true, unlockProof: token || old.unlockProof || '' }));
}
catch { } }
function refreshResume() { if (standalone && resumedAttempt === attempt && attempt && lockedUntil === 0 && subview !== 'sent')
    persistResume(); saveDraft(); }
// Skolēna melnraksts: atbildes pārdzīvo lapas pārlādi vai nejaušu aizvēršanu.
const draftKey = () => 'routecheck:draft:' + task().id;
function saveDraft() { if (!standalone || page !== 'student' || !attempt || !task().ek) return; try {
    localStorage.setItem(draftKey(), JSON.stringify({ attempt, name, studentGroup, answers, step, events, tutorialDone, subview: subview === 'tutorial' ? tutorialReturn : subview, packetLink, saved: Date.now() }));
} catch { } }
function loadDraft() { if (!standalone) return; try {
    const x = JSON.parse(localStorage.getItem(draftKey()) || 'null');
    if (!x || !Array.isArray(x.answers) || x.answers.length !== task().n || typeof x.attempt !== 'string') return;
    ({ attempt, name, studentGroup, answers, step } = x); events = Array.isArray(x.events) ? x.events : []; packetLink = x.packetLink || '';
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
    ({ lockedUntil, incident, incidentLink, name, studentGroup, attempt, answers, step, events, tutorialDone, subview } = x);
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
    return; resumedAttempt = ''; name = ''; studentGroup = ''; attempt = id(); answers = empty(); step = 0; events = []; violationCount = 0; lockedUntil = 0; unlockCode = ''; incident = null; incidentLink = ''; tutorialDone = false; subview = 'form'; packetLink = ''; startTutorial(); loadDraft(); restoreLock(); }
async function violation(kind) { if (page !== 'student' || !task().strict || subview === 'sent' || !tutorialDone || lockedUntil > Date.now())
    return; events.push({ time: dt(), type: kind }); violationCount = 1; lockedUntil = Date.now() + 86400000; unlockCode = ''; incidentLink = ''; incident = { kind: 'incident', incidentId: id(), id: attempt, task: task().id, name: name.trim(), group: studentGroup.trim(), type: kind, time: dt(), until: lockedUntil, pos: seg(step, task().n), view: subview }; notice = ''; persistLock(); render(); try {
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
document.addEventListener('keydown', e => { if (page === 'student' && task().strict && subview !== 'sent' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
    e.preventDefault();
    violation('Drukāšanas īsceļš');
} if (e.key === 'Enter' && e.target.dataset.a === 'detail')
    e.target.click(); });
document.addEventListener('visibilitychange', () => { if (page === 'student' && task().strict && subview !== 'sent') {
    $('blackout').hidden = !document.hidden;
    if (document.hidden && tutorialDone && subview !== 'tutorial')
        events.push({ time: dt(), type: 'Lapa paslēpta — informatīvs notikums, nevis pārkāpums' });
}
else
    $('blackout').hidden = true; });
window.addEventListener('beforeprint', () => { if (page === 'student' && task().strict) {
    $('blackout').hidden = false;
    violation('Drukāšanas mēģinājums');
} });
window.addEventListener('afterprint', () => $('blackout').hidden = true);
