// Skolēna skats. Telefonam: viens posms ekrānā, distances josla augšā, pogas apakšā.
const legDone = (a, t = task()) => fields.filter(([k]) => t.graded[k] && !t.given[k]).every(([k]) => String(a?.[k] ?? '').trim());
function course(n) {
    return `<div class="course-wrap"><button class="course-arrow left" data-a="courseScroll" data-v="-1" aria-label="Ritināt pa kreisi" tabindex="-1">‹</button><div class="course" role="list" aria-label="Maršruta posmi"><button class="kp start ${step === 0 ? 'active' : ''}" data-a="step" data-v="0" aria-label="Starts"><span>S</span></button>${answers.map((a, i) => { const last = i === n - 1; const miss = i !== step && visited.has(i) && legErrors(a, task()).length; return `<button class="kp ${last ? 'finish' : ''} ${i === step ? 'active' : miss ? 'miss' : legDone(a) ? 'done' : ''}" data-a="step" data-v="${i}" aria-label="${E(seg(i, n))}${legDone(a) ? ', aizpildīts' : ''}">${last ? 'F' : i + 1}</button>`; }).join('')}</div><button class="course-arrow right" data-a="courseScroll" data-v="1" aria-label="Ritināt pa labi" tabindex="-1">›</button></div>`;
}
// Atlikušais laiks: kopīgais grupas beigu laiks (pasaules pulkstenis) vai, ja tāda nav, personīgais limits. Bloķējuma laiks tiek pieskaitīts.
function timeLeft() {
    const t = task(), live = lockedUntil > Date.now() && lockStart ? Date.now() - lockStart : 0, w = windowOf(t);
    if (w) return w.end + timeExtra + live - now();
    if (!t.limit || !startedAt) return null;
    return startedAt + t.limit * 60000 + timeExtra + live - Date.now();
}
const timeUp = () => { const l = timeLeft(); return l !== null && l <= 0; };
function timerChip() { const l = timeLeft(); if (l === null) return ''; return `<span class="timer ${l <= 0 ? 'over' : l < 300000 ? 'warn' : ''}" id="timer" role="timer" aria-live="off">${l <= 0 ? 'Laiks beidzies' : fmtTime(l / 1000)}</span>`; }
// Katru sekundi: atjauno taimeri; kad laiks beidzas — aizver labošanu un pāriet uz pārskatu.
function tickTimer() {
    tickSession();
    if (page !== 'student') return;
    const w = windowOf(task());
    if (w && tutorialDone && subview !== 'sent' && subview !== 'tutorial') {
        const wc = $('waitClock');
        if (now() < w.start) { if (wc && wc.textContent !== undefined) wc.textContent = fmtTime((w.start - now()) / 1000); return; }
        if (wc) { startedAt = Math.max(startedAt, w.start); events.push({ time: dt(), type: 'Darbs sākts' }); render(); return; }
    }
    if (!tutorialDone || subview === 'sent' || subview === 'tutorial') return;
    const el = $('timer'), l = timeLeft(); if (l === null) return;
    if (el && el.textContent !== undefined) { el.textContent = l <= 0 ? 'Laiks beidzies' : fmtTime(l / 1000); el.className = 'timer ' + (l <= 0 ? 'over' : l < 300000 ? 'warn' : ''); }
    if (l <= 0 && !timeUpLogged && lockedUntil <= Date.now()) {
        timeUpLogged = true; events.push({ time: dt(), type: 'Laiks beidzās' }); subview = 'preview';
        noticeTone = 'warn'; notice = 'Laiks beidzies. Atbildes vairs nevar mainīt — pārbaudi vārdu un iesniedz darbu.'; saveDraft(); render();
    }
}
function student() {
    let t = task(), n = t.n, a = answers[step] || {}, count = answers.filter(x => legDone(x, t)).length;
    if (lockedUntil > Date.now())
        return `<div class="student card center"><div class="done-mark locked-mark">!</div><h1>Darbs apturēts</h1><p class="lead" style="margin:8px auto 0">Darbība ir reģistrēta. Vērsies pie instruktora un parādi šo QR kodu.</p>${incidentLink ? qrCanvas() : !task().ek && !standalone ? `<div class="notice warn mt">Testa skats: uzdevums nav publicēts, tāpēc incidenta QR netiek veidots.</div><div class="unlock-actions">${btn('Atbloķēt testu', 'testUnlock', '', 'primary')}</div>` : `<p class="muted mt">Gatavo incidenta QR…</p><div class="unlock-actions">${btn('Izveidot QR vēlreiz', 'retryIncident')}</div>`}<div class="unlock-separator"></div><h2>Instruktora atļauja turpināt</h2><p class="muted mt-s">Kad instruktors parāda atbloķēšanas QR, noskenē to. Tavas atbildes ir saglabātas.</p><div class="unlock-actions">${btn(icon('scan') + 'Skenēt instruktora QR', 'scanUnlock', '', 'primary lg')}${!standalone && incidentLink ? btn('Simulēt incidenta saņemšanu', 'receiveIncident') : ''}${!standalone && unlockToken ? btn('Simulēt atbloķēšanu', 'demoUnlock') : ''}</div><div class="scan-view mt" id="unlockVideo" hidden></div><p class="unlock-caption mt">Ja skenēšana nedarbojas, noskenē QR ar telefona kameru un atver saiti tajā pašā pārlūkā.</p></div>`;
    const w = windowOf(t), ph = phaseOf(t);
    if (ph === 'ended' && !tutorialDone && !answers.some(x => fields.some(([k]) => !t.given[k] && String(x[k] || '').trim())))
        return `<div class="student card center"><div class="done-mark locked-mark">⏱</div><h1>Darba laiks ir beidzies</h1><p class="lead" style="margin:8px auto 0">Šī uzdevuma laiks beidzās ${clockHM(w.end)}. Lūdz instruktoram jaunu QR kodu.</p></div>`;
    if (subview === 'tutorial' || !tutorialDone) return tutorial();
    if (ph === 'before' && subview !== 'sent')
        return `<div class="student"><section class="card center"><h2>${E(t.title)}</h2><p class="muted mt-s">Darbs sāksies visiem vienlaikus</p><div class="timer" style="display:inline-block;font-size:44px;padding:10px 26px;margin:18px 0 6px" id="waitClock">${fmtTime((w.start - now()) / 1000)}</div><p class="muted">Sākums ${clockTime(w.start)}, beigas ${clockTime(w.end)}${clockSource === 'server' ? '' : ' (pēc ierīces pulksteņa)'}</p></section><section class="card"><h3>Kamēr gaidi, aizpildi savus datus</h3><p class="muted small">Bez vārda, grupas un instruktora darbs neatvērsies.</p><div class="mt-s">${whoBlock(t)}</div>${whoError() ? '' : '<p class="chip ok mt-s">Dati aizpildīti — gaidi sākumu</p>'}</section><div class="center">${btn('Atkārtot pamācību', 'tutorialHelp', '', 'ghost')}</div></div>`;
    // Bez vārda, grupas un instruktora kartīte neatveras (arī pēc kopīgā taimera sākuma).
    if (subview === 'form' && !timeUp() && whoError())
        return `<div class="student"><section class="card"><h2>Vispirms tavi dati</h2><p class="muted mt-s">Ieraksti vārdu, uzvārdu, grupu un izvēlies instruktoru. Bez tiem darbu sākt nevar.${timeLeft() !== null ? ' Laiks jau iet.' : ''}</p>${timeLeft() !== null ? `<div class="mt-s">${timerChip()}</div>` : ''}<div class="mt">${whoBlock(t)}</div></section><div class="actionbar"><span></span>${btn('Sākt darbu', 'whoGo', '', 'primary lg')}</div></div>`;
    if (subview === 'preview') {
        const up = timeUp();
        return `<div class="student">${t.limit ? `<div class="row between">${timerChip()}</div>` : ''}<section class="card"><div class="leg-head" style="margin-top:0"><h2>Pārskati kartīti</h2><span class="chip">${count} no ${n} posmiem</span></div><p class="muted">Šeit ir tikai tavas atbildes. ${up ? 'Laiks ir beidzies, tāpēc labot vairs nevar.' : 'Ja pamani kļūdu, atgriezies un izlabo.'}</p><div class="mt prev-who"><h3>Tavi dati</h3><p class="muted small">Pārbaudi pirms iesniegšanas — tos var labot arī pēc laika beigām.</p>${whoBlock(t)}</div><div class="mt">${sheet()}</div></section><div class="actionbar">${up ? '<span></span>' : btn('Labot', 'backForm', '', 'lg')}${btn('Iesniegt darbu', 'submit', '', 'primary lg')}</div></div>`;
    }
    if (subview === 'testResult') {
        const r = assess({ answers }), bad = r.rows.flatMap((row, i) => fields.filter(([k]) => row[k].s === 'bad').map(([k, l]) => `<li><b>${seg(i, n)}</b>, ${l.replace(' (8 cipari)', '')}: ievadīts ${E(row[k].v || '–')}, pareizi ${E(row[k].p || '–')}</li>`));
        return `<div class="student"><section class="card center"><p class="muted">Testa rezultāts (skolēns to neredz)</p><div class="session-clock mt-s">${r.pct}%</div><div class="mark mt-s" style="justify-content:center">${cfg.gradeMode !== 'procenti' ? markHtml(r.pct) : ''}</div><p class="muted mt-s">${pts(r.points)} no ${pts(r.total)} punktiem, ${r.ok} precīzi, ${r.near} pielaidē, ${r.bad} kļūdas</p></section>${bad.length ? `<section class="card"><h3>Kļūdas</h3><ul class="mt-s">${bad.join('')}</ul></section>` : ''}<div class="unlock-actions">${btn('Labot atbildes', 'backForm', '', 'primary')}${btn('Sākt no jauna', 'reset', '', 'ghost')}</div><p class="note">Uzdevums nav publicēts, tāpēc QR netiek veidots. Publicē to, lai skolēni varētu iesniegt darbus.</p></div>`;
    }
    if (subview === 'sent')
        return `<div class="student center"><section class="card"><div class="done-mark">✓</div><h1>Darbs gatavs iesniegšanai</h1><p class="lead" style="margin:8px auto 0">Parādi šo QR instruktoram. Darbs ir iesniegts tikai tad, kad instruktors to noskenējis.</p>${qrCanvas()}<p class="muted small">Ja QR neizdodas nolasīt, palielini ekrāna spilgtumu vai nokopē kodu un nosūti instruktoram.</p><p class="muted small">Savu rezultātu varēsi apskatīt, kad instruktors parādīs tavu rezultāta QR — noskenē to ar šo pašu telefonu un atver šajā pārlūkā.</p><div class="unlock-actions">${!standalone ? btn('Simulēt saņemšanu', 'receiveDemo', '', 'primary') : ''}${btn('Kopēt iesnieguma kodu', 'copySubmission')}${timeUp() ? '' : btn('Atpakaļ uz pārskatu', 'backPreview', '', 'ghost')}${!standalone ? btn('Jauns testa darbs', 'reset', '', 'ghost') : confirmBtn('Sākt jaunu darbu šajā ierīcē', 'newAttempt', 'x', 'Jā, sākt no jauna', '')}</div><p class="muted small mt">Ja aizver lapu, atver uzdevuma saiti vēlreiz — QR būs tepat.</p></section></div>`;
    const ro = timeUp() ? 'readonly' : '';
    const fieldHtml = k => {
        const l = fields.find(f => f[0] === k)[1], err = touched.has(step + ':' + k) || visited.has(step) ? fieldError(k, a[k], t) : '';
        const need = t.given[k] ? ' <span class="chip">dots</span>' : t.graded[k] ? '' : ' <span class="muted small">(nav obligāts)</span>';
        const max = TEXT_MAX[k] ? `maxlength="${TEXT_MAX[k]}"` : k === 'angle' ? 'maxlength="6"' : k === 'distance' ? 'maxlength="8"' : '';
        const lab = k === 'distance' && t.sc ? `Attālums dabā (m)<span class="lab-sub">kartes mērogs 1:${(t.sc * 1000).toLocaleString('lv-LV').replace(/\u00a0/g, ' ')}</span>` : l.replace(' (8 cipari)', '');
        const calcLink = '';
        return `<div><div class="lab-row"><label for="f-${k}">${lab}${need}</label>${calcLink}</div>${input(k, a[k], `id="f-${k}" data-answer="${k}" ${max} aria-invalid="${err ? 'true' : 'false'}" aria-describedby="err-${k}" ${t.given[k] ? 'readonly' : ro} autocomplete="off"`, k === 'from' || k === 'to' ? 'piem. 02318901' : k === 'angle' ? 'grādi, piem. 126' : k === 'distance' ? 'metri, piem. 350' : '')}<p class="field-err" id="err-${k}" role="alert">${E(err)}</p></div>`;
    };
    return `<div class="student"><div class="stu-top"><div class="stu-head"><span class="t"><b>${E(t.title)}</b></span>${t.leaves && leaveCount ? `<span class="chip warn" title="Iziešanas no darba lapas">⚠ ${leaveCount}/${t.leaves}</span>` : ''}<span class="chip" title="Aizpildītie posmi">${count}/${n}</span>${timerChip()}</div>${course(n)}</div>` +
        `<section class="card">${whoBlock(t)}</section>` +
        `<section class="card leg-card"><div class="leg-head"><h2>${seg(step, n)}</h2><span class="of">${step + 1}. posms no ${n}</span></div>` +
        `<div class="fields"><div class="pair">${fieldHtml('from')}${fieldHtml('to')}</div><div class="pair">${fieldHtml('angle')}${fieldHtml('distance')}</div>${fieldHtml('legend')}${fieldHtml('notes')}${fieldHtml('mark')}</div></section>` +
        `<div class="actionbar"><button class="lg" data-a="prev" ${step === 0 ? 'disabled' : ''}>Iepriekšējais</button>${step < n - 1 ? btn('Nākamais posms', 'next', '', 'primary lg') : btn('Pārskatīt kartīti', 'preview', '', 'primary lg')}</div>` +
        `<div class="stu-foot">${step < n - 1 ? btn('Pārskatīt visu kartīti', 'preview', '', 'ghost') : ''}${btn('Pamācība', 'tutorialHelp', '', 'ghost')}</div>` +
        (standalone ? `<p class="saved-note">${icon('data')}<span>Atbildes saglabājas šajā telefonā pēc katra cipara. Ja lapa aizveras, atver to pašu QR vai saiti vēlreiz <b>tajā pašā pārlūkā</b> — darbs turpināsies.</span></p>` : '') +
        (!standalone ? `<section class="card quiet mt-l"><h3>Instruktora testa rīki</h3><p class="muted small">Skolēni šo daļu neredz.</p><div class="row mt-s">${btn('Aizpildīt testa atbildes', 'demo', '', 'sm')}${btn('Simulēt pārkāpumu', 'testViolation', '', 'sm danger')}${btn('Sākt no jauna', 'reset', '', 'sm ghost')}</div></section>` : '') + `</div>`;
}

