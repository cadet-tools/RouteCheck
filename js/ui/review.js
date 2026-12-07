const isInfo = e => /^Pamācība|Darbs atvērts no jauna|informatīvi|Laiks beidzās|Darbs sākts|Instruktors atbloķēja|Izgāja no darba lapas \(/.test(e.type);
const flagged = s => (s.events || []).filter(e => !isInfo(e));
const durText = s => s.dur == null ? '–' : fmtTime(s.dur);
const pts = n => String(n).replace('.', ',');
// Rezultātu filtrs: grupa, instruktors, apguves līmenis, vārds.
let rf = { g: '', i: '', l: '', q: '' };
const NOINS = '(nav norādīts)';
const subIns = s => (s.ins || '').trim() || NOINS;
function subMatch(s) {
    if (rf.g && (s.group || '').trim() !== rf.g) return false;
    if (rf.i && subIns(s) !== rf.i) return false;
    if (rf.l && levelOf(assess(s).pct) !== rf.l) return false;
    if (rf.q && !(s.name || '').toLocaleLowerCase('lv').includes(rf.q.toLocaleLowerCase('lv'))) return false;
    return true;
}
const shownIdx = () => subs.map((_, i) => i).filter(i => subMatch(subs[i]));
const filtersOn = () => !!(rf.g || rf.i || rf.l || rf.q);
function filterBar() {
    const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'lv'));
    const groups = uniq(subs.map(s => (s.group || '').trim()).filter(Boolean)), ins = uniq(subs.map(subIns));
    const sel = (id, label, all, opts, v) => `<div><label for="${id}">${label}</label><select id="${id}" data-rf="${id.slice(2).toLowerCase()}"><option value="">${all}</option>${opts.map(o => `<option ${o === v ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></div>`;
    const lv = ['apguve', 'abi'].includes(cfg.gradeMode);
    return `<section class="card no-print filters"><div class="filter-row">${sel('rfG', 'Grupa', 'Visas grupas', groups, rf.g)}${sel('rfI', 'Instruktors', 'Visi instruktori', ins, rf.i)}${lv ? sel('rfL', 'Apguves līmenis', 'Visi līmeņi', ['AP', 'DA', 'NA'], rf.l) : ''}<div><label for="rfQ">Meklēt vārdu</label><input id="rfQ" type="search" value="${E(rf.q)}" placeholder="Vārds vai uzvārds" autocomplete="off"></div></div>${filtersOn() ? `<div class="row mt-s"><span class="muted">Rāda ${shownIdx().length} no ${subs.length} darbiem</span><span class="spacer"></span>${btn('Notīrīt filtrus', 'rfClear', '', 'sm ghost')}</div>` : ''}</section>`;
}
function review() {
    if (!subs.length) return header('Rezultāti', E(title)) + `<section class="card center"><h2>Vēl nav saņemtu darbu</h2><p class="muted mt-s">Kad skolēni pabeidz, noskenē viņu iesnieguma QR.</p><div class="row mt" style="justify-content:center">${btn(icon('scan') + 'Saņemt darbus', 'page', 'transfer', 'primary lg')}</div></section>`;
    const idx = shownIdx();
    if (!idx.length) return header('Rezultāti', E(title) + (group ? ', ' + E(group) : '')) + filterBar() + `<section class="card center"><h2>Neviens darbs neatbilst filtram</h2><div class="row mt" style="justify-content:center">${btn('Notīrīt filtrus', 'rfClear', '', 'primary')}</div></section>`;
    if (!idx.includes(active)) active = idx[0];
    const s = subs[active], r = assess(s), all = subs.map(assess), sh = idx.map(i => all[i]), pos = idx.indexOf(active), hasIns = subs.some(x => (x.ins || '').trim());
    const avg = Math.round(sh.reduce((n, x) => n + x.pct, 0) / sh.length), showMark = cfg.gradeMode !== 'procenti', hasTime = subs.some(x => x.dur != null), hasLeaves = subs.some(x => x.leaves);
    const levelSum = ['apguve', 'abi'].includes(cfg.gradeMode) ? ['AP', 'DA', 'NA'].map(l => `<span class="lvl lvl-${l}">${l} ${sh.filter(x => levelOf(x.pct) === l).length}</span>`).join(' ') : '';
    const summary = `<section class="card"><div class="section-title"><div><h2>Kopsavilkums</h2><p class="muted">${idx.length} darbi${filtersOn() ? ' (filtrēti)' : ''}, vidēji ${avg}%</p></div><div class="row no-print">${levelSum ? `<div class="mark">${levelSum}</div>` : ''}${btn('Lejupielādēt CSV', 'csv', 'summary', 'primary sm')}${btn('CSV pa laukiem', 'csv', 'detail', 'sm')}${btn('Drukāt', 'print', '', 'sm')}</div></div>` +
        `<div class="scroll"><table class="results"><thead><tr><th class="hide-s">Nr.</th><th>Vārds, uzvārds</th><th class="hide-s">Grupa</th>${hasIns ? '<th class="hide-s">Instruktors</th>' : ''}<th class="hide-s">Punkti</th><th>%</th>${showMark ? '<th>Vērtējums</th>' : ''}<th class="hide-s">Kļūdas</th>${hasTime ? '<th class="hide-s">Laiks</th>' : ''}${hasLeaves ? '<th class="hide-s">Iziešanas</th>' : ''}<th>Pārk.</th></tr></thead><tbody>${idx.map(i => { const x = subs[i], a = all[i], ev = flagged(x).length; return `<tr class="${i === active ? 'sel' : ''}" data-a="pick" data-v="${i}" tabindex="0"><td class="hide-s">${i + 1}</td><td><b>${E(x.name)}</b>${x.updated ? ' <span class="chip" title="Skolēns iesniedza labotu darbu">labots</span>' : ''}<div class="show-s muted small">${E(x.group)}${x.ins ? ', ' + E(x.ins) : ''}, ${pts(a.points)}/${pts(a.total)} p.${a.bad ? ', ' + a.bad + ' kļ.' : ''}</div></td><td class="hide-s">${E(x.group)}</td>${hasIns ? `<td class="hide-s">${E(x.ins || '–')}</td>` : ''}<td class="hide-s">${pts(a.points)} / ${pts(a.total)}</td><td class="pct">${a.pct}%</td>${showMark ? `<td><div class="mark">${markHtml(a.pct)}</div></td>` : ''}<td class="hide-s">${a.bad}</td>${hasTime ? `<td class="hide-s">${durText(x)}${x.over > 60 ? ' <span class="chip warn">+' + fmtTime(x.over) + '</span>' : ''}</td>` : ''}${hasLeaves ? `<td class="hide-s">${x.leaves ? `<span class="chip warn">${x.leaves}</span>` : '<span class="muted">–</span>'}</td>` : ''}<td>${ev ? `<span class="chip bad">${ev}</span>` : '<span class="muted">–</span>'}</td></tr>`; }).join('')}</tbody></table></div><p class="hint no-print">Izvēlies rindu, lai atvērtu darbu. CSV atveras Excel vai LibreOffice.</p></section>`;
    return header('Rezultāti', E(title) + (group ? ', ' + E(group) : '')) + filterBar() + summary +
        `<section class="card"><div class="section-title"><div><h2>${E(s.name)}</h2><p class="muted">${E(s.group)}${s.ins ? ', instruktors ' + E(s.ins) : ''}, ${pts(r.points)} no ${pts(r.total)} punktiem${s.sent ? ', iesniegts ' + E(s.sent) : ''}${s.dur != null ? ', darba laiks ' + durText(s) : ''}</p></div><div class="mark"><span class="stat" style="border:none;padding:0 8px"><span class="v">${r.pct}%</span></span>${showMark ? markHtml(r.pct) : ''}</div></div>` +
        `<div class="tally"><span class="chip ok">${r.ok} precīzi</span><span class="chip warn">${r.near} pielaidē</span><span class="chip bad">${r.bad} kļūdas</span></div>` +
        `<div class="scroll mt"><table style="min-width:930px"><thead><tr><th>Posms</th>${fields.map(([k, l]) => `<th>${l.replace(' (8 cipari)', '')}</th>`).join('')}</tr></thead><tbody>${r.rows.map((row, i) => `<tr><td><b>${seg(i)}</b></td>${fields.map(([k]) => { let c = row[k]; return `<td><div class="cell ${c.s} ${k === 'from' || k === 'to' ? 'mono' : ''}" role="button" tabindex="0" data-a="detail" data-v="${i}:${k}">${E(c.v || '–')}<small>${E(c.why)}${c.pts != null && c.max !== 1 ? ', ' + pts(c.pts) + '/' + pts(c.max) + ' p.' : ''}</small></div></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="notice mt" id="detail" style="background:var(--surface-2);border-color:var(--line-strong)">Izvēlies šūnu, lai salīdzinātu ievadīto ar pareizo atbildi.</div>` +
        `<div class="row mt no-print">${btn('Iepriekšējais darbs', 'pick', idx[Math.max(0, pos - 1)], 'sm')}${btn('Nākamais darbs', 'pick', idx[Math.min(idx.length - 1, pos + 1)], 'sm')}<span class="spacer"></span>${confirmBtn('Dzēst šo darbu', 'delSub', s.id, 'Dzēst neatgriezeniski')}</div></section>` +
        `<section class="card"><h2>Godīgas izpildes žurnāls</h2>${(s.events || []).map(e => `<p class="mt-s ${isInfo(e) ? 'muted' : ''}">${isInfo(e) ? '' : '<span class="chip bad">pārkāpums</span> '}${E(e.time)}: ${E(e.type)}</p>`).join('') || '<p class="muted mt-s">Nav reģistrētu notikumu.</p>'}<p class="hint">Notikumus reģistrē skolēna pārlūks; tie nav pierādījums krāpšanai. Informatīvie notikumi (lapa paslēpta, fokuss) nav pārkāpumi.</p></section>`;
}
// CSV Excel latviešu lokālei: UTF-8 ar BOM, atdalītājs ";", decimālais komats.
function csvCell(v) { v = typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function toCSV(rows) { return '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n'); }
function resultsCSV(kind) {
    if (kind === 'detail') {
        const list = subs.filter(subMatch), rows = [['Vārds, uzvārds', 'Grupa', 'Instruktors', 'Posms', 'Lauks', 'Ievadīts', 'Pareizi', 'Statuss', 'Punkti', 'Maks. punkti', 'Paskaidrojums']];
        const st = { ok: 'precīzi', near: 'pielaidē', bad: 'kļūda', off: 'nevērtē' };
        list.forEach(s => assess(s).rows.forEach((row, i) => fields.forEach(([k, l]) => { const c = row[k]; rows.push([s.name, s.group, s.ins || '', seg(i), l, c.v, c.p, st[c.s], c.pts ?? '', c.score === null ? '' : c.max, c.why]); })));
        return toCSV(rows);
    }
    const m = cfg.gradeMode || 'apguve';
    const head = ['Nr.', 'Vārds, uzvārds', 'Grupa', 'Instruktors', 'Punkti', 'Maks. punkti', 'Procenti'];
    if (m === 'apguve' || m === 'abi') head.push('Apguves līmenis');
    if (m === 'balles' || m === 'abi') head.push('Balles');
    head.push('Precīzi', 'Pielaidē', 'Kļūdas', 'Darba laiks', 'Iziešanas no lapas', 'Pārkāpumi', 'Iesniegts', 'Saņemts');
    const rows = [head];
    subs.filter(subMatch).forEach((s, i) => {
        const a = assess(s), r = [i + 1, s.name, s.group, s.ins || '', a.points, a.total, a.pct];
        if (m === 'apguve' || m === 'abi') r.push(levelOf(a.pct));
        if (m === 'balles' || m === 'abi') r.push(gradeOf(a.pct));
        r.push(a.ok, a.near, a.bad, s.dur == null ? '' : fmtTime(s.dur), s.leaves || 0, flagged(s).map(e => e.type).join(' | '), s.sent || '', s.received || '');
        rows.push(r);
    });
    return toCSV(rows);
}
// Faila nosaukums bez garumzīmēm: daļa pārlūku citādi aizstāj nosaukumu ar "download".
function fileSafe(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'routecheck'; }
function downloadCSV(kind) { downloadFile(fileSafe(title) + (kind === 'detail' ? ' pa laukiem ' : ' rezultati ') + today() + '.csv', resultsCSV(kind), 'text/csv;charset=utf-8'); }
