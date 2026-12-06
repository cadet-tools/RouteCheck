document.addEventListener('input', e => {
    let t = e.target, d = t.dataset;
    if (t.id === 'tCoord') { t.value = t.value.replace(/\D/g, '').slice(0, 8); tutorialCoord = t.value; }
    if (t.id === 'tAngle') tutorialAngle = t.value;
    if (t.id === 'tDistance') tutorialDistance = t.value;
    if (t.id === 'tAgree') tutorialAgree = t.checked;
    if (t.id === 'title') { title = t.value; if (publicTask) publicTask.title = title; }
    if (t.id === 'group') { group = t.value; if (publicTask) publicTask.group = group; }
    if (t.id === 'name') name = t.value;
    if (t.id === 'studentGroup') studentGroup = t.value;
    if (t.id === 'base') base = t.value.trim().split('#')[0];
    if (t.id === 'importText') importText = t.value;
    if (d.ref !== undefined) {
        if (['from', 'to'].includes(d.k)) t.value = t.value.replace(/\D/g, '').slice(0, 8);
        refs[+d.ref][d.k] = t.value;
        // Nākamā posma sākums = šī posma beigas (ja nākamais vēl nav aizpildīts vai sakrita ar iepriekšējo vērtību).
        if (d.k === 'to' && refs[+d.ref + 1]) { const nx = refs[+d.ref + 1]; if (!nx.from || nx.from === nx._autoFrom) { nx.from = t.value; nx._autoFrom = t.value; const el = document.querySelector(`[data-ref="${+d.ref + 1}"][data-k="from"]`); if (el) el.value = t.value; } }
    }
    if (d.answer) {
        if (['from', 'to'].includes(d.answer)) t.value = t.value.replace(/\D/g, '').slice(0, 8);
        answers[step][d.answer] = t.value; refreshResume();
    }
    if (d.cfg && t.type === 'number') {
        let v = Math.max(0, +t.value || 0);
        cfg[d.cfg] = ['x', 'y'].includes(d.cfg) ? Math.floor(v) : v;
        if ($('dTol')) $('dTol').textContent = '±' + distTol(cfg) + ' m';
    }
    if (d.over) { if (t.value === '') delete refs[rowIndex].over[d.over]; else refs[rowIndex].over[d.over] = Math.max(0, +t.value || 0); }
    saveWorkspace();
});
document.addEventListener('change', async (e) => {
    let t = e.target, d = t.dataset;
    if (t.id === 'rowIndex') rowIndex = +t.value;
    else if (t.id === 'active') active = +t.value;
    else if (d.cfg && t.type === 'checkbox') { if (d.cfg === 'strict' && publicTask) return; cfg[d.cfg] = t.checked; }
    else if (d.cfg && t.tagName === 'SELECT') cfg[d.cfg] = t.value;
    else if (d.graded) graded[d.graded] = t.checked;
    else if (d.given) { if (publicTask) return; given[d.given] = t.checked; if (t.checked) graded[d.given] = false; }
    else if (t.id === 'qrImage') {
        try { const v = await decodeImageFile(t.files[0]); await importSubmission(v); return; }
        catch (err) { notice = err.message; }
    }
    else if (t.id === 'backupFile') {
        try { notice = await importBackup(await t.files[0].text()); page = 'tasks'; }
        catch (err) { notice = err.message; }
    }
    else return;
    render();
});
document.addEventListener('click', async (e) => {
    let el = e.target.closest('[data-a]'); if (!el) return;
    let a = el.dataset.a, v = el.dataset.v; notice = '';
    if (page === 'student' && lockedUntil > Date.now() && !['page', 'scanUnlock', 'demoUnlock', 'receiveIncident'].includes(a)) return;
    if (!['ask', 'delTask', 'delSub', 'wipe', 'newAttempt'].includes(a)) confirmAction = '';
    try {
        switch (a) {
            case 'tutorialNext': tutorialNext(); break;
            case 'tutorialPrev': tutorialStep = Math.max(0, tutorialStep - 1); tutorialError = ''; break;
            case 'tutorialChoice': tutorialChoice = v; tutorialError = ''; break;
            case 'tutorialHelp': if (tutorialDone) startTutorial(true); break;
            case 'tutorialClose': if (tutorialHelp) { subview = tutorialReturn; tutorialHelp = false; tutorialError = ''; } break;
            case 'page':
                if (standalone) return;
                stopUnlockCamera(); page = v;
                if (page === 'student' && !attempt) resetStudent();
                break;
            case 'ask': confirmAction = v; break;
            case 'cancelConfirm': break;
            case 'add':
                if (publicTask) throw Error('Publicētam uzdevumam posmu skaitu mainīt nevar. Izveido kopiju.');
                if (refs.length < 30) { refs.push(blankLeg(refs.at(-1).to)); answers = empty(); }
                break;
            case 'remove':
                if (publicTask) throw Error('Publicētam uzdevumam posmu skaitu mainīt nevar. Izveido kopiju.');
                if (refs.length > 1) { refs.pop(); rowIndex = Math.min(rowIndex, refs.length - 1); answers = empty(); }
                break;
            case 'sample':
                if (publicTask) break;
                refs = sampleRefs(); if (title === 'Jauna maršruta kartīte') title = 'Parauga maršruts'; answers = empty(); notice = 'Ielādēts parauga maršruts (izdomāti dati).';
                break;
            case 'publish':
                if (page === 'student' && lockedUntil > Date.now()) throw Error('Vispirms atrisini aktīvo incidentu.');
                await publish(); return;
            case 'copyTask': await copyText(assignmentLink); return;
            case 'print': render(); setTimeout(() => window.print(), 50); return;
            case 'openStudent': page = 'student'; attempt = ''; resetStudent(); break;
            case 'demo':
                if (lockedUntil > Date.now() || !tutorialDone) break;
                name = 'Testa skolēns'; studentGroup = group || 'TESTS'; answers = demo(); if (!attempt) attempt = id(); subview = 'form'; step = 0;
                break;
            case 'reset':
                if (lockedUntil > Date.now()) throw Error('Darbs ir bloķēts.');
                if (resumedAttempt === attempt) { try { localStorage.removeItem(lockKey()); } catch { } }
                resetStudent(); break;
            case 'newAttempt':
                if (confirmAction !== 'newAttempt:x') { confirmAction = 'newAttempt:x'; break; }
                confirmAction = ''; clearDraft(); packetLink = ''; attempt = ''; resetStudent(); break;
            case 'step': step = +v; break;
            case 'prev': step = Math.max(0, step - 1); break;
            case 'next': step = Math.min(task().n - 1, step + 1); break;
            case 'preview': {
                if (!name.trim() || !studentGroup.trim()) throw Error('Norādi vārdu, uzvārdu un grupu.');
                const t = task();
                let missing = answers.findIndex(a => fields.some(([k]) => t.graded[k] && !t.given[k] && !String(a[k] || '').trim()));
                if (missing >= 0) { step = missing; throw Error('Aizpildi visus vērtējamos laukus.'); }
                let invalid = answers.findIndex(a => ['from', 'to'].some(k => a[k] && !/^\d{8}$/.test(a[k])));
                if (invalid >= 0) { step = invalid; throw Error('Koordinātēm jābūt tieši 8 cipariem.'); }
                let badNumber = answers.findIndex(a => ['angle', 'distance'].some(k => String(a[k] || '').trim() && !isNum(a[k], k === 'angle' ? 360 : Infinity)));
                if (badNumber >= 0) { step = badNumber; throw Error('Leņķim ievadi skaitli no 0 līdz 360, attālumam — nenegatīvu skaitli bez mērvienības.'); }
                subview = 'preview'; break;
            }
            case 'backForm': subview = 'form'; break;
            case 'submit':
                if (!tutorialDone || subview !== 'preview' || lockedUntil > Date.now()) throw Error('Vispirms pabeidz pamācību un pārskati kartīti.');
                await submit(); return;
            case 'backPreview': subview = 'preview'; break;
            case 'receiveDemo': await importSubmission(packetLink); return;
            case 'import': await importSubmission(importText); importText = ''; return;
            case 'scan': await startBatchScan(); if (!scanStop) render(); else { el.textContent = '■ Apturēt kameru'; } return;
            case 'image': $('qrImage').click(); return;
            case 'testViolation': violation('Simulēts pārkāpums (tests)'); return;
            case 'receiveIncident': await importSubmission(incidentLink); return;
            case 'selectIncident': selectedIncident = incidents.find(x => x.incidentId === v); unlockToken = ''; break;
            case 'issueCode': await makeUnlock(); break;
            case 'closeUnlock': unlockToken = ''; break;
            case 'scanUnlock': await scanUnlockCamera(); return;
            case 'demoUnlock': if (!standalone && unlockToken) await verifyUnlock(unlockToken); break;
            case 'copySubmission': await copyText(packetLink); return;
            case 'copyRelay': await copyText(transfer); return;
            case 'whatsapp': window.open('https://wa.me/?text=' + encodeURIComponent(transfer), '_blank', 'noopener,noreferrer'); return;
            case 'pick': active = Math.max(0, Math.min(subs.length - 1, +v)); break;
            case 'csv': downloadCSV(v); return;
            case 'delSub': subs = subs.filter(s => s.id !== v); active = Math.max(0, Math.min(active, subs.length - 1)); confirmAction = ''; notice = 'Darbs dzēsts.'; break;
            case 'newTask': await createTask(); page = 'editor'; break;
            case 'openTask': await activate(v); page = 'home'; break;
            case 'dupTask': await duplicateTask(v); page = 'editor'; notice = 'Izveidota kopija. Tā ir melnraksts — vari mainīt posmus un iestatījumus.'; break;
            case 'delTask': await deleteTask(v); confirmAction = ''; notice = 'Uzdevums dzēsts.'; break;
            case 'backup': exportBackup(); notice = 'Rezerves kopija lejupielādēta.'; break;
            case 'restore': $('backupFile').click(); return;
            case 'wipe':
                try { localStorage.removeItem(WS_KEY); } catch { }
                workspace = { v: 4, activeId: '', tasks: {}, base: '' }; lastSaved = ''; keyCache.clear(); await createTask(); page = 'home'; confirmAction = ''; notice = 'Visi dati no šīs ierīces dzēsti.'; break;
            case 'detail': {
                let [i, k] = v.split(':'), c = evaluate(refs[+i], subs[active].answers[+i] || {}, k);
                $('detail').innerHTML = `<strong>${E(seg(+i))} · ${E(fields.find(f => f[0] === k)[1])}</strong><div class="grid2 mt"><div><label>Ievadīts</label><h2 class="mono">${E(c.v || '—')}</h2></div><div><label>Pareizi</label><h2 class="mono">${E(c.p || '—')}</h2></div></div><p class="mt">${E(c.why)}</p>`;
                return;
            }
        }
    } catch (err) { notice = err.message || 'Darbība neizdevās.'; }
    refreshResume(); render();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.a === 'pick') e.target.click(); });

