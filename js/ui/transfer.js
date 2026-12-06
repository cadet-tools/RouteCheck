// Grupas laika statuss (instruktoram): pirms sākuma / notiek / beidzies.
function sessionState(t = publicTask) {
    const w = windowOf(t); if (!w) return null; const n = now();
    return n < w.start ? { k: 'before', label: 'Līdz sākumam', left: w.start - n } : n < w.end ? { k: 'running', label: 'Atlicis', left: w.end - n } : { k: 'ended', label: 'Laiks beidzies', left: 0 };
}
function tickSession() {
    if (standalone || page !== 'qr') return;
    const st = sessionState(), el = $('sessClock'); if (!st || !el || el.textContent === undefined) return;
    if (el.dataset.k !== st.k) { render(); return; }
    el.textContent = st.left ? fmtTime(st.left / 1000) : '0:00';
}
function sessionPanel() {
    const w = windowOf(publicTask), st = sessionState();
    return `<div class="session ${st.k}"><div><div class="muted">${st.label}</div><div class="session-clock" id="sessClock" data-k="${st.k}">${st.left ? fmtTime(st.left / 1000) : '0:00'}</div></div><div class="session-times"><div><span class="muted">Sākums</span><b>${clockHM(w.start)}</b></div><div><span class="muted">Beigas</span><b>${clockHM(w.end)}</b></div></div></div>`;
}
function nextGroupForm() { return `<section class="card no-present"><h2>Nākamā grupa</h2><p class="muted">Jauns kods ar jaunu laiku${+cfg.limit ? ` (${cfg.prep || 0} min sagatavošanās + ${cfg.limit} min darbs)` : ''}. Šīs grupas rezultāti paliek atsevišķi.</p><div class="row mt"><input id="nextGroupName" placeholder="Grupas nosaukums, piem., 9.c" maxlength="60" style="max-width:280px">${btn(icon('plus') + 'Izveidot kodu nākamajai grupai', 'nextGroup', '', 'primary')}</div></section>`; }
function qrPage() {
    if (!publicTask) return header('Uzdevuma QR') + `<section class="card center"><h2>Uzdevums vēl nav publicēts</h2><p class="muted mt-s">Publicējot rīks pārbauda pareizās atbildes un izveido QR, ko skolēni noskenē.</p><div class="row mt" style="justify-content:center">${btn('Publicēt uzdevumu', 'publish', '', 'primary lg')}${btn('Rediģēt kartīti', 'page', 'editor', 'lg')}</div></section>`;
    const timed = +cfg.limit > 0 || publicTask.start;
    if (timed && !publicTask.start) return header('Uzdevuma QR', E(title) + (group ? ', ' + E(group) : '')) +
        `<section class="card center"><h2>Sāc laiku, kad grupa ir gatava</h2><p class="muted mt-s">QR parādīsies uzreiz. Sagatavošanās laikā skolēni noskenē kodu un iziet pamācību; darbs visiem sākas apaļā minūtē un beidzas vienlaikus.</p><div class="grid2 mt" style="max-width:460px;margin-left:auto;margin-right:auto;text-align:left"><div><label for="prep">Sagatavošanās (min)</label><input id="prep" type="number" inputmode="numeric" min="0" max="60" data-cfg="prep" value="${E(cfg.prep ?? 3)}"></div><div><label for="limit2">Darba laiks (min)</label><input id="limit2" type="number" inputmode="numeric" min="1" max="600" data-cfg="limit" value="${E(cfg.limit)}"></div></div><div class="row mt-l" style="justify-content:center">${btn('Sākt laiku un rādīt QR', 'startSession', '', 'primary lg')}</div><p class="hint">Laiks tiek ņemts no servera pulksteņa, nevis no ierīcēm.</p></section>`;
    const st = sessionState();
    if (presentMode) return `<div class="center present"><h1 class="present-title">${E(title)}${group ? ' — ' + E(group) : ''}</h1>${st ? sessionPanel() : `<p class="lead" style="margin:6px auto 0">Noskenē QR ar telefona kameru</p>`}${qrCanvas()}<div class="row" style="justify-content:center">${btn('Aizvērt pilnekrānu', 'present', '', 'lg')}</div></div>`;
    return header('Uzdevuma QR', E(title) + (group ? ', ' + E(group) : ''), btn('Rādīt pilnā ekrānā', 'present', '', 'primary') + btn('Kopēt saiti', 'copyTask') + btn('Drukāt', 'print')) +
        `<section class="card center">${st ? sessionPanel() : ''}<div class="qr-meta mt">${`<span class="chip">${refs.length} posmi</span>`}${cfg.strict ? '<span class="chip ok">Godīga izpilde ieslēgta</span>' : ''}${st && st.k === 'ended' ? '<span class="chip bad">Šis kods vairs neļauj sākt darbu</span>' : ''}</div>${qrCanvas()}<p class="muted">${base ? 'Saiti var arī nosūtīt skolēniem, piemēram, e-klasē.' : 'Lapa atvērta kā lokāls fails, tāpēc QR satur kodu, nevis saiti. Lieto publicēto adresi.'}</p><div class="row mt no-print" style="justify-content:center">${btn('Izmēģināt kā skolēns', 'openStudent', '', 'ghost')}</div></section>` +
        nextGroupForm() +
        `<p class="note">QR satur uzdevuma struktūru${st ? ', laiku' : ''} un tavu publisko atslēgu, bet ne pareizās atbildes.</p>`;
}
function incidentsPage() {
    let o = selectedIncident;
    return header('Pārkāpumi', 'Darbi, kas apturēti godīgas izpildes dēļ', btn(icon('scan') + 'Skenēt incidenta QR', 'page', 'transfer', 'primary')) +
        `<section class="card">${incidents.length ? `<div class="stack">${incidents.map(x => `<div class="taskrow ${o && o.incidentId === x.incidentId ? 'on' : ''}"><div><h3>${E(x.name || 'Vārds nav ievadīts')}</h3><div class="meta">${E(x.type)}, ${E(x.time)}</div></div><div>${btn('Atvērt', 'selectIncident', x.incidentId, 'sm')}</div></div>`).join('')}</div>` : '<p class="muted">Nav saņemtu incidentu. Ja skolēna darbs tiek apturēts, viņa telefonā parādās incidenta QR — noskenē to sadaļā „Saņemt darbus”.</p>'}</section>` +
        (o ? `<section class="card"><h2>${E(o.name || 'Vārds nav ievadīts')}</h2><p class="muted">${E(o.group || 'grupa nav norādīta')}</p><div class="about mt"><dl><dt>Notikums</dt><dd>${E(o.type)}</dd><dt>Laiks (skolēna ierīcē)</dt><dd>${E(o.time)}</dd><dt>Posms</dt><dd>${E(o.pos)}</dd><dt>Darba kods</dt><dd class="mono">${E(String(o.id).slice(0, 6))}</dd></dl></div><div class="row mt">${btn('Atļaut turpināt', 'issueCode', '', 'primary')}</div><p class="hint">Atbloķēšanas QR ir derīgs 15 minūtes un tikai šim darbam. Skolēna atbildes saglabājas.</p>${unlockToken ? `<div class="unlock-card"><h3>Parādi šo QR skolēnam</h3><div class="unlock-qr">${qrCanvas()}</div><p class="unlock-caption">Skolēns to noskenē savā telefonā un turpina darbu.</p><div class="unlock-actions">${!standalone && incident?.incidentId === o.incidentId ? btn('Izmēģināt skolēna skatā', 'page', 'student') : ''}${btn('Aizvērt QR', 'closeUnlock', '', 'ghost')}</div></div>` : ''}</section>` : '') +
        `<p class="note">Ziņojums apraksta pārlūka konstatētu darbību, nevis pierādītu krāpšanos. Pirms lēmuma izvērtē situāciju.</p>`;
}
function unlockErrorPage() { return `<section class="student card center"><h1>Saiti neizdevās atvērt</h1><p class="lead" style="margin:10px auto 0">Ja atver atbloķēšanas QR, dari to tajā pašā pārlūkā, kurā sāki darbu. Ja atver uzdevumu, lūdz instruktoram parādīt QR vēlreiz.</p></section>`; }
function transferPage() {
    if (standalone)
        return header('Iesnieguma pārsūtīšana', 'Šifrēts skolēna iesniegums') + `<section class="card"><p>Šo saturu var atvērt tikai instruktora ierīce, kurā uzdevums izveidots. Pārsūti saiti uz to un ielīmē sadaļā „Saņemt darbus”.</p><textarea id="relay" class="mt" rows="4" readonly>${E(transfer)}</textarea><div class="row mt">${btn('Kopēt saiti', 'copyRelay', '', 'primary')}${btn('Pārsūtīt WhatsApp', 'whatsapp')}</div></section>`;
    return header('Saņemt darbus', 'Skenē skolēnu iesnieguma un incidentu QR pēc kārtas', `<span class="chip ok">Saņemti: <b id="subCount">${subs.length}</b></span>`) +
        `<section class="card"><div class="row">${btn(icon('scan') + (scanStop ? 'Apturēt kameru' : 'Ieslēgt kameru'), 'scan', '', 'primary lg')}${btn('Nolasīt no attēla', 'image', '', 'lg')}</div><input id="qrImage" type="file" accept="image/*" hidden><div id="videoBox" class="scan-view mt" hidden></div><div id="scanLog" class="mt">${scanLogHtml()}</div><p class="hint">Katrs darbs tiek atšifrēts, novērtēts un saglabāts automātiski, un atskan signāls. Darbi no citiem šīs ierīces uzdevumiem tiek atpazīti paši.</p></section>` +
        `<section class="card"><h2>Ielīmēt saiti vai kodu</h2><p class="muted">Ja skolēns atsūtīja iesnieguma saiti vai kodu.</p><textarea id="importText" rows="3" class="mt" placeholder="https://…#submit=… vai submit=…">${E(importText)}</textarea><div class="row mt">${btn('Importēt', 'import', '', 'primary')}</div></section>` +
        `<p class="note">Datoram bez kameras: noskenē QR ar telefona kameru, nosūti saiti uz datoru un ielīmē augstāk. Telefons saturu izlasīt nevar, tikai pārsūta.</p>`;
}
async function copyText(s) {
    try { await navigator.clipboard.writeText(s); }
    catch { let t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    notice = 'Nokopēts.'; render();
}
