// Grupas laika statuss (nodarbību vadītājam): pirms sākuma / notiek / beidzies.
function sessionState(t = publicTask) {
    const w = windowOf(t); if (!w) return null; const n = now();
    return n < w.start ? { k: 'before', label: uiText('Līdz sākumam'), left: w.start - n } : n < w.end ? { k: 'running', label: 'Atlicis', left: w.end - n } : { k: 'ended', label: uiText('Laiks beidzies'), left: 0 };
}
function tickSession() {
    if (standalone || page !== 'qr') return;
    const st = sessionState(), el = $('sessClock'); if (!st || !el || el.textContent === undefined) return;
    if (el.dataset.k !== st.k) { render(); return; }
    el.textContent = st.left ? fmtTime(st.left / 1000) : '0:00';
}
function sessionPanel() {
    const w = windowOf(publicTask), st = sessionState();
    return uiText`<div class="session ${st.k}"><div><div class="muted">${st.label}</div><div class="session-clock" id="sessClock" data-k="${st.k}">${st.left ? fmtTime(st.left / 1000) : '0:00'}</div></div><div class="session-times"><div><span class="muted">Sākums</span><b>${clockHM(w.start)}</b></div><div><span class="muted">Beigas</span><b>${clockHM(w.end)}</b></div></div></div>`;
}
function nextGroupForm() {
    const card = workspace.tasks[cardRootId(activeRecord())];
    return uiText`<section class="card no-present"><h2>Nākamā grupa</h2><p class="muted">Jaunā nodarbība pārņems kartītes noklusējumus. Pirms QR publicēšanas vari tos mainīt šai grupai.</p><div class="grid2 mt"><div><label for="nextGroupName">Kurss vai grupa</label><input id="nextGroupName" maxlength="60" required></div><div><label for="nextGroupSchool">Skolas nosaukums (pēc izvēles)</label><input id="nextGroupSchool" maxlength="100" value="${E(card?.school || school)}"></div></div><div class="row mt-s">${btn(icon('plus') + uiText('Izveidot nodarbību'), 'nextGroup', '', 'primary')}</div></section>`;
}
// Sagatavotās grupas (6.7): iepriekš ieraksti grupu, sagatavošanās un darba laiku; nodarbībā tikai „Sākt”.
function planCard() {
    if (activeRecord()?.cardId) return '';
    const plan = cfg.plan || [];
    const rows = plan.map((p, i) => uiText`<div class="plan-row ${p.used ? 'used' : ''}"><div class="plan-g"><label for="pl${i}g">Grupa</label><input id="pl${i}g" data-plan="${i}:g" value="${E(p.g || '')}" maxlength="60" placeholder="piem., 9.c"></div><div class="plan-g"><label for="pl${i}s">Skolas nosaukums (pēc izvēles)</label><input id="pl${i}s" data-plan="${i}:school" value="${E(p.school || '')}" maxlength="100"></div><div class="plan-n"><label for="pl${i}p">Sagatavošanās, min</label><input id="pl${i}p" type="number" inputmode="numeric" min="0" max="60" data-plan="${i}:prep" value="${E(p.prep ?? 3)}"></div><div class="plan-n"><label for="pl${i}l">Darba laiks, min</label><input id="pl${i}l" type="number" inputmode="numeric" min="0" max="600" data-plan="${i}:limit" value="${E(p.limit ?? '')}" placeholder="bez limita"></div><div class="plan-act">${p.used ? uiText`<span class="chip ok">Sākts ${E(clockHM(p.used))}</span>` : ''}${btn(icon('play') + (p.used ? uiText('Sākt vēlreiz') : uiText('Sākt')), 'planStart', i, p.used ? 'sm' : 'sm primary')}${btn(uiText('Noņemt'), 'planDel', i, 'sm ghost')}</div></div>`).join('');
    return uiText`<section class="card no-present" id="planCard"><h2>Sagatavotās grupas</h2><p class="muted">Ieraksti grupas un laiku iepriekš — nodarbībā spied tikai „Sākt”. Katrai grupai ir savs kods un atsevišķi rezultāti; iestatījumi saglabājas šajā kartītē.</p>${rows ? `<div class="plan-list mt">${rows}</div>` : ''}<div class="row mt">${btn(icon('plus') + 'Pievienot grupu', 'planAdd', '', plan.length ? '' : 'primary')}</div></section>`;
}
function qrPage() {
    if (activeRecord()?.cardTemplate) return header(uiText('Uzdevuma QR'), E(title)) +
        nextGroupForm() + cardSessionsPanel(activeRecord().id) + planCard();
    if (!publicTask) return header(uiText('Uzdevuma QR')) + uiText`<section class="card center"><h2>Uzdevums vēl nav publicēts</h2><p class="muted mt-s">Publicējot rīks pārbauda pareizās atbildes un izveido QR, ko izglītojamie noskenē.</p><div class="row mt" style="justify-content:center">${btn(uiText('Publicēt uzdevumu'), 'publish', '', 'primary lg')}${btn(uiText('Rediģēt kartīti'), 'page', 'editor', 'lg')}</div></section>` + (activeRecord()?.cardId ? '' : nextGroupForm()) + planCard();
    const timed = +cfg.limit > 0 || publicTask.start;
    if (timed && !publicTask.start) return header(uiText('Uzdevuma QR'), E(title) + (group ? ', ' + E(group) : '')) +
        uiText`<section class="card center">${taskGroupField()}<h2>Sāc laiku, kad grupa ir gatava</h2><p class="muted mt-s">QR parādīsies uzreiz. Sagatavošanās laikā izglītojamie noskenē kodu un iziet pamācību; darbs visiem sākas apaļā minūtē un beidzas vienlaikus.</p><div class="grid2 mt" style="max-width:460px;margin-left:auto;margin-right:auto;text-align:left"><div><label for="prep">Sagatavošanās (min)</label><input id="prep" type="number" inputmode="numeric" min="0" max="60" data-cfg="prep" value="${E(cfg.prep ?? 3)}" ${publishedGroup() ? 'readonly' : ''}></div><div><label for="limit2">Darba laiks (min)</label><input id="limit2" type="number" inputmode="numeric" min="1" max="600" data-cfg="limit" value="${E(cfg.limit)}" ${publishedGroup() ? 'readonly' : ''}></div></div><div class="row mt-l" style="justify-content:center">${btn(uiText('Sākt laiku un rādīt QR'), 'startSession', '', 'primary lg')}</div><p class="hint">Laiks tiek ņemts no servera pulksteņa, nevis no ierīcēm.</p><div class="row mt" style="justify-content:center">${publishedGroup() ? '' : confirmBtn(uiText('Noņemt šo QR'), 'unpublish', '', uiText('Jā, noņemt QR'))}</div></section>` + nextGroupForm() + planCard();
    const st = sessionState();
    if (presentMode) return presentView(st);
    return header(uiText('Uzdevuma QR'), E(title) + (group ? ', ' + E(group) : ''), btn(icon('present') + uiText('Atvērt jaunā logā'), 'presentWin', '', 'primary') + btn(uiText('Pilnekrāns šeit'), 'present') + btn(uiText('Kopēt saiti'), 'copyTask') + btn(uiText('Drukāt'), 'print')) +
        `<section class="card center">${taskGroupField()}${st ? sessionPanel() : ''}<div class="qr-meta mt">${uiText`<span class="chip">${refs.length} posmi</span>`}${cfg.strict ? uiText('<span class="chip ok">Godīga izpilde ieslēgta</span>') : ''}${st && st.k === 'ended' ? uiText('<span class="chip bad">Šis kods vairs neļauj sākt darbu</span>') : ''}</div>${qrCanvas()}<p class="muted">${base ? uiText('Saiti var arī nosūtīt izglītojamajiem, piemēram, e-klasē.') : uiText('Lapa atvērta kā lokāls fails, tāpēc QR satur kodu, nevis saiti. Lieto publicēto adresi.')}</p><div class="row mt no-print" style="justify-content:center">${btn(uiText('Izmēģināt kā izglītojamais'), 'openStudent', '', 'ghost')}${publishedGroup() ? '' : confirmBtn(uiText('Noņemt šo QR'), 'unpublish', '', subs.length ? uiText`Jā, noņemt (${subs.length} darbi paliek)` : uiText('Jā, noņemt QR'))}</div></section>` +
        planCard() + nextGroupForm() +
        uiText`<p class="note">QR satur uzdevuma struktūru${st ? ', laiku' : ''} un tavu publisko atslēgu, bet ne pareizās atbildes.</p>`;
}
function incidentsPage() {
    let o = selectedIncident;
    return header(uiText('Pārkāpumi'), uiText('Darbi, kas apturēti godīgas izpildes dēļ'), btn(icon('scan') + uiText('Skenēt incidenta QR'), 'page', 'transfer', 'primary')) +
        `<section class="card">${incidents.length ? `<div class="stack">${incidents.map(x => `<div class="taskrow ${o && o.incidentId === x.incidentId ? 'on' : ''}"><div><h3>${E(x.name || uiText('Vārds nav ievadīts'))}</h3><div class="meta">${E(x.type)}, ${E(x.time)}</div></div><div class="row">${btn(uiText('Atvērt'), 'selectIncident', x.incidentId, 'sm')}${standalone || previewMode ? '' : confirmBtn(uiText('Dzēst'), 'delIncident', x.incidentId, uiText('Jā, dzēst pārkāpumu'))}</div></div>`).join('')}</div>` : uiText('<p class="muted">Nav saņemtu incidentu. Ja izglītojamā darbs tiek apturēts, viņa telefonā parādās incidenta QR — noskenē to sadaļā „Saņemt darbus”.</p>')}</section>` +
        (o ? uiText`<section class="card"><h2>${E(o.name || uiText('Vārds nav ievadīts'))}</h2><p class="muted">${[o.group, o.school].filter(Boolean).map(E).join(', ') || uiText('Grupa nav norādīta')}</p><div class="about mt"><dl><dt>Notikums</dt><dd>${E(o.type)}</dd><dt>Laiks (izglītojamā ierīcē)</dt><dd>${E(o.time)}</dd><dt>Posms</dt><dd>${E(o.pos)}</dd><dt>Darba kods</dt><dd class="mono">${E(String(o.id).slice(0, 6))}</dd></dl></div><div class="row mt">${btn(uiText('Atļaut turpināt'), 'issueCode', '', 'primary')}</div><p class="hint">Atbloķēšanas QR ir derīgs 15 minūtes un tikai šim darbam. Izglītojamā atbildes saglabājas.</p>${unlockToken ? uiText`<div class="unlock-card"><h3>Parādi šo QR izglītojamajam</h3><div class="unlock-qr">${qrCanvas()}</div><p class="unlock-caption">Izglītojamais to noskenē savā telefonā un turpina darbu.</p><div class="unlock-actions">${!standalone && incident?.incidentId === o.incidentId ? btn(uiText('Izmēģināt izglītojamā skatā'), 'page', 'student') : ''}${btn(uiText('Aizvērt QR'), 'closeUnlock', '', 'ghost')}</div></div>` : ''}</section>` : '') +
        uiText`<p class="note">Ziņojums apraksta pārlūka konstatētu darbību, nevis pierādītu krāpšanos. Pirms lēmuma izvērtē situāciju.</p>`;
}
function permissionsPage() {
    const record = selectedPermission;
    const timestamp = n => new Date(n).toLocaleString(uiLanguage === 'en' ? 'en-GB' : 'lv-LV');
    const status = item => item.until <= Date.now() ? uiText('Termiņš beidzies') : item.issuedAt ? uiText('Atļauja izsniegta') : uiText('Gaida lēmumu');
    const rows = [...permissions].reverse().map(item => uiText`<div class="taskrow ${item === record ? 'on' : ''}">
        <div><h3>${E(item.name || uiText('Vārds nav ievadīts'))}</h3><div class="meta">${E([item.group, item.school].filter(Boolean).join(' · '))}</div>
            <div class="meta">${E(item.received)} · ${status(item)}</div></div>
        <div class="row">${btn(uiText('Atvērt'), 'selectPermission', item.incidentId, 'sm')}
            ${confirmBtn(uiText('Dzēst'), 'delPermission', item.incidentId, uiText('Jā, dzēst atļaujas ierakstu'))}</div></div>`).join('');
    const details = !record ? '' : uiText`<section class="card">
        <h2>${E(record.name || uiText('Vārds nav ievadīts'))}</h2>
        <p class="muted mt-s">Pieprasījums atgriezties iesniegtajā darbā</p>
        <div class="about mt-s"><dl>
            <dt>Saņemts</dt><dd>${E(record.received)}</dd>
            <dt>Derīgs līdz</dt><dd>${E(timestamp(record.until))}</dd>
            <dt>Statuss</dt><dd>${status(record)}</dd>
            ${record.issuedAt ? uiText`<dt>Izsniegts</dt><dd>${E(timestamp(record.issuedAt))}</dd>` : ''}
        </dl></div>
        ${record.until > Date.now() ? uiText`<div class="row mt">${btn(uiText('Atļaut labot iesniegumu'), 'issueReturnPermission', '', 'primary')}</div>
            <p class="hint">Atļauja ir derīga līdz iesnieguma QR termiņa beigām. Pēc atbloķēšanas labošanai ir 3 minūtes.</p>
            ${permissionToken ? uiText`<div class="unlock-card"><h3>Parādi atļaujas QR izglītojamajam</h3><div class="unlock-qr">${qrCanvas()}</div>
                <div class="unlock-actions">${btn(uiText('Aizvērt QR'), 'closePermissionQr', '', 'ghost')}</div></div>` : ''}` : ''}
        </section>`;
    return header(uiText('Atļaujas'), uiText('Iesniegtu darbu labošanas pieprasījumi'), btn(icon('scan') + uiText('Skenēt pieprasījuma QR'), 'page', 'transfer', 'primary')) +
        `<section class="card">${rows ? `<div class="stack">${rows}</div>` : uiText('<p class="muted">Nav saņemtu atļauju pieprasījumu.</p>')}</section>` + details;
}
function unlockErrorPage() { return uiText`<section class="student card center"><h1>Saiti neizdevās atvērt</h1><p class="lead" style="margin:10px auto 0">Ja atver atbloķēšanas QR, dari to tajā pašā pārlūkā, kurā sāki darbu. Ja atver uzdevumu, lūdz nodarbību vadītājam parādīt QR vēlreiz. Rezultāta QR atver tajā pašā telefonā un pārlūkā, kurā pildīji kartīti.</p></section>`; }
function transferPage() {
    if (standalone)
        return header(uiText('Iesnieguma pārsūtīšana'), uiText('Šifrēts izglītojamā iesniegums')) + uiText`<section class="card"><p>Šo saturu var atvērt ierīcē, kurā ielādētas uzdevuma atslēgas. Pārsūti saiti uz šo ierīci un ielīmē sadaļā „Saņemt darbus”.</p><textarea id="relay" class="mt" rows="4" readonly>${E(transfer)}</textarea><div class="row mt">${btn(uiText('Kopēt saiti'), 'copyRelay', '', 'primary')}${btn(uiText('Pārsūtīt WhatsApp'), 'whatsapp')}</div></section>`;
    if (relay.on && relay.kind === 'pend' && pendingList().length) return relayView();
    return header(uiText('Saņemt darbus'), uiText('Skenē iesniegumu, incidentu un atļauju pieprasījumu QR'), uiText`<span class="chip ok">Saņemti: <b id="subCount">${subs.length}</b></span>`) + otherCard() + pendingCard() +
        uiText`<section class="card scan-cta"><div class="scan-cta-top"><span class="scan-cta-ico">${icon('scan')}</span><div><h2>Skenēt izglītojamo QR</h2><p class="muted">Skenē iesniegumu, incidentu vai labošanas atļaujas pieprasījumu. Skenēšanas žurnālā vari atvērt saņemto ierakstu.</p></div></div><div class="scan-cta-actions mt">${btn(icon('scan') + uiText('Sākt skenēšanu'), 'scan', '', 'primary lg')}${fileDrop('qrImage', 'image/*', uiText('Nolasīt no attēla'), 'image', 'lg')}</div>${permissions.length ? `<div class="row mt">${btn(uiText('Atvērt atļaujas'), 'page', 'permissions', '', 'sm')}</div>` : ''}${scanLog.length ? uiText`<div class="section-title mt"><h3>Skenēšanas žurnāls</h3>${btn(uiText('Notīrīt žurnālu'), 'clearScanLog', '', 'sm ghost')}</div><div id="scanLog">${scanLogHtml()}</div>` : ''}<p class="hint">Darbi tiek atšifrēti, novērtēti un saglabāti automātiski. Darbi no citiem šīs ierīces uzdevumiem tiek atpazīti paši.</p></section>` +
        uiText`<section class="card"><h2>No telefona</h2><p class="muted">Telefonā atver „Saņemt darbus” → „Gaida apstrādi” → „Pārsūtīt ar QR” un ieslēdz šeit kameru. Vari arī ielādēt no telefona nosūtīto failu.</p><div class="row mt">${fileDrop('packFile', '.json,.txt,application/json,text/plain', uiText('Ielādēt failu'), 'packFile')}</div></section>` +
        uiText`<section class="card"><h2>Ielīmēt saiti vai kodu</h2><p class="muted">Viens vai vairāki iesniegumi — piemēram, no telefona nokopēti.</p><textarea id="importText" rows="3" class="mt" placeholder="https://…#submit=… vai submit=…">${E(importText)}</textarea><div class="row mt">${btn(uiText('Importēt'), 'import', '', 'primary')}</div></section>` +
        uiText`<p class="note">Datoram bez kameras: noskenē QR ar telefona kameru, nosūti saiti uz datoru un ielīmē augstāk. Telefons saturu izlasīt nevar, tikai pārsūta.</p>`;
}
async function copyText(s) {
    try { await navigator.clipboard.writeText(s); }
    catch { let t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    notice = uiText('Nokopēts.'); render();
}

// ---------- Darbu pārsūtīšana no telefona uz datoru ----------
// Telefons noskenē darbus uzdevumam, kas izveidots datorā. Tos nevar atšifrēt telefonā, tāpēc tie glabājas šifrēti
// un tiek parādīti datoram kā QR virkne (dators skenē ar kameru) vai nosūtīti failā / starpliktuvē.
let relay = { on: false, kind: 'pend', i: 0, paused: false, timer: null, ms: 1500 };
const relayItems = () => relay.kind === 'hand' ? (handOut?.frames || []) : pendingList().map(x => link('submit', x.t));
function pendingCard() {
    const n = pendingList().length; if (!n) return '';
    return uiText`<details class="card pend"><summary>Gaida apstrādi: <span id="pendCount">${n}</span></summary><p class="muted mt-s">Kodi ir saglabāti šifrēti. Ielādē sākotnējā uzdevuma rezerves kopiju vai pārsūti kodus uz ierīci, kurā ir šī uzdevuma atslēgas.</p>` +
        `<div class="row mt">${fileDrop('backupFile', '.json,application/json', uiText('Ielādēt kopiju'), 'restore', 'primary lg')}${btn(uiText('Apstrādāt šeit'), 'pendRetry', '', 'lg')}${btn(icon('qr') + uiText('Pārsūtīt ar QR'), 'relayStart', '', 'lg')}${btn(uiText('Sūtīt failu'), 'pendShare', '', 'lg')}${btn(uiText('Kopēt visus'), 'pendCopy', '', 'lg')}</div>` +
        uiText`<p class="hint">Datorā atver „Saņemt darbus” → „Sākt skenēšanu” un pavērs telefonu pret kameru; kodi mainās paši. Failu vari nosūtīt ar AirDrop, e-pastu vai mākoni un datorā spiest „Ielādēt failu”.</p>` +
        `<div class="row mt">${confirmBtn(uiText('Notīrīt pārsūtītos'), 'pendClear', '', uiText('Jā, dators tos jau saņēma'))}</div></details>`;
}
function relayLink() { const l = relayItems(); return l.length ? l[relay.i % l.length] : ''; }
function relayView() {
    const n = relayItems().length, hand = relay.kind === 'hand';
    const head = hand ? uiText`<h1 class="present-title">${handOut.kind === 'results' ? uiText`Nodot ${handOut.count} darbus kolēģim` : uiText('Pārnest uz citu ierīci')}</h1><p class="lead" style="margin:6px auto 0">Otrā ierīcē: RouteCheck → „Pārsūtīšana” → „Saņemt” → „Skenēt QR”. Pēc tam ieraksti kodu.</p><div class="hand-pin" aria-label="Vienreizējais kods"><span class="muted">Kods otrai ierīcei</span><b>${handOut.pin.slice(0, 3)} ${handOut.pin.slice(3)}</b><span class="muted">Derīgs 30 min. Nerādi šo ekrānu izglītojamajiem.</span></div>` : uiText`<h1 class="present-title">Darbi datoram</h1><p class="lead" style="margin:6px auto 0">Datorā: „Saņemt darbus” → „Sākt skenēšanu”. Turi telefonu 20–40 cm no kameras.</p>`;
    return `<div class="center relay">${head}${qrCanvas()}<div class="relay-bar"><span class="chip"><b id="relayPos">${relay.i % n + 1}</b> / ${n}</span><div class="relay-prog"><span id="relayProg" style="width:${((relay.i % n + 1) / n * 100).toFixed(1)}%"></span></div></div>` +
        `<div class="row" style="justify-content:center">${btn(uiText('Iepriekšējais'), 'relayStep', '-1', '')}${btn(relay.paused ? uiText('Turpināt') : 'Pauze', 'relayPause', '', 'primary')}${btn(uiText('Nākamais'), 'relayStep', '1', '')}</div><div class="row mt" style="justify-content:center">${btn(uiText('Lēnāk'), 'relaySpeed', '1', 'sm ghost')}${btn(uiText('Ātrāk'), 'relaySpeed', '-1', 'sm ghost')}${btn('Beigt', 'relayStop', '', 'sm')}</div><p class="hint">${hand ? uiText`${n} QR daļas tiek rādītas pēc kārtas atkal un atkal; telefons savāc visas. Ja telefonam nav kameras piekļuves, lejupielādē pārneses failu un izmanto kodu, kas parādīts pēc lejupielādes.` : uiText('Katrs kods tiek rādīts pēc kārtas atkal un atkal; dators atkārtotus kodus izlaiž.')}</p></div>`;
}
function relayDraw() {
    const l = relayItems(), c = $('qrcanvas'); if (!l.length || !c) return;
    try { drawQR(relayLink(), c); } catch { }
    const p = $('relayPos'); if (p) p.textContent = relay.i % l.length + 1;
    const g = $('relayProg'); if (g) g.style.width = ((relay.i % l.length + 1) / l.length * 100).toFixed(1) + '%';
}
function relayTick() {
    clearInterval(relay.timer); relay.timer = null;
    if (!relay.on || relay.paused) return;
    relay.timer = setInterval(() => { if (page !== (relay.kind === 'hand' ? 'move' : 'transfer') || !relay.on) { clearInterval(relay.timer); relay.timer = null; return; } relay.i = (relay.i + 1) % Math.max(1, relayItems().length); relayDraw(); }, relay.ms);
}
async function pendShare() {
    const text = pendingFile(), nameF = `RouteCheck darbi ${today()}.json`;
    try {
        const file = new File([text], nameF, { type: 'application/json' });
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'RouteCheck darbi' }); logDiagnostic('submission', 'pending_exported'); notice = uiText('Fails nosūtīts. Datorā: „Saņemt darbus” → „Ielādēt failu”.'); render(); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    downloadFile(nameF, text, 'application/json'); logDiagnostic('submission', 'pending_exported'); notice = uiText('Fails lejupielādēts. Nosūti to uz datoru un tur spied „Ielādēt failu”.'); render();
}

