const isInfo = e => /^Pamācība|Darbs atvērts no jauna|informatīvi|Laiks beidzās|Darbs sākts|Instruktors atbloķēja|Izgāja no darba lapas \(/.test(e.type);
const flagged = s => (s.events || []).filter(e => !isInfo(e));
const durText = s => s.dur == null ? '–' : fmtTime(s.dur);
const pts = n => String(n).replace('.', ',');
const resultCoord = k => k === 'from' || k === 'to';
function resultValue(k, value) {
    const text = String(value ?? '');
    if (resultCoord(k) && /^\d{8}$/.test(text)) return text.slice(0, 4) + '\u00a0' + text.slice(4);
    return E(text.trim() ? text : '–');
}
function showResultDetail(value, cell) {
    const [row, key] = value.split(':'), i = Number(row);
    const c = evaluate(refs[i], subs[active].answers[i] || {}, key);
    const label = fields.find(([k]) => k === key)[1].replace(' (8 cipari)', '');
    const numberClass = resultCoord(key) ? ' class="rs-coordinate mono"' : '';
    document.querySelector('.rs-table [aria-current="true"]')?.removeAttribute('aria-current');
    cell.setAttribute('aria-current', 'true');
    $('detail').innerHTML = `<div class="rs-compare-heading"><span class="chip">${E(seg(i))}</span><h3>${E(label)}</h3></div>
        <dl class="rs-compare-values">
            <div><dt>Ievadīts</dt><dd${numberClass}>${resultValue(key, c.v)}</dd></div>
            <div><dt>Pareizi</dt><dd${numberClass}>${resultValue(key, c.p)}</dd></div>
            <div><dt>Vērtējums</dt><dd class="rs-compare-status ${c.s}">${E(c.why)}</dd></div>
        </dl>`;
}
// Rezultātu filtrs: grupa, instruktors, apguves līmenis, vārds.
let rf = { g: '', s: '', i: '', l: '', q: '' };
const NOINS = '(nav norādīts)', OTHER_LBL = '⚠ Izvēlējušies citu instruktoru';
const subIns = s => (s.ins || '').trim() || NOINS;
function subMatch(s) {
    if (rf.g && (s.group || '').trim() !== rf.g) return false;
    if (rf.s && (s.school || '').trim() !== rf.s) return false;
    if (rf.i && (rf.i === OTHER_LBL ? !isOtherIns(s) : subIns(s) !== rf.i)) return false;
    if (rf.l && gradingUsesLevels() && levelOf(assess(s).pct) !== rf.l) return false;
    if (rf.q && !fold(s.name).includes(fold(rf.q).trim())) return false;
    return true;
}
// Meklēšana bez garumzīmēm un reģistra: „berzins” atrod „Bērziņš”. Katrs burts paliek viens burts.
const fold = t => [...String(t || '')].map(c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() || c).join('');
function hiName(n) {
    const q = fold(rf.q).trim(); if (!q) return E(n);
    const at = fold(n).indexOf(q); if (at < 0) return E(n);
    const ch = [...n]; return E(ch.slice(0, at).join('')) + '<mark>' + E(ch.slice(at, at + q.length).join('')) + '</mark>' + E(ch.slice(at + q.length).join(''));
}
let rs = 'name';
const SORTS = [['name', 'Vārds A–Ž'], ['new', 'Jaunākie augšā'], ['hi', 'Augstākais rezultāts'], ['lo', 'Zemākais rezultāts'], ['flag', 'Pārkāpumi augšā']];
function shownIdx() {
    const idx = subs.map((_, i) => i).filter(i => subMatch(subs[i])), pc = i => assess(subs[i]).pct, nm = i => subs[i].name || '';
    const by = { name: (a, b) => nm(a).localeCompare(nm(b), 'lv'), new: (a, b) => b - a, hi: (a, b) => pc(b) - pc(a) || nm(a).localeCompare(nm(b), 'lv'), lo: (a, b) => pc(a) - pc(b) || nm(a).localeCompare(nm(b), 'lv'), flag: (a, b) => flagged(subs[b]).length - flagged(subs[a]).length || nm(a).localeCompare(nm(b), 'lv') }[rs];
    return by ? idx.sort(by) : idx;
}
const filtersOn = () => !!(rf.g || rf.s || rf.i || (gradingUsesLevels() && rf.l) || rf.q);
function filterBar() {
    const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'lv'));
    const groups = uniq(subs.map(s => (s.group || '').trim()).filter(Boolean)), ins = [...uniq(subs.map(subIns)), ...(subs.some(isOtherIns) ? [OTHER_LBL] : [])];
    const sel = (id, label, all, opts, v) => `<div><label for="${id}">${label}</label><select id="${id}" data-rf="${id.slice(2).toLowerCase()}"><option value="">${all}</option>${opts.map(o => `<option ${o === v ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></div>`;
    const lv = gradingUsesLevels(), n = shownIdx().length;
    return `<section class="card no-print filters rs-find"><label for="rfQ" class="rs-qlabel">Atrast personu</label><div class="rs-q">${icon('search')}<input id="rfQ" type="search" value="${E(rf.q)}" placeholder="Vārds vai uzvārds" autocomplete="off" enterkeyhint="search"><span class="rs-n" aria-live="polite">${n === subs.length ? n + (n % 10 === 1 && n % 100 !== 11 ? ' darbs' : ' darbi') : n + ' no ' + subs.length}</span></div>` +
        `<details class="rs-more" ${filtersOn() || rs !== 'name' || typeof matchMedia !== 'function' || matchMedia('(min-width: 621px)').matches ? 'open' : ''}><summary>Filtri un kārtošana${filtersOn() ? ' (ieslēgti)' : ''}</summary><div class="filter-row mt-s">${sel('rfG', 'Grupa', 'Visas grupas', groups, rf.g)}${sel('rfS', 'Skola', 'Visas skolas', uniq(subs.map(s => (s.school || '').trim()).filter(Boolean)), rf.s)}${sel('rfI', 'Instruktors', 'Visi instruktori', ins, rf.i)}${lv ? sel('rfL', 'Apguves līmenis', 'Visi līmeņi', ['AP', 'DA', 'NA'], rf.l) : ''}<div><label for="rsSort">Kārtot</label><select id="rsSort" data-rs="1">${SORTS.map(([k, l]) => `<option value="${k}" ${k === rs ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div></details>${!profileName() && new Set(subs.map(subIns)).size > 1 ? `<p class="hint">Ieraksti savu vārdu ${btn('Iestatījumos', 'page', 'prefs', 'sm ghost')} — tad darbi, kur skolēns izvēlējies citu instruktoru, tiks atzīmēti.</p>` : ''}${filtersOn() ? `<div class="row mt-s"><span class="muted">Rāda ${n} no ${subs.length} darbiem</span><span class="spacer"></span>${btn('Notīrīt filtrus', 'rfClear', '', 'sm ghost')}</div>` : ''}</section>`;
}
function levelDistribution(list) {
    const counts = { AP: 0, DA: 0, NA: 0 };
    for (const result of list) counts[levelOf(result.pct)]++;
    const segments = [['AP', 'ok'], ['DA', 'near'], ['NA', 'bad']];
    return `<div class="rs-dist" aria-hidden="true">${segments.map(([level, tone]) => counts[level] ? `<i class="${tone}" style="flex:${counts[level]}"></i>` : '').join('')}</div>
        <div class="rs-leg">${segments.map(([level, tone]) => `<span><i class="${tone}"></i>${level} ${counts[level]}</span>`).join('')}</div>`;
}
function review() {
    const instructor = !standalone && !previewMode;
    const head = header('Rezultāti', E(title) + (group ? ', ' + E(group) : ''), instructor ? btn('Pārkārtot darbu', 'retakeSetup') : '');
    const comparison = instructor ? retakeComparison() : '';
    if (!subs.length) return head + comparison + `<section class="card center"><h2>Vēl nav saņemtu darbu</h2><p class="muted mt-s">Kad skolēni pabeidz, noskenē viņu iesnieguma QR.</p><div class="row mt" style="justify-content:center">${btn(icon('scan') + 'Saņemt darbus', 'page', 'transfer', 'primary lg')}</div></section>`;
    const idx = shownIdx();
    if (!idx.length) return head + comparison + filterBar() + `<section class="card center"><h2>Neviens darbs neatbilst filtram</h2><div class="row mt" style="justify-content:center">${btn('Notīrīt filtrus', 'rfClear', '', 'primary')}</div></section>`;
    if (!idx.includes(active)) active = idx[0];
    const s = subs[active], r = assess(s), all = subs.map(assess), sh = idx.map(i => all[i]), pos = idx.indexOf(active), hasIns = subs.some(x => (x.ins || '').trim());
    const avg = Math.round(sh.reduce((n, x) => n + x.pct, 0) / sh.length), showMark = cfg.gradeMode !== 'procenti', hasTime = subs.some(x => x.dur != null), hasLeaves = subs.some(x => x.leaves);
    const useLevels = gradingUsesLevels(), useGrades = gradingUsesGrades();
    const tone = pct => {
        if (useLevels) return { AP: 'ok', DA: 'near', NA: 'bad' }[levelOf(pct)];
        if (!useGrades) return '';
        const grade = gradeOf(pct);
        return grade >= 8 ? 'ok' : grade <= 3 ? 'bad' : 'near';
    };
    const initials = n => (String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => [...w][0] || '').join('') || '?').toLocaleUpperCase('lv');
    const flagN = idx.filter(i => flagged(subs[i]).length).length;
    const distributions = [
        useLevels ? levelDistribution(sh) : '',
        useGrades ? `<div class="l">10 ballu sadalījums</div>${gradeDistribution(sh)}` : '',
    ].join('');
    const available = idx.filter(i => feedbackTaskId(subs[i])).length;
    const showAll = `<button type="button" class="sm" data-a="fbShow" data-v="all" ${available ? '' : 'disabled'}>${icon('present')}Rādīt rezultātus prezentācijā</button>`;
    const missingTask = !available ? '<p class="hint">Šiem darbiem trūkst datu, kas tos sasaista ar skolēna iesniegto mēģinājumu.</p>'
        : available < idx.length ? `<p class="hint">Prezentācijai pieejami ${available} no ${idx.length} darbiem.</p>` : '';
    const summary = `<section class="card rs-sum"><div class="rs-stats"><div><span class="v">${idx.length}</span><span class="l">${idx.length % 10 === 1 && idx.length % 100 !== 11 ? 'darbs' : 'darbi'}${filtersOn() ? ' (filtrēti)' : ''}</span></div><div><span class="v">${avg}%</span><span class="l">vidēji</span></div><div><span class="v">${flagN}</span><span class="l">ar pārkāpumu</span></div>${distributions ? `<div class="rs-distw">${distributions}</div>` : ''}</div>` +
        `<div class="row mt no-print">${btn('Lejupielādēt CSV', 'csv', 'summary', 'primary sm')}${btn('CSV pa laukiem', 'csv', 'detail', 'sm')}${btn('Drukāt', 'print', '', 'sm')}${showAll}</div>${missingTask}` +
        `<div class="print-only"><table class="results"><thead><tr><th>Nr.</th><th>Vārds, uzvārds</th><th>Grupa</th><th>Skola</th>${hasIns ? '<th>Instruktors</th>' : ''}<th>Punkti</th><th>%</th>${showMark ? '<th>Vērtējums</th>' : ''}<th>Kļūdas</th>${hasTime ? '<th>Laiks</th>' : ''}<th>Pārk.</th></tr></thead><tbody>${idx.map((i, n) => { const x = subs[i], a = all[i]; return `<tr><td>${n + 1}</td><td>${E(x.name)}</td><td>${E(x.group)}</td><td>${E(x.school)}</td>${hasIns ? `<td>${E(x.ins || '–')}</td>` : ''}<td>${pts(a.points)} / ${pts(a.total)}</td><td>${a.pct}%</td>${showMark ? `<td>${E(markText(a.pct))}</td>` : ''}<td>${a.bad}</td>${hasTime ? `<td>${durText(x)}</td>` : ''}<td>${flagged(x).length || '–'}</td></tr>`; }).join('')}</tbody></table></div></section>`;
    const list = `<section class="card rs-list no-print" aria-label="Darbu saraksts">${idx.map(i => { const x = subs[i], a = all[i], ev = flagged(x).length, t = tone(a.pct), mk = showMark ? markText(a.pct) : ''; return `<div class="pp ${i === active ? 'sel' : ''}" data-a="pick" data-v="${i}" tabindex="0" role="button" aria-current="${i === active}"><span class="pp-av ${t}">${E(initials(x.name))}</span><div class="pp-main"><b>${hiName(x.name || '–')}</b>${x.updated ? ' <span class="chip">labots</span>' : ''}${isOtherIns(x) ? ' <span class="chip warn" data-tooltip="Skolēns izvēlējās citu instruktoru">cits instr.</span>' : ''}<small>${[x.group, x.school].filter(Boolean).map(E).join(' · ') || '–'}${x.ins ? ', ' + E(x.ins) : ''}${x.dur != null ? ', ' + durText(x) : ''}</small><span class="pp-bar ${t}"><i style="width:${a.pct}%"></i></span></div><div class="pp-score"><b>${a.pct}%</b>${mk ? `<small class="${t}">${E(mk)}</small>` : ''}${ev ? `<span class="chip bad" data-tooltip="Pārkāpumi">${ev} pārk.</span>` : ''}${x.leaves ? `<span class="chip warn" data-tooltip="Iziešanas no lapas">${x.leaves} iz.</span>` : ''}</div></div>`; }).join('')}</section>`;
    const handoff = isOtherIns(s) ? `<div class="rs-handoff">
        <p class="chip warn">Skolēns izvēlējās citu instruktoru: „${E(s.ins)}”${s.otherIns ? '; darbu pieņēma ' + E(s.otherIns) : ''}</p>
        ${btn('Nodot kolēģim', 'mvOne', s.id, 'sm')}
    </div>` : '';
    return head + comparison + filterBar() + summary + `<div class="rs-grid">` + list + `<div class="rs-det" id="subDetail">` +
        `<section class="card"><div class="section-title rs-head"><div class="rs-who"><span class="pp-av lg ${tone(r.pct)}">${E(initials(s.name))}</span><div><h2>${E(s.name)}</h2><p class="muted">${[s.group, s.school].filter(Boolean).map(E).join(' · ')}${s.ins ? ', instruktors ' + E(s.ins) : ''}, ${pts(r.points)} no ${pts(r.total)} punktiem${s.sent ? ', iesniegts ' + E(s.sent) : ''}${s.dur != null ? ', darba laiks ' + durText(s) : ''}</p>${s.via ? `<p class="muted small mt-s">Saņemts no ${E(s.via)}</p>` : ''}</div></div><div class="mark"><span class="stat" style="border:none;padding:0 8px"><span class="v">${r.pct}%</span></span>${showMark ? markHtml(r.pct) : ''}</div></div>` +
        handoff + `<div class="tally"><span class="chip ok">${r.ok} precīzi</span><span class="chip warn">${r.near} pielaidē</span><span class="chip bad">${r.bad} kļūdas</span></div>` +
        `<div class="scroll rs-scroll mt" tabindex="0" role="region" aria-label="Rezultātu tabula"><table class="rs-table"><thead><tr><th>Posms</th>${fields.map(([k, l]) => `<th>${l.replace(' (8 cipari)', '')}</th>`).join('')}</tr></thead><tbody>${r.rows.map((row, i) => `<tr><td><b>${seg(i)}</b></td>${fields.map(([k]) => { const c = row[k]; return `<td><button type="button" class="cell ${c.s}" data-a="detail" data-v="${i}:${k}"><span class="${resultCoord(k) ? 'rs-coordinate mono' : ''}">${resultValue(k, c.v)}</span><small>${E(c.why)}${c.pts != null && c.max !== 1 ? ', ' + pts(c.pts) + '/' + pts(c.max) + ' p.' : ''}</small></button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="rs-compare mt" id="detail" aria-live="polite"><p class="muted">Izvēlies šūnu, lai salīdzinātu ievadīto ar pareizo atbildi.</p></div>` +
        `<div class="rs-detail-actions mt no-print"><div class="rs-detail-nav"><button type="button" data-a="pick" data-v="${idx[pos - 1] ?? active}" ${pos === 0 ? 'disabled' : ''}>← Iepriekšējais</button><span class="muted">${pos + 1} no ${idx.length}</span><button type="button" data-a="pick" data-v="${idx[pos + 1] ?? active}" ${pos === idx.length - 1 ? 'disabled' : ''}>Nākamais →</button></div><button type="button" class="primary rs-result-show" data-a="fbShow" data-v="" ${feedbackTaskId(s) ? '' : 'disabled'}>${icon('qr')}Rādīt rezultātu skolēnam</button><div class="row rs-detail-delete">${confirmBtn('Dzēst šo darbu', 'delSub', s.id, 'Dzēst neatgriezeniski')}</div></div></section>` +
        `<section class="card"><h2>Godīgas izpildes žurnāls</h2>${(s.events || []).map(e => `<p class="mt-s ${isInfo(e) ? 'muted' : ''}">${isInfo(e) ? '' : '<span class="chip bad">pārkāpums</span> '}${E(e.time)}: ${E(e.type)}</p>`).join('') || '<p class="muted mt-s">Nav reģistrētu notikumu.</p>'}<p class="hint">Notikumus reģistrē skolēna pārlūks; tie nav pierādījums krāpšanai. Informatīvie notikumi (lapa paslēpta, fokuss) nav pārkāpumi.</p></section></div></div>`;
}
// CSV Excel latviešu lokālei: UTF-8 ar BOM, atdalītājs ";", decimālais komats.
function csvCell(v) { v = typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function toCSV(rows) { return '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n'); }
function resultsCSV(kind) {
    if (kind === 'detail') {
        const list = subs.filter(subMatch), rows = [['Vārds, uzvārds', 'Grupa', 'Skola', 'Instruktors', 'Posms', 'Lauks', 'Ievadīts', 'Pareizi', 'Statuss', 'Punkti', 'Maks. punkti', 'Paskaidrojums']];
        const st = { ok: 'precīzi', near: 'pielaidē', bad: 'kļūda', off: 'nevērtē' };
        list.forEach(s => assess(s).rows.forEach((row, i) => fields.forEach(([k, l]) => { const c = row[k]; rows.push([s.name, s.group, s.school || '', s.ins || '', seg(i), l, c.v, c.p, st[c.s], c.pts ?? '', c.score === null ? '' : c.max, c.why]); })));
        return toCSV(rows);
    }
    const m = cfg.gradeMode || 'apguve';
    const head = ['Nr.', 'Vārds, uzvārds', 'Grupa', 'Skola', 'Instruktors', 'Punkti', 'Maks. punkti', 'Procenti'];
    if (m === 'apguve' || m === 'abi') head.push('Apguves līmenis');
    if (m === 'balles' || m === 'abi') head.push('Balles');
    head.push('Precīzi', 'Pielaidē', 'Kļūdas', 'Darba laiks', 'Iziešanas no lapas', 'Pārkāpumi', 'Iesniegts', 'Saņemts', 'Izvēlējies citu instruktoru');
    const rows = [head];
    subs.filter(subMatch).forEach((s, i) => {
        const a = assess(s), r = [i + 1, s.name, s.group, s.school || '', s.ins || '', a.points, a.total, a.pct];
        if (m === 'apguve' || m === 'abi') r.push(levelOf(a.pct));
        if (m === 'balles' || m === 'abi') r.push(gradeOf(a.pct));
        r.push(a.ok, a.near, a.bad, s.dur == null ? '' : fmtTime(s.dur), s.leaves || 0, flagged(s).map(e => e.type).join(' | '), s.sent || '', s.received || '', isOtherIns(s) ? 'jā' + (s.otherIns ? ' (' + s.otherIns + ')' : '') : '');
        rows.push(r);
    });
    return toCSV(rows);
}
// Faila nosaukums bez garumzīmēm: daļa pārlūku citādi aizstāj nosaukumu ar "download".
function fileSafe(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'routecheck'; }
function downloadCSV(kind) { downloadFile(fileSafe(title) + (kind === 'detail' ? ' pa laukiem ' : ' rezultati ') + today() + '.csv', resultsCSV(kind), 'text/csv;charset=utf-8'); }

let retakeSelected = new Set(), retakeExtra = [];
function retakeSetupPage() {
    const choices = subs.map(s => `<label class="check"><input type="checkbox" data-retake-id="${E(s.id)}" ${retakeSelected.has(s.id) ? 'checked' : ''}><span><b>${E(s.name)}</b> <span class="muted">${[s.group, s.school].filter(Boolean).map(E).join(' · ')}</span> · ${assess(s).pct}%</span></label>`).join('');
    const added = retakeExtra.map((p, i) => `<div class="row between"><span>${[p.name, p.group, p.school].filter(Boolean).map(E).join(' · ')}</span>${btn('Noņemt', 'retakeRemove', i, 'sm ghost')}</div>`).join('');
    return header('Pārkārtot darbu', E(title), btn('Atpakaļ uz rezultātiem', 'page', 'review')) +
        `<section class="card"><h2>Izvēlies skolēnus</h2><p class="muted mt-s">Vienam skolēnam izveido individuālu uzdevumu. Vairākiem skolēniem būs kopīgs pārkārtošanas QR.</p><div class="stack mt">${choices || '<p class="muted">Iepriekšējo darbu šajā kartītē vēl nav.</p>'}</div></section>` +
        `<section class="card"><h2>Pievienot skolēnu bez iepriekšēja darba</h2><div class="grid2 mt-s"><div><label for="retakeName">Vārds un uzvārds</label><input id="retakeName" maxlength="120"></div><div><label for="retakeGroup">Kurss vai grupa</label><input id="retakeGroup" maxlength="60" value="${E(group)}"></div><div><label for="retakeSchool">Skolas nosaukums (pēc izvēles)</label><input id="retakeSchool" maxlength="100" value="${E(school)}"></div></div><div class="row mt-s">${btn('Pievienot skolēnu', 'retakeAdd')}</div>${added ? `<div class="stack mt">${added}</div>` : ''}</section>` +
        `<div class="row mt">${btn('Izveidot pārkārtošanas uzdevumu', 'retakeCreate', '', 'primary')}</div>`;
}
function retakeMark(pct, { level, grade }) {
    return `${pct}%${level ? ' · ' + level : ''}${grade !== '' ? ' · ' + grade : ''}`;
}
function retakeComparison() {
    const activeId = workspace.activeId, retake = activeRecord()?.retake;
    if (!retake) {
        const linked = sortedTasks().filter(r => r.retake?.source === activeId);
        return linked.length ? `<section class="card"><h2>Pārkārtošanas rezultāti</h2><div class="row mt-s">${linked.map((r, i) => btn('Atvērt pārkārtošanu' + (linked.length > 1 ? ' (' + (i + 1) + ')' : ''), 'retakeOpen', r.id, 'sm')).join('')}</div></section>` : '';
    }
    const source = workspace.tasks[retake.source];
    const submitted = new Map(subs.map(s => [retakeParticipant(retake, s), s]));
    return `<section class="card"><h2>Pārkārtošanas rezultāti</h2>${retake.participants.map(p => {
        const work = submitted.get(p);
        const previous = p.previous;
        const pct = work ? assess(work).pct : null;
        return `<div class="retake-result"><div><b>${E(p.name)}</b><div class="muted">${[p.group, p.school].filter(Boolean).map(E).join(' · ')}</div></div><dl><div><dt>Iepriekšējais darbs</dt><dd>${previous ? E(retakeMark(previous.pct, previous.mark)) : 'Nav iepriekšēja darba'}</dd></div><div><dt>Jaunais darbs</dt><dd>${work ? E(retakeMark(pct, markOf(pct))) : 'Vēl nav iesniegts'}</dd></div></dl>${work || source?.subs?.some(s => s.id === previous?.id) ? `<div class="row no-print">${source?.subs?.some(s => s.id === previous?.id) ? btn('Atvērt iepriekšējo darbu', 'retakePrevious', previous.id, 'sm') : ''}${work ? btn('Atvērt jauno darbu', 'retakeWork', work.id, 'sm') : ''}</div>` : ''}</div>`;
    }).join('')}</section>`;
}