// Distances josla: aktīvo posmu ritina redzamajā daļā; malu izbalēšana un bultiņas rāda, ka var ritināt.
function courseEdges() {
    const c = document.querySelector?.('.course'), w = c?.parentElement; if (!c || !w?.classList) return;
    w.classList.toggle('can-left', c.scrollLeft > 4);
    w.classList.toggle('can-right', c.scrollLeft + c.clientWidth < c.scrollWidth - 4);
}
function fitCourse() {
    const c = document.querySelector?.('.course'); if (!c) return;
    const a = c.querySelector('.kp.active'), r = c.getBoundingClientRect(), ar = a?.getBoundingClientRect();
    if (ar) c.scrollTo({ left: Math.max(0, c.scrollLeft + ar.left - r.left - r.width / 2 + ar.width / 2), behavior: 'instant' });
    courseEdges(); setTimeout(courseEdges, 60);
}
document.addEventListener('scroll', e => { if (e.target?.classList?.contains('course')) courseEdges(); }, true);
window.addEventListener('resize', () => courseEdges());

// Vārds, grupa, instruktors — vienādi visos skatos (gaidīšana, darbs, pārskats pirms iesniegšanas).
function whoBlock(t = task()) { return `<div class="who"><div><label for="name">Vārds, uzvārds</label><input id="name" value="${E(name)}" maxlength="80" autocomplete="off" autocapitalize="words" enterkeyhint="next" aria-invalid="${touched.has('name') && nameError() ? 'true' : 'false'}"><p class="field-err" id="err-name">${touched.has('name') ? E(nameError()) : ''}</p></div><div><label for="studentGroup">Kurss vai grupa</label><input id="studentGroup" value="${E(studentGroup)}" maxlength="30" autocomplete="off" enterkeyhint="next" aria-invalid="${touched.has('studentGroup') && groupError() ? 'true' : 'false'}"><p class="field-err" id="err-studentGroup">${touched.has('studentGroup') ? E(groupError()) : ''}</p></div>${insField(t)}</div>`; }
// Instruktora lauks: izvēlne, ja instruktors ievadījis sarakstu (ar iespēju ierakstīt citu), citādi teksta lauks.
function insField(t = task()) {
    const list = t.ins || [], bad = touched.has('studentIns') && insError(), err = `<p class="field-err" id="err-studentIns">${bad ? E(insError()) : ''}</p>`;
    const text = (lbl = true) => `${lbl ? '<label for="studentIns">Instruktors</label>' : ''}<input id="studentIns" value="${E(studentIns)}" maxlength="60" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="${list.length ? 'Ieraksti instruktora vārdu' : ''}" aria-invalid="${bad ? 'true' : 'false'}">`;
    if (!list.length) return `<div class="who-ins">${text()}${err}</div>`;
    const sel = insOther ? '__other' : list.includes(studentIns) ? studentIns : '';
    return `<div class="who-ins"><label for="studentInsSel">Instruktors</label><select id="studentInsSel" aria-invalid="${bad && !insOther ? 'true' : 'false'}"><option value="" ${sel ? '' : 'selected'} disabled>Izvēlies instruktoru</option>${list.map(n => `<option ${sel === n ? 'selected' : ''}>${E(n)}</option>`).join('')}<option value="__other" ${sel === '__other' ? 'selected' : ''}>Cits — ierakstīt</option></select>${insOther ? `<div class="mt-s">${text(false)}</div>` : ''}${err}</div>`;
}

// Brīdinājums, ja šajā pārlūkā darbs var pazust (nav saglabāšanas vai iebūvēts lietotnes pārlūks).
function storageWarning() {
    if (!standalone) return '';
    if (!storageOk()) return `<div class="notice bad">Šis pārlūks neļauj saglabāt darbu (privātais režīms?). Neaizver lapu, vai atver saiti parastā Safari vai Chrome logā.</div>`;
    if (inAppBrowser()) return `<div class="notice warn">Saite atvērta lietotnes iebūvētajā pārlūkā — tur darbs var pazust. Atver to Safari vai Chrome: ${btn('Kopēt saiti', 'copyHere', '', 'sm')}</div>`;
    return '';
}