// Palaišana. Tieša saite (#task=, #submit=, #unlock=) atver tikai skolēna vai pārsūtīšanas skatu; bez saites — instruktora darba vidi.
const appReady = (async () => {
    try {
        if (/^#(?:unlock|task|submit)=/.test(location.hash)) { standalone = true; page = 'unlockError'; }
        if (location.hash.startsWith('#unlock=')) { await openUnlockLink(); }
        else if (location.hash.startsWith('#task=')) {
            const t = await unpackObj(location.hash.slice(6));
            if (t?.key?.kty === 'RSA') throw Error('Šis ir vecs ROUTECHECK 3.4 uzdevuma QR. Lūdz instruktoram jaunu QR.');
            if (!t || typeof t.id !== 'string' || typeof t.ek !== 'string' || typeof t.vk !== 'string' || !Number.isInteger(t.n) || t.n < 1 || t.n > 30 || !t.graded || !t.given || !Array.isArray(t.values)) throw Error('Nederīgs uzdevuma kods.');
            publicTask = t; standalone = true; page = 'student'; resetStudent();
        }
        else if (location.hash.startsWith('#submit=')) { standalone = true; page = 'transfer'; transfer = location.href; }
        else { await loadWorkspace(); }
    } catch (err) {
        publicTask = null; standalone = true;
        notice = 'Saiti nevar atvērt: ' + err.message; page = 'unlockError';
    }
    render();
})();
