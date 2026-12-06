const navItems = () => [['home', '◫  Pārskats'], ['tasks', '☰  Uzdevumi (' + Object.keys(workspace.tasks).length + ')'], ['editor', '⌖  Maršruta kartīte'], ['settings', '☷  Pielaides'], ['transfer', '▧  Saņemt darbus'], ['review', '✓  Rezultāti (' + subs.length + ')'], ['incidents', '⚑  Pārkāpumi (' + incidents.length + ')'], ['student', '▯  Skolēna skats (tests)'], ['data', '⛁  Dati un kopija']];
function renderNav() { $('nav').innerHTML = standalone ? '' : '<div class="eyebrow" style="padding:8px 10px">Darba vide</div>' + navItems().map(([p, l]) => btn(l, 'page', p, page === p ? 'active' : '')).join('') + `<div class="note mt">Aktīvais uzdevums:<br><strong>${E(title)}</strong>${publicTask ? '<br><span class="muted">Publicēts</span>' : '<br><span class="muted">Melnraksts</span>'}</div>`; }
function render() {
    stopScan();
    const isStudent = page === 'student';
    document.body.classList.toggle('student-protected', isStudent && task().strict);
    document.body.classList.toggle('standalone', standalone);
    $('main').classList.toggle('protected', isStudent);
    renderNav();
    $('status').textContent = standalone ? (page === 'student' ? 'IZGLĪTOJAMAIS' : 'ROUTECHECK') : 'INSTRUKTORS';
    const warn = !standalone && storageError ? `<div class="notice bad-notice">${E(storageError)}</div>` : '';
    $('main').innerHTML = warn + (notice ? `<div class="notice">${E(notice)}</div>` : '') + ({ home, tasks: tasksPage, editor, settings, review, transfer: transferPage, incidents: incidentsPage, student, qr: qrPage, data: dataPage, unlockError: unlockErrorPage }[page] || home)();
    if ($('qrcanvas')) {
        let data = page === 'incidents' ? link('unlock', unlockToken) : isStudent ? (lockedUntil > Date.now() ? incidentLink : packetLink) : assignmentLink;
        if (data) { try { drawQR(data, $('qrcanvas')); } catch (err) { $('qrcanvas').replaceWith(document.createTextNode('QR kodu neizdevās izveidot. Izmanto saites kopēšanu.')); } }
    }
    saveWorkspace(); saveDraft();
}
