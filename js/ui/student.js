// Skolēna skats. Telefonam: viens posms ekrānā, distances josla augšā, pogas apakšā.
const legDone = (a, t = task()) => fields.filter(([k]) => t.graded[k] && !t.given[k]).every(([k]) => String(a?.[k] ?? '').trim());
function course(n) {
    return `<div class="course-wrap"><button class="course-arrow left" data-a="courseScroll" data-v="-1" aria-label="Ritināt pa kreisi" tabindex="-1">‹</button><div class="course" role="list" aria-label="Maršruta posmi"><button class="kp start ${step === 0 ? 'active' : ''}" data-a="step" data-v="0" aria-label="Starts: ${E(ptNames(n)[0])}"><span>${E(ptNames(n)[0])}</span></button>${answers.map((a, i) => { const last = i === n - 1; const miss = i !== step && visited.has(i) && legErrors(a, task()).length; return `<button class="kp ${last ? 'finish' : ''} ${i === step ? 'active' : miss ? 'miss' : legDone(a) ? 'done' : ''}" data-a="step" data-v="${i}" aria-label="${E(seg(i, n))}${legDone(a) ? ', aizpildīts' : ''}">${E(ptShort(ptNames(n)[i + 1]))}</button>`; }).join('')}</div><button class="course-arrow right" data-a="courseScroll" data-v="1" aria-label="Ritināt pa labi" tabindex="-1">›</button></div>`;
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
        return `<div class="student"><section class="card"><h2>Vispirms tavi dati</h2><p class="muted mt-s">Ieraksti vārdu, uzvārdu, grupu un izvēlies instruktoru. Bez tiem darbu sākt nevar.${timeLeft() !== null ? ' Laiks jau iet.' : ''}</p>${timeLeft() !== null ? `<div class="mt-s">${timerChip()}</div>` : ''}<div class="mt">${whoBlock(t)}</div></section><div class="actionbar full">${btn('Sākt darbu', 'whoGo', '', 'primary lg')}</div></div>`;
    if (subview === 'preview') {
        const up = timeUp();
        return `<div class="student">${t.limit ? `<div class="row between">${timerChip()}</div>` : ''}<section class="card"><div class="leg-head" style="margin-top:0"><h2>Pārskati kartīti</h2><span class="chip">${count} no ${n} posmiem</span></div><p class="muted">Šeit ir tikai tavas atbildes. ${up ? 'Laiks ir beidzies, tāpēc labot vairs nevar.' : 'Ja pamani kļūdu, atgriezies un izlabo.'}</p><div class="mt prev-who">${whoCard(t)}</div>${issuesNote()}<div class="rv-switch mt" role="group" aria-label="Skats">${btn('Saraksts', 'paperView', '0', paperView ? '' : 'on')}${btn('Papīra kartīte', 'paperView', '1', paperView ? 'on' : '')}</div><div class="mt">${paperView ? `<p class="muted small">Tā kartīte izskatītos, aizpildot ar roku.</p>${sheet()}` : reviewList(t, up)}</div></section><div class="actionbar">${up ? '<span></span>' : btn('Labot', 'backForm', '', 'lg')}${btn('Iesniegt darbu', 'submit', '', 'primary lg')}</div>${submitAsk ? submitModal() : ''}</div>`;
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
        const need = t.given[k] ? ' <span class="chip">dots</span>' : '';
        const max = TEXT_MAX[k] ? `maxlength="${TEXT_MAX[k]}"` : k === 'angle' ? 'maxlength="6"' : k === 'distance' ? 'maxlength="8"' : '';
        const lab = k === 'distance' && t.sc ? `Attālums dabā (m)<span class="lab-sub">kartes mērogs 1:${(t.sc * 1000).toLocaleString('lv-LV').replace(/\u00a0/g, ' ')}</span>` : l.replace(' (8 cipari)', '');
        const calcLink = '';
        return `<div><div class="lab-row"><label for="f-${k}">${lab}${need}</label>${calcLink}</div>${input(k, a[k], `id="f-${k}" data-answer="${k}" ${max} aria-invalid="${err ? 'true' : 'false'}" aria-describedby="err-${k}" ${t.given[k] ? 'readonly' : ro} autocomplete="off"`, k === 'from' || k === 'to' ? 'piem. 02318901' : k === 'angle' ? 'grādi, piem. 126' : k === 'distance' ? 'metri, piem. 350' : '')}<p class="field-err" id="err-${k}" role="alert">${E(err)}</p></div>`;
    };
    return `<div class="student"><div class="stu-top"><div class="stu-head"><span class="t"><b>${E(t.title)}</b></span>${t.leaves && leaveCount ? `<span class="chip warn" title="Iziešanas no darba lapas">⚠ ${leaveCount}/${t.leaves}</span>` : ''}<span class="chip" title="Aizpildītie posmi">${count}/${n}</span>${timerChip()}</div>${course(n)}</div>` +
        whoCard(t) + modeSwitch() + (fillMode === 'card' ? cardForm(t) :
        `<section class="card leg-card"><div class="leg-head"><h2>${seg(step, n)}</h2><span class="of">${step + 1}. posms no ${n}</span></div>` +
        `<div class="fields"><div class="pair">${fieldHtml('from')}${fieldHtml('to')}</div><div class="pair">${fieldHtml('angle')}${fieldHtml('distance')}</div>${fieldHtml('legend')}${fieldHtml('notes')}${fieldHtml('mark')}</div></section>` +
        `<div class="actionbar"><button class="lg" data-a="prev" ${step === 0 ? 'disabled' : ''}>Iepriekšējais</button>${step < n - 1 ? btn('Nākamais posms', 'next', '', 'primary lg') : btn('Pārskatīt kartīti', 'preview', '', 'primary lg')}</div>`) +
        `<div class="stu-foot">${fillMode === 'card' || step < n - 1 ? btn('Pārskatīt visu kartīti', 'preview', '', 'ghost') : ''}${btn('Pamācība', 'tutorialHelp', '', 'ghost')}</div>` +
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

// Vārda/grupas bloks darba laikā: sakļauts, kad aizpildīts (aizņem mazāk vietas); atveras, ja kaut kas trūkst.
let whoOpen = false, submitAsk = false;
function whoCard(t = task()) {
    const open = whoOpen || !!whoError();
    const sum = [name.trim(), studentGroup.trim(), studentIns.trim()].filter(Boolean).map(E).join(', ') || 'Tavi dati';
    return `<section class="card who-card ${open ? 'open' : ''}"><button type="button" class="who-sum" data-a="whoToggle" aria-expanded="${open}"><span class="who-ic">${icon('user')}</span><span class="who-txt">${sum}</span><span class="who-chev" aria-hidden="true"></span></button>${open ? `<div class="mt">${whoBlock(t)}</div>` : ''}</section>`;
}
// Nepilnīgas kartītes kopsavilkums pārskatā.
function issueCount() { const e = cardErrors(); return { empty: e.filter(x => /Aizpildi/.test(x[3])).length, bad: e.filter(x => !/Aizpildi/.test(x[3])).length, legs: new Set(e.map(x => x[0])).size }; }
function issuesNote() {
    const c = issueCount(); if (!c.empty && !c.bad) return '';
    return `<div class="issues mt"><b>${c.empty ? `${c.empty} ${c.empty === 1 ? 'lauks nav aizpildīts' : 'lauki nav aizpildīti'}` : ''}${c.empty && c.bad ? ', ' : ''}${c.bad ? `${c.bad} ar nepareizu formātu` : ''}</b><span>${timeUp() ? 'Laiks beidzies — vari iesniegt kā ir.' : 'Vari atgriezties un aizpildīt vai iesniegt kā ir.'}</span></div>`;
}
// Apstiprinājums nepilnīgai kartītei: jāpavelk slīdnis līdz galam.
function submitModal() {
    const c = issueCount();
    return `<div class="modal-back" role="dialog" aria-modal="true" aria-labelledby="smT"><div class="modal"><h2 id="smT">Iesniegt nepabeigtu kartīti?</h2><p>${c.empty ? `<b>${c.empty}</b> ${c.empty === 1 ? 'lauks nav aizpildīts' : 'lauki nav aizpildīti'}` : ''}${c.empty && c.bad ? ' un ' : ''}${c.bad ? `<b>${c.bad}</b> ar nepareizu formātu` : ''} (${c.legs} ${c.legs === 1 ? 'posmā' : 'posmos'}). Pēc iesniegšanas labot nevarēs.</p>${slideConfirm('Velc līdz galam, lai iesniegtu', 'submitForce')}${timeUp() ? '' : btn('Atgriezties un aizpildīt', 'submitBack', '', 'lg ghost full')}${btn('Atcelt', 'submitCancel', '', 'lg ghost full')}</div></div>`;
}
function slideConfirm(label, action) {
    return `<div class="slide" data-slide="${action}"><div class="slide-fill"></div><span class="slide-txt">${E(label)}</span><button type="button" class="slide-knob" aria-label="${E(label)} (vai spied bultiņu pa labi)">${icon('arrow')}</button><button type="button" hidden data-a="${action}"></button></div>`;
}
// Slīdņa vilkšana (pele, pirksts, tastatūra).
if (typeof document !== 'undefined' && document.addEventListener) {
    let drag = null;
    const setX = (d, x) => { const max = d.el.clientWidth - d.knob.offsetWidth - 8; d.x = Math.max(0, Math.min(max, x)); d.knob.style.transform = `translateX(${d.x}px)`; d.el.querySelector('.slide-fill').style.width = (d.x + d.knob.offsetWidth / 2 + 4) + 'px'; d.el.classList.toggle('near', d.x > max * .6); return max; };
    const finish = d => { const max = d.el.clientWidth - d.knob.offsetWidth - 8; if (d.x >= max * .94) { setX(d, max); d.el.classList.add('done'); try { navigator.vibrate?.(30); } catch { } setTimeout(() => d.el.querySelector('[hidden][data-a]')?.click(), 120); } else { d.knob.style.transition = 'transform .2s'; setX(d, 0); setTimeout(() => { d.knob.style.transition = ''; }, 220); } };
    document.addEventListener('pointerdown', e => { const k = e.target.closest?.('.slide-knob'); if (!k) return; const el = k.closest('.slide'); drag = { el, knob: k, x0: e.clientX, x: 0 }; try { k.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); });
    document.addEventListener('pointermove', e => { if (drag) setX(drag, e.clientX - drag.x0); });
    document.addEventListener('pointerup', () => { if (drag) { finish(drag); drag = null; } });
    document.addEventListener('pointercancel', () => { if (drag) { drag.x = 0; finish(drag); drag = null; } });
    document.addEventListener('keydown', e => { const k = e.target.closest?.('.slide-knob'); if (!k || !['ArrowRight', 'End'].includes(e.key)) return; const d = { el: k.closest('.slide'), knob: k, x: 0 }; const max = setX(d, 1e6); d.x = max; finish(d); e.preventDefault(); });
}
// Iesniegšana: nepilnīgai kartītei vispirms jautā (slīdnis). Atgriež true, ja iesniegts.
async function askSubmit(force = false) {
    if (whoError()) { whoOpen = true; throw Error(whoError()); }
    if (cardErrors().length && !force) { submitAsk = true; return false; }
    submitAsk = false; await submit(); return true;
}

// Pārskats dizainā (6.7): katrs posms ar laukiem; tukšie un kļūdainie iezīmēti. Pieskaroties posmam — labot.
let paperView = false;
function reviewList(t = task(), up = timeUp()) {
    const n = t.n;
    return `<p class="muted small rv-help">Velc uz sāniem, lai pārskatītu katru posmu (${n}). Vērtības aizmiglotas — pieskaries vienai, lai to redzētu.</p><div class="rv">${answers.map((a, i) => {
        const errs = Object.fromEntries(legErrors(a, t).map(([k, , e]) => [k, e])), bad = Object.keys(errs).length;
        if (fields.every(([k]) => !String(a[k] ?? '').trim() || t.given[k])) return `<section class="rv-leg has-issue empty-leg"><span class="rv-n">${i + 1}/${n}</span><b>${E(seg(i, n))}</b><span class="chip warn">nav aizpildīts</span>${up ? '' : btn('Aizpildīt', 'editLeg', i, 'sm ghost')}</section>`;
        const cells = fields.map(([k, l]) => { const v = String(a[k] ?? '').trim(), e = errs[k], lab = l.replace(' (8 cipari)', '').replace(' (metri)', ''); return `<div class="rv-f ${e ? (v ? 'bad' : 'empty') : ''} ${k === 'from' || k === 'to' ? 'mono' : ''}"><span>${E(lab)}</span>${v ? `<b class="bl" data-peek tabindex="0" role="button" aria-label="${E(lab)}: pieskaries, lai redzētu">${E(v)}</b>` : '<b>—</b>'}${e ? `<small>${E(v ? e : 'Nav aizpildīts')}</small>` : ''}</div>`; }).join('');
        return `<section class="rv-leg ${bad ? 'has-issue' : ''}"><div class="rv-h"><span class="rv-n">${i + 1}/${n}</span><b>${E(seg(i, n))}</b>${bad ? `<span class="chip warn">${bad} ${bad === 1 ? 'lauks jāpārbauda' : 'lauki jāpārbauda'}</span>` : '<span class="chip ok">aizpildīts</span>'}${up ? '' : btn('Labot', 'editLeg', i, 'sm ghost')}</div><div class="rv-grid">${cells}</div></section>`;
    }).join('')}</div>`;
}

// ---------- Pildīšana „Kartīte” (6.8): pa kolonnām kā papīra kartītē ----------
// Telefonā — viena kolonna ekrānā (velk uz sāniem), datorā — visa tabula. Skolēns var pārslēgt jebkurā brīdī.
let fillMode = 'card', colIdx = 0;
const isWide = () => { try { return matchMedia('(min-width: 760px)').matches; } catch { return false; } };
// Kolonnas, kas jāpilda (dotās izlaiž), papīra kartītes secībā.
function cardCols(t = task()) { return fields.filter(([k]) => !t.given[k]); }
const colLabel = l => l.replace(' (8 cipari)', '');
const COL_HINT = { from: '8 cipari, piem. 02318901', to: '8 cipari, piem. 02318901', angle: 'grādi, 0–360', distance: 'metri dabā', legend: 'objekta pazīmes', notes: 'nepieciešamā informācija', mark: 'punktā atrastais kods' };
function modeSwitch() {
    return `<div class="fm-switch" role="group" aria-label="Pildīšanas veids">${btn(icon('table') + 'Kartīte', 'fillMode', 'card', fillMode === 'card' ? 'on' : '')}${btn(icon('list') + 'Pa posmiem', 'fillMode', 'legs', fillMode === 'legs' ? 'on' : '')}</div>`;
}
function cellInput(i, k, a, t) {
    const v = a[k] ?? '', given = !!t.given[k], ro = given || timeUp() ? 'readonly' : '', err = touched.has(i + ':' + k) ? fieldError(k, v, t) : '';
    const max = TEXT_MAX[k] ? `maxlength="${TEXT_MAX[k]}"` : k === 'angle' ? 'maxlength="6"' : k === 'distance' ? 'maxlength="8"' : '';
    return input(k, v, `id="c-${i}-${k}" data-answer="${k}" data-leg="${i}" ${given ? 'data-given="1"' : ''} ${max} ${ro} aria-invalid="${err ? 'true' : 'false'}" aria-label="${E(seg(i, t.n) + ', ' + colLabel(fields.find(f => f[0] === k)[1]))}" autocomplete="off"`, k === 'from' || k === 'to' ? '8 cipari' : '');
}
function cardForm(t = task()) {
    const cols = cardCols(t), n = t.n; colIdx = Math.min(colIdx, cols.length - 1);
    const last = colIdx >= cols.length - 1;
    const nav = `<div class="actionbar"><button class="lg" data-a="colStep" data-v="-1" ${colIdx === 0 ? 'disabled' : ''}>Iepriekšējā kolonna</button>${last ? btn('Pārskatīt kartīti', 'preview', '', 'primary lg') : btn('Nākamā kolonna', 'colStep', '1', 'primary lg')}</div>`;
    const done = k => answers.filter(a => String(a[k] ?? '').trim()).length;
    const pips = `<div class="cf-pips" role="tablist" aria-label="Kolonnas">${cols.map(([k, l], j) => `<button type="button" role="tab" class="cf-pip ${j === colIdx ? 'on' : ''} ${done(k) === n ? 'full' : ''}" data-a="col" data-v="${j}" aria-selected="${j === colIdx}" title="${E(colLabel(l))}"><span>${E(SHORT_COL[k])}</span><i>${done(k)}/${n}</i></button>`).join('')}</div>`;
    if (isWide()) {
        const head = fields.map(([k, l]) => { const j = cols.findIndex(c => c[0] === k); return `<th class="${j === colIdx ? 'cur' : ''} ${t.given[k] ? 'given' : ''}">${j >= 0 ? `<button type="button" data-a="col" data-v="${j}">${E(colLabel(l))}</button>` : `${E(colLabel(l))}<small>dots</small>`}</th>`; }).join('');
        const rows = answers.map((a, i) => `<tr><th scope="row">${E(seg(i, n))}</th>${fields.map(([k]) => `<td class="${cols[colIdx]?.[0] === k ? 'cur' : ''}">${cellInput(i, k, a, t)}</td>`).join('')}</tr>`).join('');
        return `<section class="card cf"><div class="cf-head"><h2>${E(colLabel(cols[colIdx][1]))}</h2><span class="muted">${E(COL_HINT[cols[colIdx][0]] || '')}</span></div>${pips}<div class="cf-table-wrap"><table class="cf-table"><thead><tr><th>Posms</th>${head}</tr></thead><tbody>${rows}</tbody></table></div><p class="hint">Aizpildi iezīmēto kolonnu no augšas uz leju; Enter pārlec uz nākamo posmu. Aizpildītie lauki aizmiglojas — pieskaries, lai redzētu.</p></section>` + nav;
    }
    const slides = cols.map(([k, l], j) => `<div class="cf-slide" data-col="${j}" aria-label="${E(colLabel(l))}"><div class="cf-head"><h2>${E(colLabel(l))}</h2><span class="muted">${E(COL_HINT[k] || '')}</span></div>${answers.map((a, i) => `<div class="cf-row"><label for="c-${i}-${k}">${E(seg(i, n))}</label>${cellInput(i, k, a, t)}</div>`).join('')}</div>`).join('');
    return `<section class="card cf cf-phone">${pips}<div class="cf-slides" id="cfSlides">${slides}</div><p class="hint">Velc uz sāniem vai spied „Nākamā kolonna”. Aizpildītie lauki aizmiglojas — pieskaries, lai redzētu.</p></section>` + nav;
}
const SHORT_COL = { from: 'No', to: 'Uz', angle: 'Leņķis', distance: 'Attālums', legend: 'Leģenda', notes: 'Piezīmes', mark: 'Marķ.' };
function cellError(i, k) { const el = $('c-' + i + '-' + k); if (el?.setAttribute) el.setAttribute('aria-invalid', touched.has(i + ':' + k) && fieldError(k, answers[i]?.[k]) ? 'true' : 'false'); }
function updateCardProgress() {
    const t = task(), cols = cardCols(t), n = t.n;
    document.querySelectorAll?.('.cf-pip').forEach((p, j) => { const k = cols[j]?.[0]; if (!k) return; const c = answers.filter(a => String(a[k] ?? '').trim()).length; const i = p.querySelector('i'); if (i) i.textContent = `${c}/${n}`; p.classList.toggle('full', c === n); });
}
// Telefonā: aizritina uz pašreizējo kolonnu; ritinot — atjauno kolonnu.
function scrollCardCol(focus = false) {
    const s = $('cfSlides'); if (!s || !s.scrollTo) { if (focus) setTimeout(() => $(`c-0-${cardCols()[colIdx]?.[0]}`)?.focus?.(), 30); return; }
    s.scrollTo({ left: colIdx * s.clientWidth, behavior: 'instant' });
    if (focus) { try { document.querySelector('.cf')?.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch { } setTimeout(() => { const k = cardCols()[colIdx]?.[0], i = answers.findIndex(a => !String(a[k] ?? '').trim()); $(`c-${Math.max(0, i)}-${k}`)?.focus?.({ preventScroll: true }); }, 60); }
}
if (typeof document !== 'undefined' && document.addEventListener) {
    let tm = 0;
    document.addEventListener('scroll', e => {
        const s = e.target; if (s?.id !== 'cfSlides') return;
        clearTimeout(tm); tm = setTimeout(() => { const j = Math.round(s.scrollLeft / Math.max(1, s.clientWidth)); if (j !== colIdx) { colIdx = j; saveDraft(); document.querySelectorAll('.cf-pip').forEach((p, x) => { p.classList.toggle('on', x === j); p.setAttribute('aria-selected', x === j); }); const nb = document.querySelector('.actionbar [data-a="colStep"][data-v="-1"]'); if (nb) nb.disabled = j === 0; const last = j >= cardCols().length - 1, nx = document.querySelector('.actionbar > button:last-child'); if (nx) { nx.dataset.a = last ? 'preview' : 'colStep'; nx.dataset.v = last ? '' : '1'; nx.textContent = last ? 'Pārskatīt kartīti' : 'Nākamā kolonna'; } } }, 120);
    }, true);
    // Enter: nākamais posms tajā pašā kolonnā; pēdējā posmā — nākamā kolonna.
    document.addEventListener('keydown', e => {
        const t = e.target; if (e.key !== 'Enter' || t?.dataset?.leg === undefined) return;
        e.preventDefault(); const i = +t.dataset.leg, k = t.dataset.answer, n = task().n;
        if (i < n - 1) { $(`c-${i + 1}-${k}`)?.focus?.(); return; }
        const cols = cardCols(); if (colIdx < cols.length - 1) { colIdx++; saveDraft(); render(); scrollCardCol(true); }
    });
    // Skats mainās starp telefonu un datoru — pārzīmē kartīti.
    let wide = null; window.addEventListener?.('resize', () => { const w = isWide(); if (wide !== null && w !== wide && page === 'student' && fillMode === 'card' && subview === 'form' && !document.activeElement?.dataset?.leg) render(); wide = w; });
}

// Viens punkts — divi lauki: posma „Uz” = nākamā posma „No”. Ierakstot vienu, otrs aizpildās pats
// (ja tas ir tukšs vai iepriekš aizpildīts automātiski). Dotos laukus nemaina.
function linkPoints(i, k, v) {
    const t = task(), pair = k === 'to' ? [i + 1, 'from'] : k === 'from' ? [i - 1, 'to'] : null;
    if (!pair || pair[0] < 0 || pair[0] >= t.n || t.given[pair[1]]) return;
    const a = answers[pair[0]], cur = String(a[pair[1]] ?? '');
    if (cur && cur !== a['_a' + pair[1]]) return;
    a[pair[1]] = v; a['_a' + pair[1]] = v;
    const el = $(`c-${pair[0]}-${pair[1]}`); if (el && 'value' in el) el.value = v;
}

// Aizmiglotās vērtības: pieskaroties atveras tikai viena, uz 3 s (nav pogas „rādīt visu”).
if (typeof document !== 'undefined' && document.addEventListener) {
    let pt = 0;
    const peek = el => { document.querySelectorAll('[data-peek].peek').forEach(x => x !== el && x.classList.remove('peek')); el.classList.toggle('peek'); clearTimeout(pt); pt = setTimeout(() => el.classList.remove('peek'), 3000); };
    document.addEventListener('click', e => { const el = e.target.closest?.('[data-peek]'); if (el) peek(el); });
    document.addEventListener('keydown', e => { const el = e.target.closest?.('[data-peek]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); peek(el); } });
}
