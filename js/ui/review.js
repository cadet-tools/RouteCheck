function review() {
    if (!subs.length) return header('Rezultāti', E(title)) + `<div class="card center"><h2>Vēl nav saņemtu darbu</h2><p class="muted mt">Kad skolēni iesniedz darbu, noskenē viņu QR sadaļā „Saņemt darbus”.</p><div class="row mt" style="justify-content:center">${btn('Saņemt darbus', 'page', 'transfer', 'primary')}</div></div>`;
    active = Math.min(active, subs.length - 1);
    const s = subs[active], r = assess(s), all = subs.map(assess);
    const summary = `<div class="card"><div class="row between"><h2>Kopsavilkums · ${subs.length} darbi</h2><div class="row no-print">${btn('⤓ CSV (kopsavilkums)', 'csv', 'summary', 'primary')}${btn('⤓ CSV (detalizēts)', 'csv', 'detail')}${btn('⎙ Drukāt', 'print')}</div></div><div class="scroll mt"><table class="results"><thead><tr><th>Nr.</th><th>Vārds, uzvārds</th><th>Grupa</th><th>Punkti</th><th>%</th><th>Precīzi</th><th>Pielaidē</th><th>Kļūdas</th><th>Notikumi</th><th>Saņemts</th></tr></thead><tbody>${subs.map((x, i) => { const a = all[i], ev = (x.events || []).filter(e => !/^Pamācība|Darbs atvērts no jauna/.test(e.type)).length; return `<tr class="${i === active ? 'sel' : ''}" data-a="pick" data-v="${i}" role="button" tabindex="0"><td>${i + 1}</td><td>${E(x.name)}</td><td>${E(x.group)}</td><td>${a.points}/${a.total}</td><td><b>${a.pct}%</b></td><td>${a.ok}</td><td>${a.near}</td><td>${a.bad}</td><td>${ev ? '⚑ ' + ev : '—'}</td><td class="muted">${E(x.received || '')}</td></tr>`; }).join('')}</tbody></table></div><p class="muted mt no-print">Nospied uz rindas, lai atvērtu darbu. CSV fails atveras Excel/LibreOffice (atdalītājs „;”).</p></div>`;
    return header('Rezultāti', E(title) + (group ? ' · ' + E(group) : '')) + summary +
        `<div class="card"><div class="row between"><div><h2>${E(s.name)}</h2><p class="muted">${E(s.group)} · ${r.points}/${r.total} punkti${s.sent ? ' · iesniegts ' + E(s.sent) : ''}</p></div><h1 style="color:var(--accent)">${r.pct}%</h1></div><div class="grid3 mt"><div class="cell ok">${r.ok} precīzi</div><div class="cell near">${r.near} pielaidē</div><div class="cell bad">${r.bad} kļūdas</div></div><div class="row mt no-print">${btn('← Iepriekšējais', 'pick', Math.max(0, active - 1))}${btn('Nākamais →', 'pick', Math.min(subs.length - 1, active + 1))}${confirmBtn('Dzēst šo darbu', 'delSub', s.id, 'Dzēst neatgriezeniski')}</div></div>` +
        `<div class="card"><h2>Pārbaudītā kartīte</h2><p class="muted">Nospied uz šūnas, lai salīdzinātu atbildes.</p><div class="scroll mt"><table style="min-width:930px"><thead><tr><th>Posms</th>${fields.map(([k, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${r.rows.map((row, i) => `<tr><td>${seg(i)}</td>${fields.map(([k]) => { let c = row[k]; return `<td><div class="cell ${c.s} mono" role="button" tabindex="0" data-a="detail" data-v="${i}:${k}">${E(c.v || '—')}<small>${E(c.why)}</small></div></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="note mt" id="detail">Izvēlies šūnu detalizētai pārbaudei.</div></div>` +
        `<div class="card"><h2>Konstatētās kļūdas</h2>${r.rows.flatMap((row, i) => fields.filter(([k]) => row[k].s === 'bad').map(([k, l]) => `<div class="cell bad mt"><strong>${seg(i)} · ${l}</strong><small>Ievadīts: ${E(row[k].v || '—')} | Pareizi: ${E(row[k].p || '—')}</small><small>${E(row[k].why)}</small></div>`)).join('') || '<p class="muted mt">Nav kļūdu.</p>'}</div>` +
        `<div class="card"><h2>Godīgas izpildes žurnāls</h2>${(s.events || []).map(e => `<p class="muted mt">${E(e.time)} · ${E(e.type)}</p>`).join('') || '<p class="muted mt">Nav reģistrētu notikumu.</p>'}<p class="muted mt">Notikumus reģistrē skolēna pārlūks; tie nav pierādījums krāpšanai un nav aizsargāti pret manipulācijām.</p></div>`;
}
// CSV Excel latviešu lokālei: UTF-8 ar BOM, atdalītājs ";".
function csvCell(v) { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function toCSV(rows) { return '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n'); }
function resultsCSV(kind) {
    if (kind === 'detail') {
        const rows = [['Vārds, uzvārds', 'Grupa', 'Posms', 'Lauks', 'Ievadīts', 'Pareizi', 'Statuss', 'Punkti', 'Paskaidrojums']];
        const st = { ok: 'precīzi', near: 'pielaidē', bad: 'kļūda', off: 'nevērtē' };
        subs.forEach(s => assess(s).rows.forEach((row, i) => fields.forEach(([k, l]) => { const c = row[k]; rows.push([s.name, s.group, seg(i), l, c.v, c.p, st[c.s], c.score ?? '', c.why]); })));
        return toCSV(rows);
    }
    const rows = [['Nr.', 'Vārds, uzvārds', 'Grupa', 'Punkti', 'Maks. punkti', 'Procenti', 'Precīzi', 'Pielaidē', 'Kļūdas', 'Notikumi', 'Iesniegts', 'Saņemts']];
    subs.forEach((s, i) => { const a = assess(s); rows.push([i + 1, s.name, s.group, a.points, a.total, a.pct, a.ok, a.near, a.bad, (s.events || []).filter(e => !/^Pamācība|Darbs atvērts no jauna/.test(e.type)).map(e => e.type).join(' | '), s.sent || '', s.received || '']); });
    return toCSV(rows);
}
// Faila nosaukums bez garumzīmēm: daļa pārlūku citādi aizstāj nosaukumu ar "download".
function fileSafe(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'routecheck'; }
function downloadCSV(kind) { downloadFile(fileSafe(title) + (kind === 'detail' ? ' detalizeti ' : ' rezultati ') + today() + '.csv', resultsCSV(kind), 'text/csv;charset=utf-8'); }
