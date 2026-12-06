document.addEventListener('input', e => { let t = e.target, d = t.dataset; if (t.id === 'tCoord') {
    t.value = t.value.replace(/\D/g, '').slice(0, 8);
    tutorialCoord = t.value;
} if (t.id === 'tAngle')
    tutorialAngle = t.value; if (t.id === 'tDistance')
    tutorialDistance = t.value; if (t.id === 'tAgree')
    tutorialAgree = t.checked; if (t.id === 'title')
    title = t.value; if (t.id === 'group')
    group = t.value; if (t.id === 'name')
    name = t.value; if (t.id === 'studentGroup')
    studentGroup = t.value; if (t.id === 'base')
    base = t.value.trim().split('#')[0]; if (t.id === 'importText')
    importText = t.value; if (d.ref !== undefined) {
    if (['from', 'to'].includes(d.k))
        t.value = t.value.replace(/\D/g, '').slice(0, 8);
    refs[+d.ref][d.k] = t.value;
} if (d.answer) {
    if (['from', 'to'].includes(d.answer))
        t.value = t.value.replace(/\D/g, '').slice(0, 8);
    answers[step][d.answer] = t.value;
    refreshResume();
} if (d.cfg && t.type === 'number') {
    let v = Math.max(0, +t.value || 0);
    cfg[d.cfg] = ['x', 'y'].includes(d.cfg) ? Math.floor(v) : v;
    if ($('dTol'))
        $('dTol').textContent = '±' + distTol(cfg) + ' m';
} if (d.over) {
    if (t.value === '')
        delete refs[rowIndex].over[d.over];
    else
        refs[rowIndex].over[d.over] = Math.max(0, +t.value || 0);
} });
document.addEventListener('change', async (e) => { let t = e.target, d = t.dataset; if (t.id === 'rowIndex')
    rowIndex = +t.value;
else if (t.id === 'active')
    active = +t.value;
else if (d.cfg && t.type === 'checkbox')
    cfg[d.cfg] = t.checked;
else if (d.cfg && t.tagName === 'SELECT')
    cfg[d.cfg] = t.value;
else if (d.graded)
    graded[d.graded] = t.checked;
else if (d.given)
    given[d.given] = t.checked;
else if (t.id === 'qrImage') {
    try {
        if (!('BarcodeDetector' in window))
            throw Error('Pārlūks neatbalsta QR attēla nolasīšanu.');
        let bm = await createImageBitmap(t.files[0]), out = await new BarcodeDetector({ formats: ['qr_code'] }).detect(bm);
        if (!out.length)
            throw Error('QR kods nav atrasts.');
        importText = out[0].rawValue;
    }
    catch (err) {
        notice = err.message;
    }
}
else
    return; render(); });