// Pilnekrāna QR projektoram: kreisajā pusē nosaukums, laiks un trīs soļi, labajā — liels QR.
function presentView(st) {
    const steps = [[uiText('Atver kameru'), uiText('telefonā')], [uiText('Noskenē QR'), 'un atver saiti'], [uiText('Izej pamācību'), st && st.k === 'before' ? uiText('darbs sāksies visiem kopā') : uiText('un sāc darbu')]];
    return uiText`<div class="pv"><div class="pv-tools">${presentWin ? uiText`<button class="pv-close" data-a="presentFull" type="button">${icon('present')}Pilnekrāns</button>` : ''}<button class="pv-close" data-a="present" type="button">${icon('x')}Aizvērt</button></div>` +
        uiText`<div class="pv-info"><p class="pv-kicker">Maršruta kartīte${refs.length ? uiText` · ${refs.length} posmi` : ''}</p><h1>${E(title)}</h1>${[group, school].some(Boolean) ? `<p class="pv-group">${[group, school].filter(Boolean).map(E).join(' · ')}</p>` : ''}` +
        `${st ? `<div class="pv-session ${st.k}">${sessionPanel()}</div>` : ''}` +
        `<ol class="pv-steps">${steps.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>` +
        `${presentationBrand()}</div>` +
        `<div class="pv-qr">${st && st.k === 'ended' ? uiText('<p class="pv-ended">Šis kods vairs neļauj sākt darbu</p>') : ''}${qrCanvas()}</div></div>`;
}

// Kas pildīs: grupa tiek norādīta, dodot kodu (vienu kartīti var dot vairākām grupām). Izglītojamajiem tā būs jau ierakstīta.
function taskGroupField(inEditor = false) {
    const lock = settingsLocked();
    const hint = lock ? (inEditor ? uiText("Citai grupai izveido jaunu nodarbību.") : uiText("Citai grupai izmanto „Nākamā grupa” zemāk.")) : uiText("Grupu un skolu vari norādīt uzdevuma QR vai atstāt šos laukus tukšus.");
    return uiText`<div class="${inEditor ? 'mt' : 'qr-group no-present'}"><label for="qrGroup">Kurss vai grupa</label><input id="qrGroup" value="${E(group)}" maxlength="60" placeholder="piem., 9.b" autocomplete="off" ${lock ? 'readonly' : ''}><div class="mt-s"><label for="qrSchool">Skolas nosaukums (pēc izvēles)</label><input id="qrSchool" value="${E(school)}" maxlength="100" ${lock ? 'readonly' : ''}></div><p class="hint">${hint}</p></div>`;
}
