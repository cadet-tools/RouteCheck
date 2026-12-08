// Apvalks: augšējā josla, sānu izvēlne (dators), apakšējā josla (telefons), kājene, ūdenszīme.
const NAV = () => [
    ['Nodarbība', [['home', 'home', 'Pārskats'], ['qr', 'qr', 'Uzdevuma QR'], ['transfer', 'scan', 'Saņemt darbus'], ['review', 'results', 'Rezultāti', subs.length], ['incidents', 'flag', 'Pārkāpumi', incidents.length, incidents.length > 0]]],
    ['Uzdevums', [['editor', 'route', 'Maršruta kartīte'], ['settings', 'sliders', 'Vērtēšana un laiks'], ['student', 'phone', 'Skolēna skats']]],
    ['Vispārīgi', [['tasks', 'list', 'Visi uzdevumi', Object.keys(workspace.tasks).length], ['move', 'share', 'Pārsūtīšana'], ['data', 'data', 'Dati un kopija'], ['prefs', 'user', 'Iestatījumi'], ['help', 'book', 'Instrukcija'], ['about', 'info', 'Par rīku']]],
];
const TABS = [['home', 'home', 'Pārskats'], ['editor', 'route', 'Kartīte'], ['transfer', 'scan', 'Saņemt'], ['review', 'results', 'Rezultāti'], ['menu', 'menu', 'Vairāk']];
let navCollapsed = false;
const navToggleLabel = () => navCollapsed ? 'Atvērt sānu navigāciju' : 'Sakļaut sānu navigāciju';
function toggleDesktopNav(button) {
    navCollapsed = !navCollapsed;
    $('layout').classList.toggle('nav-collapsed', navCollapsed);
    button.setAttribute('aria-expanded', String(!navCollapsed));
    button.setAttribute('aria-label', navToggleLabel());
    button.setAttribute('data-tooltip', navToggleLabel());
}
function navButton([p, ic, l, count, alert]) { return `<button class="nav-item ${page === p ? 'active' : ''}" data-tooltip="${E(l)}" data-a="page" data-v="${p}" ${page === p ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span>${count !== undefined ? `<span class="count ${alert ? 'alert' : ''}">${count}</span>` : ''}</button>`; }
function renderNav() {
    $('navControls').innerHTML = standalone || previewMode || presentWin ? '' :
        `<h2 class="nav-heading">Izvēlne</h2><button type="button" class="iconbtn ghost nav-toggle" data-a="toggleDesktopNav" aria-controls="nav" aria-expanded="${!navCollapsed}" aria-label="${navToggleLabel()}" data-tooltip="${navToggleLabel()}">${icon('sidebar')}</button>`;
    $('nav').innerHTML = standalone || previewMode ? '' : NAV().map(([g, items]) => `<div class="nav-title">${g}</div>` + items.map(navButton).join('')).join('');
    const tb = $('tabbar'); if (tb) tb.innerHTML = standalone || previewMode ? '' : TABS.map(([p, ic, l]) => `<button class="${page === p || (p === 'menu' && !TABS.some(t => t[0] === page)) ? 'active' : ''}" data-a="page" data-v="${p}">${icon(ic)}<span>${l}</span></button>`).join('');
}
function taskOptionLabel(record) {
    const label = [record.group, record.school || record.published?.school].filter(Boolean).join(' · ');
    return record.title + (label ? ' (' + label + ')' : '');
}
function taskSwitcher() {
    const published = [], drafts = [], ended = [];
    for (const record of sortedTasks()) {
        const list = !record.published ? drafts : phaseOf(record.published) === 'ended' ? ended : published;
        list.push(record);
    }
    const groups = [['Publicētie uzdevumi', published], ['Melnraksti un kopijas', drafts], ['Noslēgtās nodarbības', ended]];
    return `<select class="taskswitch" id="taskSwitch" aria-label="Aktīvais uzdevums">${groups.filter(([, list]) => list.length).map(([label, list]) =>
        `<optgroup label="${label}">${list.map(record => `<option value="${E(record.id)}" ${record.id === workspace.activeId ? 'selected' : ''}>${E(taskOptionLabel(record))}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
function renderTop() {
    const tp = themePref();
    const themeBtn = `<button class="iconbtn ghost" data-a="theme" data-tooltip="Stils: ${E(STYLES.find(x => x[0] === tp)?.[1] || '')}" aria-label="Mainīt stilu">${icon(tp === 'auto' ? 'auto' : document.documentElement.dataset.theme === 'light' ? 'sun' : 'moon')}</button>`;
    let mid = '';
    if (!(standalone || previewMode)) mid = taskSwitcher();
    const newBtn = (standalone || previewMode) ? '' : `<button class="newcard" data-a="newTask" data-tooltip="Izveidot jaunu maršruta kartīti">${icon('plus')}<span>Jauna kartīte</span></button>`;
    const calcBtn = !calculatorAvailable() ? '' : (standalone || previewMode) && page === 'student'
        ? `<button class="calc-top${tutorialNeedsCalc() ? ` calc-prompt${tutorialError ? ' missed' : ''}` : calcNudgeTimer && canNudgeCalc() ? ' calc-nudge' : ''}" data-calc-open="1" data-tooltip="Kalkulators" aria-label="Atvērt kalkulatoru">${icon('calc')}</button>`
        : `<button class="iconbtn ghost calc-open-btn" data-calc-open="1" data-tooltip="Kalkulators" aria-label="Atvērt kalkulatoru">${icon('calc')}</button>`;
    const studentBrand = (standalone || previewMode) && ['student', 'result', 'studentStart'].includes(page);
    const infoBtn = studentBrand ? `<button type="button" class="iconbtn ghost student-info" data-a="studentAbout" aria-label="Par rīku" aria-haspopup="dialog" aria-controls="studentAbout" data-tooltip="Par rīku">${icon('info')}</button>` : '';
    const brand = `${LOGO}${studentBrand
        ? '<b>Route<span>Write</span></b>'
        : `<b>Route<span>Check</span>${standalone || previewMode ? '' : '<small>instruktora darba vide</small>'}</b>`}`;
    const brandControl = standalone || previewMode || presentWin
        ? `<div class="brand">${brand}</div>`
        : `<button type="button" class="brand brand-reload" data-a="reloadInstructor" aria-label="Pārlādēt RouteCheck">${brand}</button>`;
    $('top').innerHTML = `${brandControl}<div class="spacer"></div>${newBtn}${mid}${calcBtn}${infoBtn}${themeBtn}${(standalone || previewMode) ? '' : `<button class="profbtn" data-a="page" data-v="prefs" data-tooltip="${profileName() ? E(profileName()) + ' — iestatījumi' : 'Iestatījumi: norādi savu vārdu'}" aria-label="Iestatījumi">${avatar()}</button>`}`;
}
const privacyLink = () => '<a href="privatums.html" target="_blank" rel="noopener">Privātuma politika</a>';
function showStudentAbout() {
    if (!(standalone || previewMode) || !['student', 'studentStart', 'result'].includes(page)) return;
    const dialog = $('studentAbout');
    if (dialog.open) return;
    dialog.innerHTML = `<div class="section-title"><h2 id="studentAboutTitle">Par rīku</h2><form method="dialog"><button class="iconbtn ghost" aria-label="Aizvērt" autofocus>${icon('x')}</button></form></div>
        <p><b>RouteWrite</b> ir RouteCheck skolēna darba vide.</p>
        <h3>Kā pildīt un iesniegt</h3>
        <ol class="guide mt-s">
            <li>Noskenē instruktora uzdevuma QR. Izpildi pamācību un norādi vārdu, uzvārdu, grupu vai kursu un skolu. Izvēlies vai ieraksti instruktoru.</li>
            <li>Pirms iesniegšanas spied <b>Pārskatīt visu kartīti</b>. Papīra kartītes skats un kalkulators ir pieejami, ja instruktors tos atļāvis šajā uzdevumā.</li>
            <li>Parādi instruktoram iesnieguma QR. Ja lapa aizveras, atver RouteWrite tajā pašā pārlūkā, lai atgrieztos pie sava darba vai iesnieguma.</li>
        </ol>
        <h3>Kā apskatīt vērtējumu</h3>
        <p>Iesnieguma skatā spied <b>Skenēt rezultāta QR</b> un noskenē tieši tev parādīto kodu tajā pašā telefonā un pārlūkā. Redzēsi punktus, procentus un instruktora izvēlēto vērtējumu, kā arī to, kuros laukos kļūdījies.</p>
        <h3>Interneta savienojums</h3><p>${connectionHelp}</p>
        <p>${privacyLink()}</p>
        <p class="muted">RouteCheck ${VERSION} · Izstrādātājs ${E(APP.developer)}</p>`;
    dialog.showModal();
}
function installedApp() {
    return navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
}
function browserLabel() {
    const ua = navigator.userAgent || '';
    if (installedApp()) return 'Tīmekļa lietotne';
    if (/Edg(?:A|iOS)?\//.test(ua)) return 'Edge';
    if (/FxiOS|Firefox\//.test(ua)) return 'Firefox';
    if (/SamsungBrowser/.test(ua)) return 'Samsung Internet';
    if (/; wv\)|Instagram|FBAN|FBAV|MicroMessenger|Line\//i.test(ua)) return 'Iebūvēts pārlūks';
    if (/CriOS|Chrome\//.test(ua)) return 'Chrome';
    if (/Version\/.+Safari\//.test(ua)) return 'Safari';
    if (/iPad|iPhone|iPod/.test(ua)) return 'Iebūvēts pārlūks';
    return 'Pārlūks nav noteikts';
}
// Kājene ar izstrādātāja logo (arī skolēna skatā).
function renderFoot() { const f = $('foot'); f.classList?.toggle('stu', page === 'student'); f.innerHTML = `<a class="dev-logo" href="${APP.url}" target="_blank" rel="noopener" aria-label="Izstrādātājs: ${APP.developer}"><span>Izstrādātājs: ${APP.developer}</span><i class="cadet-mark" role="img" aria-hidden="true"></i></a><span class="foot-meta"><span>RouteCheck ${VERSION}</span><span>Dati paliek tavā ierīcē</span><span>${browserLabel()}</span>${privacyLink()}</span>`; }
// Ūdenszīme: skolēna vārds, darba kods un laiks pāri visam darbam — ekrānuzņēmumu var izsekot līdz konkrētam darbam.
function renderWatermark() {
    const el = $('wm'); if (!el) return;
    const on = page === 'student' && task().strict && tutorialDone && !['tutorial', 'testResult', 'sent'].includes(subview) && lockedUntil <= Date.now();
    el.hidden = !on; if (!on || !el.style) return;
    const t = new Date(), stamp = t.toLocaleDateString('lv-LV') + ' ' + t.toLocaleTimeString('lv-LV', { hour: '2-digit', minute: '2-digit' });
    const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
    const l1 = esc((name.trim() || 'Vārds nav ievadīts') + (studentGroup.trim() ? ' · ' + studentGroup.trim() : '')), l2 = esc('Darbs ' + attempt.slice(0, 6) + ' · ' + stamp);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='260'><g transform='rotate(-24 210 130)' fill='rgba(128,128,128,0.15)' font-family='Barlow,system-ui,sans-serif' font-weight='700' text-anchor='middle'><text x='210' y='126' font-size='18'>${l1}</text><text x='210' y='150' font-size='14'>${l2}</text></g></svg>`;
    el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
let presentationQrObserver;
function render() {
    const menuFocus = document.activeElement?.classList.contains('app-menu-trigger') ? document.activeElement.id : '';
    closeSelectMenu();
    presentationQrObserver?.disconnect();
    if (!scanOv) stopScan();
    if (alarmTimer !== null && !alarmAllowed()) stopAlarm();
    if (page !== 'student') autoGraded();
    const isStudent = page === 'student';
    document.body.classList.toggle('student-protected', isStudent && task().strict);
    const asStudent = standalone || previewMode;
    document.body.classList.toggle('standalone', asStudent);
    document.body.classList.toggle('instructor', !asStudent);
    document.body.classList.toggle('preview', previewMode);
    document.body.classList.toggle('present', (presentMode && page === 'qr') || page === 'feedbackPresent');
    document.body.classList.toggle('hide-ans', !showAnswers && !asStudent);
    if (page !== 'editor' && showAnswers) { showAnswers = false; clearTimeout(showAnsTimer); }
    $('main').classList.toggle('protected', isStudent && task().strict);
    if (calc.open && !calculatorAvailable()) closeCalc();
    renderTop(); renderNav(); renderFoot();
    const warn = !standalone && storageError ? `<div class="notice bad">${E(storageError)}</div>` : '';
    const editorScroll = page === 'editor' && editorTable ? document.querySelector('.editor-scroll')?.scrollLeft : 0;
    $('main').innerHTML = warn + (notice ? `<div class="notice ${noticeTone}" role="${noticeTone ? 'alert' : 'status'}">${E(notice)}</div>` : '') + ({ home, tasks: tasksPage, editor, settings, review, retake: retakeSetupPage, transfer: transferPage, incidents: incidentsPage, student: () => previewMode || standalone ? storageWarning() + student() : devicePage(), qr: qrPage, data: dataPage, about: aboutPage, help: helpPage, menu: menuPage, unlockError: unlockErrorPage, invalidLink: () => header('Šo QR nevar atvērt', 'Palūdz instruktoram uzdevuma vai sava rezultāta QR.'), studentStart: studentStartPage, result: feedbackPage, feedbackPresent: feedbackPresentationPage, prefs: prefsPage, shareOpen: shareOpenPage, move: movePage }[page] || home)();
    if (editorScroll) document.querySelector('.editor-scroll').scrollLeft = editorScroll;
    enhanceSelectMenus();
    if (menuFocus) $(menuFocus)?.focus({ preventScroll: true });
    if ($('qrcanvas')) {
        let data = relay.on && (page === 'transfer' || page === 'move') ? relayLink() : page === 'incidents' ? link('unlock', unlockToken) : isStudent ? (lockedUntil > Date.now() ? incidentLink : packetLink) : page === 'feedbackPresent' ? fbShow?.code : assignmentLink;
        if (data) {
            const canvas = $('qrcanvas');
            try {
                drawQR(data, canvas);
                if ((presentMode || page === 'feedbackPresent') && typeof ResizeObserver !== 'undefined') {
                    // Moduļus zīmē veselos pikseļos — arī pēc loga izmēra maiņas.
                    presentationQrObserver = new ResizeObserver(([entry]) => {
                        const size = Math.round(entry.contentRect.width * devicePixelRatio);
                        if (size > 0 && size !== canvas.width) drawQR(data, canvas, size);
                    });
                    presentationQrObserver.observe(canvas);
                }
            } catch { canvas.replaceWith(document.createTextNode('QR kodu neizdevās izveidot. Izmanto saites kopēšanu.')); }
        }
    }
    $('devFrame')?.addEventListener?.('load', syncPreviewConnection, { once: true });
    renderWatermark(); tickTimer(); fitCourse(); fitDevice(); if (page === 'student' && fillMode === 'card' && subview === 'form') scrollCardCol();
    { const sl = document.querySelector?.('.rs-list .pp.sel'), L = sl?.parentElement; if (L && 'scrollTop' in L && (sl.offsetTop < L.scrollTop || sl.offsetTop + sl.offsetHeight > L.scrollTop + L.clientHeight)) L.scrollTop = sl.offsetTop - 8; }
    if (isStudent) { keepAwake(); armBackGuard(); if (standalone && !render.persisted) { render.persisted = true; askPersist(); } }
    saveWorkspace(); saveDraft();
}