document.addEventListener('click', async (e) => { let el = e.target.closest('[data-a]'); if (!el)
    return; let a = el.dataset.a, v = el.dataset.v; notice = ''; if (page === 'student' && lockedUntil > Date.now() && !['page', 'scanUnlock', 'demoUnlock', 'receiveIncident'].includes(a))
    return; try {
    switch (a) {
        case 'tutorialNext':
            tutorialNext();
            break;
        case 'tutorialPrev':
            tutorialStep = Math.max(0, tutorialStep - 1);
            tutorialError = '';
            break;
        case 'tutorialChoice':
            tutorialChoice = v;
            tutorialError = '';
            break;
        case 'tutorialHelp':
            if (tutorialDone)
                startTutorial(true);
            break;
        case 'tutorialClose':
            if (tutorialHelp) {
                subview = tutorialReturn;
                tutorialHelp = false;
                tutorialError = '';
            }
            break;
        case 'page':
            if (standalone)
                return;
            stopUnlockCamera();
            page = v;
            if (page === 'student' && !attempt) {
                resetStudent();
            }
            break;
        case 'save':
            notice = 'Iestatījumi saglabāti šajā sesijā.';
            break;
        case 'add':
            if (refs.length < 30) {
                refs.push({ from: refs.at(-1).to, to: '', angle: '', distance: '', legend: '', notes: '', mark: '', over: {} });
                publicTask = null;
                answers = empty();
            }
            break;
        case 'remove':
            if (refs.length > 2) {
                refs.pop();
                rowIndex = Math.min(rowIndex, refs.length - 1);
                publicTask = null;
                answers = empty();
            }
            break;
        case 'publish':
            if (lockedUntil > Date.now())
                throw Error('Vispirms atrisini aktīvo incidentu.');
            await publish();
            return;
        case 'copyTask':
            await copyText(assignmentLink);
            return;
        case 'openStudent':
            page = 'student';
            resetStudent();
            break;
        case 'demo':
            if (lockedUntil > Date.now() || !tutorialDone)
                break;
            name = 'Izglītojamais B';
            studentGroup = group;
            answers = demo();
            if (!attempt)
                attempt = id();
            subview = 'form';
            step = 0;
            break;
        case 'reset':
            if (lockedUntil > Date.now())
                throw Error('Darbs ir bloķēts.');
            if (resumedAttempt === attempt) {
                try {
                    localStorage.removeItem(lockKey());
                }
                catch { }
            }
            resetStudent();
            break;
        case 'step':
            step = +v;
            break;
        case 'prev':
            step = Math.max(0, step - 1);
            break;
        case 'next':
            step = Math.min(task().n - 1, step + 1);
            break;
        case 'preview':
            if (!name.trim() || !studentGroup.trim())
                throw Error('Norādi vārdu, uzvārdu un grupu.');
            let missing = answers.findIndex(a => fields.some(([k]) => task().graded[k] && !task().given[k] && !String(a[k] || '').trim()));
            if (missing >= 0) {
                step = missing;
                throw Error('Aizpildi visus vērtējamos laukus.');
            }
            let invalid = answers.findIndex(a => ['from', 'to'].some(k => a[k] && !/^\d{8}$/.test(a[k])));
            if (invalid >= 0) {
                step = invalid;
                throw Error('Koordinātēm jābūt tieši 8 cipariem.');
            }
            let badNumber = answers.findIndex(a => ['angle', 'distance'].some(k => String(a[k] || '').trim() && (!/^\d+(?:[.,]\d+)?$/.test(a[k]) || (k === 'angle' && Number(a[k].replace(',', '.')) > 360))));
            if (badNumber >= 0) {
                step = badNumber;
                throw Error('Leņķim ievadi skaitli no 0 līdz 360, attālumam — nenegatīvu skaitli bez mērvienības.');
            }
            subview = 'preview';
            break;
        case 'backForm':
            subview = 'form';
            break;
        case 'submit':
            if (!tutorialDone || subview !== 'preview' || lockedUntil > Date.now())
                throw Error('Vispirms pabeidz pamācību un pārskati kartīti.');
            await submit();
            return;
        case 'backPreview':
            subview = 'preview';
            break;
        case 'receiveDemo':
            await importSubmission(packetLink);
            return;
        case 'import':
            await importSubmission(importText);
            return;
        case 'camera':
            await scanCamera();
            return;
        case 'image':
            $('qrImage').click();
            return;
        case 'testViolation':
            violation('Simulēts pārkāpums (tests)');
            return;
        case 'receiveIncident':
            await importSubmission(incidentLink);
            return;
        case 'selectIncident':
            selectedIncident = incidents.find(x => x.incidentId === v);
            unlockToken = '';
            break;
        case 'issueCode':
            await makeUnlock();
            break;
        case 'closeUnlock':
            unlockToken = '';
            break;
        case 'scanUnlock':
            await scanUnlockCamera();
            return;
        case 'demoUnlock':
            if (!standalone && unlockToken)
                await verifyUnlock(unlockToken);
            break;
        case 'copySubmission':
            await copyText(packetLink);
            return;
        case 'copyRelay':
            await copyText(transfer);
            return;
        case 'whatsapp':
            window.open('https://wa.me/?text=' + encodeURIComponent(transfer), '_blank', 'noopener,noreferrer');
            return;
        case 'detail':
            let [i, k] = v.split(':'), c = evaluate(refs[+i], subs[active].answers[+i] || {}, k);
            $('detail').innerHTML = `<strong>${E(seg(+i))} · ${E(fields.find(f => f[0] === k)[1])}</strong><div class="grid2 mt"><div><label>Ievadīts</label><h2 class="mono">${E(c.v || '—')}</h2></div><div><label>Pareizi</label><h2 class="mono">${E(c.p || '—')}</h2></div></div><p class="mt">${E(c.why)}</p>`;
            return;
    }
}
catch (err) {
    notice = err.message || 'Darbība neizdevās.';
} refreshResume(); render(); });
// A direct HTTPS link opens only the student or the relay interface.
try {
    if (/^#(?:unlock|task|submit)=/.test(location.hash)) {
        standalone = true;
        page = 'unlockError';
    }
    if (location.hash.startsWith('#unlock=')) {
        standalone = true;
        page = 'unlockError';
        openUnlockLink();
    }
    else if (location.hash.startsWith('#task=')) {
        publicTask = decodeObj(location.hash.slice(6));
        if (!publicTask.key || !Number.isInteger(publicTask.n) || publicTask.n < 1 || publicTask.n > 30)
            throw Error('Nederīgs uzdevuma kods.');
        standalone = true;
        page = 'student';
        resetStudent();
    }
    else if (location.hash.startsWith('#submit=')) {
        standalone = true;
        page = 'transfer';
        transfer = location.href;
    }
}
catch (err) {
    publicTask = null;
    notice = 'Saiti nevar atvērt: ' + err.message;
    page = 'unlockError';
}
render();
