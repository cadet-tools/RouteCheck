const refsValid = () => { try { validateRefs(); return true; } catch { return false; } };
function home() {
    const list = subs.map(assess), avg = list.length ? Math.round(list.reduce((n, r) => n + r.pct, 0) / list.length) : null;
    const lastSub = subs.length, backedUp = workspace.lastBackup && (!lastSub || workspace.lastBackup > Date.now() - 864e5);
    const backupAge = workspace.lastBackup ? Math.floor((Date.now() - workspace.lastBackup) / 864e5) : null;
    const anySubs = Object.values(workspace.tasks).some(r => r.subs?.length);
    const backupNote = !anySubs ? '' : backupAge === null ? `<div class="notice warn"><span>Rezerves kopija vēl nav lejupielādēta. Ja pārlūka dati tiks izdzēsti, rezultāti pazudīs.</span>${btn('Lejupielādēt kopiju', 'backup', '', 'primary sm')}</div>` : backupAge >= 7 ? `<div class="notice warn"><span>Pēdējā rezerves kopija ir ${backupAge} dienas veca.</span>${btn('Lejupielādēt jaunu', 'backup', '', 'primary sm')}</div>` : '';
    const st = publicTask ? `<span class="chip ok">Publicēts</span>` : `<span class="chip">Melnraksts</span>`;
    const cta = publicTask ? btn(icon('qr') + 'Uzdevuma QR', 'page', 'qr', 'primary lg') + btn(icon('scan') + 'Saņemt darbus', 'page', 'transfer', 'lg') : btn('Publicēt uzdevumu', 'publish', '', 'primary lg') + btn('Rediģēt kartīti', 'page', 'editor', 'lg');
    const levels = list.length && ['apguve', 'abi'].includes(cfg.gradeMode) ? ['AP', 'DA', 'NA'].map(l => `<span class="lvl lvl-${l}">${l} ${list.filter(r => levelOf(r.pct) === l).length}</span>`).join(' ') : '';
    const steps = [
        [refsValid(), 'Sagatavo kartīti', 'Pareizās atbildes un pielaides', btn('Kartīte', 'page', 'editor', 'sm')],
        [!!publicTask, 'Publicē uzdevumu', 'Parādi QR uz ekrāna vai izdrukā', publicTask ? btn('Rādīt QR', 'page', 'qr', 'sm') : btn('Publicēt', 'publish', '', 'sm primary')],
        [subs.length > 0, 'Saņem darbus', 'Skenē skolēnu iesnieguma QR pēc kārtas', btn('Saņemt', 'page', 'transfer', 'sm')],
        [!!backedUp && subs.length > 0, 'Saglabā rezultātus', 'CSV failā vai rezerves kopijā', btn('Rezultāti', 'page', 'review', 'sm')],
    ];
    const now = steps.findIndex(s => !s[0]);
    return backupNote +
        `<section class="hero"><div class="row">${st}${cfg.limit ? `<span class="chip">${cfg.limit} min</span>` : ''}${group ? `<span class="chip">${E(group)}</span>` : ''}</div><h1 class="mt-s">${E(title)}</h1><p class="meta">${refs.length} posmi, ${cfg.gradeMode === 'procenti' ? 'vērtējums procentos' : GRADE_MODES.find(m => m[0] === cfg.gradeMode)[1].replace(/^./, c => c.toLowerCase())}</p><div class="actions">${cta}</div></section>` +
        `<div class="stats"><div class="stat"><div class="v">${subs.length}</div><div class="l">saņemti darbi</div></div><div class="stat"><div class="v">${avg === null ? '–' : avg + '%'}</div><div class="l">vidējais rezultāts</div></div><div class="stat"><div class="v">${incidents.length}</div><div class="l">pārkāpumi</div></div>${levels ? `<div class="stat stat-wide"><div class="mark mt-s">${levels}</div><div class="l mt-s">apguves līmeņi</div></div>` : ''}</div>` +
        `<div class="grid2"><section class="card"><h2>Nodarbības gaita</h2><ol class="checklist mt">${steps.map(([d, t, s, b], i) => `<li class="${d ? 'done' : i === now ? 'now' : ''}"><div><b>${t}</b><span>${s}</span></div>${b}</li>`).join('')}</ol></section>` +
        `<section class="card"><div class="section-title"><h2>Pēdējie darbi</h2>${subs.length ? btn('Visi rezultāti', 'page', 'review', 'sm ghost') : ''}</div>${subs.length ? `<table class="results"><tbody>${subs.slice(-6).reverse().map(s => { const i = subs.indexOf(s), r = list[i]; return `<tr data-a="pickGo" data-v="${i}" tabindex="0"><td>${E(s.name)}<div class="muted small">${E(s.group)}</div></td><td class="pct">${r.pct}%</td><td>${markHtml(r.pct)}</td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">Kad noskenēsi pirmo iesniegumu, tas parādīsies šeit.</p>'}</section></div>`;
}
// Kartītes struktūra (posmi, dotie lauki) ir slēgta tikai tad, kad ar šo kodu jau strādā skolēni.
// Ja uzdevums publicēts, bet neviens vēl nav iesniedzis un laiks nav sākts, struktūru var mainīt — QR tiek izveidots no jauna.
const isLocked = () => !!publicTask && (subs.length > 0 || incidents.length > 0 || !!publicTask.start);
function structChange() {
    if (isLocked()) { notice = 'Ar šo kodu jau strādā skolēni, tāpēc posmus mainīt nevar. Spied „Izveidot kopiju” un maini kopiju.'; noticeTone = 'warn'; return false; }
    if (publicTask) { publicTask = null; assignmentLink = ''; notice = 'Kartīte mainīta — uzdevuma QR tiks izveidots no jauna, kad to parādīsi.'; noticeTone = ''; }
    return true;
}
const lockedNote = () => isLocked() ? `<div class="notice warn"><span>Ar šo kodu jau strādā skolēni${publicTask?.start ? ' (laiks sākts)' : ''}. Pareizās atbildes, pielaides un vērtēšanu vari labot — rezultāti pārrēķināsies. Lai mainītu posmu skaitu, izveido kopiju.</span>${btn('Izveidot kopiju', 'dupTask', workspace.activeId, 'sm')}</div>` : '';
const SHORT_LABEL = { from: 'No<small>8 cipari</small>', to: 'Uz<small>8 cipari</small>', angle: 'Leņķis<small>grādi</small>', distance: 'Attālums<small>metri</small>', legend: 'Leģenda', notes: 'Piezīmes', mark: 'Marķējums' };
function editor() {
    const L = isLocked(), filled = refs.some(r => fields.some(([k]) => String(r[k] || '').trim()));
    const tools = L ? '' : `<div class="row mt">${`<div style="max-width:170px"><label for="legCount">Posmu skaits</label><input id="legCount" type="number" inputmode="numeric" min="1" max="30" value="${refs.length}"></div>`}<span class="spacer"></span>${filled ? confirmBtn('Notīrīt atbildes', 'clearCard', 'x', 'Jā, notīrīt visas atbildes') : ''}${filled ? confirmBtn('Ielādēt paraugu', 'sample', 'x', 'Jā, aizstāt ar paraugu') : btn('Ielādēt paraugu', 'sample', 'x', 'sm ghost')}</div>`;
    return header('Maršruta kartīte', 'Ievadi pareizās atbildes. Koordinātes ir 8 cipari vienā laukā.', btn(icon('plus') + 'Jauna kartīte', 'newTask', '', '') + btn(icon(showAnswers ? 'eyeoff' : 'eye') + (showAnswers ? 'Slēpt atbildes' : 'Rādīt atbildes'), 'ansToggle', '', 'ans-toggle') + btn(icon('qr') + 'Rādīt uzdevuma QR', 'showQr', '', 'primary')) + lockedNote() + (showAnswers ? '' : `<p class="ans-note no-print">${icon('eyeoff')}Atbildes aizmiglotas, lai tās neredz uz projektora. Redzams tikai lauks, kuru rediģē.</p>`) +
        `<section class="card"><div><label for="title">Kartītes nosaukums</label><input id="title" value="${E(title)}" maxlength="120" placeholder="piem., Maršruts ap skolu"><p class="hint">Grupu, kas pildīs, norādi, kad rādi uzdevuma QR — vienu kartīti var dot vairākām grupām.</p></div><div class="mt"><label for="insList">Instruktori skolēna izvēlnei <span class="muted">(nav obligāti)</span></label><textarea id="insList" rows="2" maxlength="900" placeholder="Katrs instruktors savā rindā, piem.&#10;J. Eglis&#10;A. Bērziņa" ${settingsLocked() ? 'readonly' : ''}>${E((cfg.instructors || []).join('\n'))}</textarea><p class="hint">${settingsLocked() ? 'Darbs jau sākts — sarakstu var mainīt nākamajai grupai.' : 'Ja saraksts ir, skolēns izvēlas instruktoru no izvēlnes (vai ieraksta citu). Ja tukšs — ieraksta pats. Saraksts tiek atcerēts jauniem uzdevumiem.'}</p></div>${tools}</section>` +
        `<section class="card"><div class="section-title"><h2>Posmi <span class="muted">(${refs.length})</span></h2>${L ? `<span class="muted small">Posmus mainīt nevar — ar šo kodu jau strādā skolēni.</span>` : `<div class="row">${refs.length < 30 ? btn(icon('plus') + 'Pievienot posmu', 'add', '', 'sm add-btn') : ''}</div>`}</div><div class="scroll"><table class="editor"><colgroup><col style="width:86px"><col style="width:120px"><col style="width:120px"><col style="width:86px"><col style="width:96px"><col style="width:170px"><col style="width:130px"><col style="width:90px">${L ? '' : '<col style="width:100px">'}</colgroup><thead><tr><th>Posms</th>${fields.map(([k]) => `<th>${SHORT_LABEL[k]}${gtag(k)}</th>`).join('')}${L ? '' : '<th></th>'}</tr></thead><tbody>${refs.map((r, i) => `<tr><td class="leg">${seg(i)}</td>${fields.map(([k, l]) => `<td data-label="${E(l.replace(' (8 cipari)', '').replace(' (metri)', ', m'))}">${input(k, r[k], `data-ref="${i}" data-k="${k}" aria-label="${E(seg(i) + ', ' + l)}"`)}</td>`).join('')}${L ? '' : `<td class="rowtools"><button class="rt add" data-a="insLeg" data-v="${i}" title="Ievietot posmu aiz šī" aria-label="Ievietot posmu aiz ${E(seg(i))}" ${refs.length >= 30 ? 'disabled' : ''}>${icon('plus')}</button><button class="rt del" data-a="delLeg" data-v="${i}" title="Dzēst šo posmu" aria-label="Dzēst ${E(seg(i))}" ${refs.length <= 1 ? 'disabled' : ''}>${icon('x')}</button></td>`}</tr>`).join('')}</tbody></table></div>` +
        `<p class="hint">Kolonnas virsrakstā pieskaries „vērtē” / „nevērtē”, lai kolonnu ieslēgtu vai izslēgtu. Tukšas šūnas netiek vērtētas. Izmaiņas saglabājas automātiski. Nākamā posma sākuma koordinātes aizpildās no iepriekšējā posma beigām.</p>${L ? '' : `<div class="row mt between">${refs.length < 30 ? btn(icon('plus') + 'Pievienot posmu beigās', 'add', '', 'sm add-btn') : '<span></span>'}${confirmBtn(icon('x') + 'Dzēst visu', 'wipeCard', 'x', 'Jā, dzēst visus posmus un atbildes', 'sm del-btn')}</div>`}</section>`;
}
function number(k, l, v, attr = '', hint = '') { return `<div><label>${l}</label><input type="number" inputmode="decimal" min="0" step="any" ${attr || 'data-cfg="' + k + '"'} value="${E(v)}">${hint ? `<p class="hint">${hint}</p>` : ''}</div>`; }
function gradingCard() {
    const m = cfg.gradeMode || 'apguve', L = cfg.levels || { ap: 80, da: 50 }, G = cfg.grades || defaultGrades(), P = cfg.points || defaultPoints();
    const lv = `<div class="mt"><h3>Apguves līmenis</h3><p class="hint">Ievadi, no cik procentiem sākas katrs līmenis. NA ir viss, kas zem DA.</p><div class="scale mt-s"><div class="band"><div class="band-head"><span class="lvl lvl-AP">AP</span><span>apgūts</span></div><label>no %</label><input type="number" inputmode="numeric" min="0" max="100" data-level="ap" value="${E(L.ap)}"><div class="range">${L.ap}–100 %</div></div><div class="band"><div class="band-head"><span class="lvl lvl-DA">DA</span><span>daļēji apgūts</span></div><label>no %</label><input type="number" inputmode="numeric" min="0" max="100" data-level="da" value="${E(L.da)}"><div class="range">${L.da}–${Math.max(0, L.ap - 1)} %</div></div><div class="band"><div class="band-head"><span class="lvl lvl-NA">NA</span><span>neapgūts</span></div><label>no %</label><input type="number" value="0" readonly aria-label="NA no 0 %"><div class="range">0–${Math.max(0, L.da - 1)} %</div></div></div></div>`;
    const bl = `<div class="mt-l"><h3>10 ballu skala</h3><p class="hint">Minimālais procents katrai ballei.</p><div class="scale mt-s">${G.map((g, i) => `<div class="band"><div class="band-head"><span class="grade">${i + 1}</span><span>balle</span></div><label>no %</label><input type="number" inputmode="numeric" min="0" max="100" data-gradeidx="${i}" value="${E(g)}" ${i === 0 ? 'readonly' : ''}><div class="range">${g}–${i < 9 ? Math.max(+g, +G[i + 1] - 1) : 100} %</div></div>`).join('')}</div></div>`;
    return `<section class="card" id="grading"><h2>Vērtējums</h2><p class="muted">Izvēlies, kā vērtēsi. Var mainīt arī pēc darbu saņemšanas — rezultāti pārrēķināsies.</p><div class="mt" style="max-width:420px"><label for="gradeMode">Vērtēšanas veids</label><select id="gradeMode" data-cfg="gradeMode">${GRADE_MODES.map(([v, l]) => `<option value="${v}" ${m === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>${m === 'apguve' || m === 'abi' ? lv : ''}${m === 'balles' || m === 'abi' ? bl : ''}</section>` +
        `<section class="card"><h2>Punkti</h2><p class="muted">Cik punktu dod katrs vērtējamais lauks katrā posmā. Procentus un vērtējumu rēķina no punktiem.</p><div class="scale mt">${fields.map(([k, l]) => `<div class="band ${graded[k] && !given[k] ? '' : 'off'}"><div class="band-head"><b>${l.replace(' (8 cipari)', '').replace(' (metri)', '')}</b></div><label>punkti</label>${graded[k] && !given[k] ? `<input type="number" inputmode="decimal" min="0" step="0.5" data-points="${k}" value="${E(P[k] ?? 1)}">` : `<input value="–" readonly aria-label="netiek vērtēts">`}<div class="range">${graded[k] && !given[k] ? 'par katru aizpildīto šūnu' : 'netiek vērtēts'}</div></div>`).join('')}</div><div class="grid2 mt"><div><label for="nearCredit">Atbilde pielaidē saņem (% no punktiem)</label><input id="nearCredit" type="number" inputmode="numeric" min="0" max="100" data-cfg="nearCredit" value="${E(cfg.nearCredit ?? 100)}"><p class="hint">100 % — pielaide skaitās kā pareiza atbilde; 50 % — puse punktu.</p></div><div><label>Maksimālie punkti</label><div class="stat" style="padding:8px 0"><div class="v" id="maxPts">${maxPoints()}</div></div></div></div></section>`;
}
function maxPoints() { const P = cfg.points || defaultPoints(); autoGraded(); return round2(refs.reduce((t, r) => t + fields.filter(([k]) => graded[k] && String(r[k] ?? '').trim()).reduce((n, [k]) => n + Math.max(0, +(P[k] ?? 1) || 0), 0), 0)); }
function settings() {
    const r = refs[rowIndex] || refs[0];
    return header('Vērtēšana un laiks', 'Pielaides, punkti, vērtējums un darba laiks') + lockedNote() +
        `<section class="card"><h2>Laiks</h2><div class="grid2 mt"><div><label for="limit">Darba laiks (minūtes)</label><input id="limit" type="number" inputmode="numeric" min="0" max="600" data-cfg="limit" value="${E(cfg.limit || 0)}" ${settingsLocked() ? 'readonly' : ''}><p class="hint">0 — bez laika ierobežojuma.</p></div><div><label for="prep">Sagatavošanās pirms sākuma (minūtes)</label><input id="prep" type="number" inputmode="numeric" min="0" max="60" data-cfg="prep" value="${E(cfg.prep ?? 3)}" ${settingsLocked() ? 'readonly' : ''}><p class="hint">Laiks QR skenēšanai un pamācībai.</p></div></div><p class="hint">Kad sadaļā „Uzdevuma QR” nospied „Sākt laiku”, darbs visiem sākas apaļā minūtē pēc sagatavošanās laika un beidzas vienlaikus pēc pasaules pulksteņa. Kas noskenē vēlāk, tam paliek mazāk laika. Kad laiks beidzas, atbildes vairs nevar mainīt. Bloķējuma laiks skolēnam tiek pieskaitīts. Nākamajai grupai izveido jaunu kodu ar vienu klikšķi.</p></section>` +
        gradingCard() +
        `<section class="card"><h2>Pielaides</h2>` +
        `<h3 class="mt">Koordinātes</h3><div class="grid3 mt-s">${number('x', 'X (± vienības)', cfg.x)}${number('y', 'Y (± vienības)', cfg.y)}</div><p class="hint">Katrai 4 ciparu daļai atsevišķi. Piemērs ar ±2: 02318901 un 02298899 ir pareizi (X −2, Y −2).</p>` +
        `<h3 class="mt-l">Direkcijas leņķis</h3><div class="grid3 mt-s">${number('angle', 'Pielaide (± grādi)', cfg.angle, '', 'Ņem vērā 0°/360° robežu')}</div>` +
        `<h3 class="mt-l">Attālums</h3><p class="hint" style="margin-top:2px">Skolēns mēra ar lineālu kartē un pārrēķina metros dabā. Norādi kartes mērogu un cik milimetrus kartē drīkst kļūdīties.</p>` +
        `<div class="grid3 mt-s"><div><label for="scaleSel">Kartes mērogs</label><select id="scaleSel">${[...BASE_SCALES, ...savedScales()].map(v => `<option value="${v}" ${+cfg.scale === v ? 'selected' : ''}>${scaleLabel(v)}</option>`).join('')}<option value="" ${[...BASE_SCALES, ...savedScales()].includes(+cfg.scale) ? '' : 'selected'}>Cits…</option></select></div>${[...BASE_SCALES, ...savedScales()].includes(+cfg.scale) ? '' : number('scale', 'Mērogs 1 : …', cfg.scale)}${number('mm', 'Pielaide kartē (± mm)', cfg.mm)}</div>` +
        `<div class="scale-box mt"><b id="scaleTxt">${scaleText(cfg.scale)}</b><span>Pielaide: <b id="dTol">±${fmtNum(cfg.mm)} mm kartē = ±${fmtNum(distTol(cfg))} m dabā</b></span></div></section>` +
        `<section class="card"><h2>Pielaide atsevišķam posmam</h2><div class="mt" style="max-width:420px"><select id="rowIndex">${refs.map((r, i) => `<option value="${i}" ${i === rowIndex ? 'selected' : ''}>${i + 1}. ${seg(i)}</option>`).join('')}</select></div><div class="grid3 mt">${[['x', 'X (± vienības)'], ['y', 'Y (± vienības)'], ['angle', 'Leņķis (± °)'], ['mm', 'Attālums kartē (± mm)']].map(([k, l]) => `<div><label>${l}</label><input type="number" inputmode="decimal" min="0" step="any" data-over="${k}" placeholder="${E(cfg[k])}" value="${E(r.over[k] ?? '')}"></div>`).join('')}</div><p class="hint">Tukšs lauks izmanto kopējo pielaidi.</p></section>` +
        `<section class="card"><h2>Lauki</h2><div class="scroll mt"><table><thead><tr><th>Lauks</th><th>Vērtē</th><th>Dot skolēnam aizpildītu</th></tr></thead><tbody>${fields.map(([k, l]) => `<tr><td>${l}</td><td>${gtag(k, true)}</td><td><input type="checkbox" data-given="${k}" ${given[k] ? 'checked' : ''} ${isLocked() ? 'disabled' : ''} aria-label="Dot: ${E(l)}"></td></tr>`).join('')}</tbody></table></div><p class="hint">Vērtē tos laukus, kuriem kartītē ievadīta pareizā atbilde. Dotais lauks tiek ievietots uzdevuma QR, un skolēns to redz jau aizpildītu.</p></section>` +
        (settingsLocked() ? `<div class="notice warn"><span>Laiks ir sākts vai saņemti darbi, tāpēc godīgas izpildes, signāla, atkārtojuma un laika iestatījumus mainīt vairs nevar — skolēniem jau ir šī QR versija. Lai mainītu, izveido kopiju (vai „Nākamā grupa”).</span>${btn('Izveidot kopiju', 'dupTask', workspace.activeId, 'sm')}</div>` : publicTask ? `<p class="hint">Uzdevums ir publicēts, bet vēl neviens nav sācis: izmaiņas zemāk tiks ievietotas QR automātiski.</p>` : '') +
        `<section class="card"><h2>Pamācība skolēnam</h2><label class="check mt"><input type="checkbox" data-cfg="coordReview" ${cfg.coordReview !== false ? 'checked' : ''} ${settingsLocked() ? 'disabled' : ''}><span>Rādīt koordinātu atkārtojumu pirms darba: 4, 6 un 8 ciparu koordinātes un objekta noteikšanas punkts. Katram skolēnam savi nejauši vingrinājumi, kas jāatrisina pareizi.</span></label></section>` +
        `<section class="card"><h2>Godīga izpilde</h2><label class="check mt"><input type="checkbox" data-cfg="strict" ${cfg.strict ? 'checked' : ''} ${settingsLocked() ? 'disabled' : ''}><span>Ieslēgt aizsardzību: ūdenszīme ar skolēna vārdu, satura paslēpšana, kad lapa nav aktīva, kopēšanas, ielīmēšanas un drukāšanas bloķēšana.</span></label><label class="check mt"><input type="checkbox" data-cfg="alarm" ${cfg.alarm !== false ? 'checked' : ''} ${settingsLocked() || !cfg.strict ? 'disabled' : ''}><span>Skaņas signāls apturētam darbam: skolēna telefons atskaņo trauksmi un pēc tam maigus pīkstienus, līdz tu darbu atbloķē (Android arī vibrē). Skolēns par to iepriekš netiek brīdināts. Ja telefons pilnībā noklusināts, skaņa var neskanēt.</span></label><div class="grid2 mt"><div><label for="leaveLimit">Atļautās iziešanas no darba lapas</label><input id="leaveLimit" type="number" inputmode="numeric" min="0" max="20" data-cfg="leaveLimit" value="${E(cfg.leaveLimit ?? 3)}" ${settingsLocked() || !cfg.strict ? 'readonly' : ''}><p class="hint">Pēc šīs reizes darbs tiek apturēts; 0 — iziešanu neskaita. Skolēns pēc katras iziešanas redz brīdinājumu. Iziešana īsāka par 1 sekundi netiek skaitīta, un ekrāns darba laikā netiek izslēgts. Arī ienākošs zvans skaitās kā iziešana — tad atļauj turpināt ar QR.</p></div></div><p class="hint">Pirmais konstatētais kopēšanas, ielīmēšanas, drukāšanas vai ekrānuzņēmuma taustiņa mēģinājums uzreiz aptur darbu, un skolēnam jāvēršas pie tevis. Telefona ekrānuzņēmumu tīmekļa lapa bloķēt nevar — ūdenszīme ļauj noskaidrot, kura skolēna darbs redzams attēlā.</p></section>`;
}
function confirmBtn(label, action, v, confirmLabel, cls = 'sm') { const key = action + ':' + v; return confirmAction === key ? btn(confirmLabel, action, v, 'danger ' + cls) + btn('Atcelt', 'cancelConfirm', '', cls + ' ghost') : btn(label, 'ask', key, cls + ' ghost'); }
// Uzdevumu filtrs: grupa, instruktors (no saraksta vai saņemtajiem darbiem), nosaukums.
let tf = { g: '', i: '', q: '' };
const taskIns = r => new Set([...(r.cfg?.instructors || []), ...(r.subs || []).map(x => (x.ins || '').trim()).filter(Boolean)]);
function taskMatch(r) {
    if (tf.g && (r.group || '').trim() !== tf.g) return false;
    if (tf.i && !taskIns(r).has(tf.i)) return false;
    if (tf.q && !(r.title || '').toLocaleLowerCase('lv').includes(tf.q.toLocaleLowerCase('lv'))) return false;
    return true;
}
function taskFilterBar() {
    const all = sortedTasks(); if (all.length < 2) return '';
    const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'lv'));
    const groups = uniq(all.map(r => (r.group || '').trim()).filter(Boolean)), ins = uniq(all.flatMap(r => [...taskIns(r)]));
    const sel = (id, k, label, first, opts) => `<div><label for="${id}">${label}</label><select id="${id}" data-tf="${k}"><option value="">${first}</option>${opts.map(o => `<option ${o === tf[k] ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></div>`;
    const n = all.filter(taskMatch).length, on = tf.g || tf.i || tf.q;
    return `<div class="filter-row mb">${sel('tfG', 'g', 'Grupa', 'Visas grupas', groups)}${ins.length ? sel('tfI', 'i', 'Instruktors', 'Visi instruktori', ins) : ''}<div><label for="tfQ">Meklēt uzdevumu</label><input id="tfQ" type="search" value="${E(tf.q)}" placeholder="Nosaukums" autocomplete="off"></div></div>${on ? `<div class="row mb"><span class="muted">Rāda ${n} no ${all.length}</span><span class="spacer"></span>${btn('Notīrīt filtrus', 'tfClear', '', 'sm ghost')}</div>` : ''}`;
}
function tasksPage() {
    return header('Visi uzdevumi', 'Katram uzdevumam savas atbildes, atslēgas un rezultāti', btn(icon('plus') + 'Jauna kartīte', 'newTask', '', 'primary')) +
        taskFilterBar() + `<div class="tasklist">${(sortedTasks().filter(taskMatch).length ? '' : '<p class="muted">Neviens uzdevums neatbilst filtram.</p>')}${sortedTasks().filter(taskMatch).map(r => { const on = r.id === workspace.activeId; return `<div class="taskrow ${on ? 'on' : ''}"><div><h3>${E(r.title)}</h3><div class="meta">${[r.group, r.refs.length + ' posmi', r.published ? 'publicēts' : 'melnraksts', (r.subs || []).length + ' darbi', (r.incidents || []).length ? r.incidents.length + ' pārkāpumi' : ''].filter(Boolean).map(E).join(', ')}</div></div><div class="row">${on ? '<span class="chip ok">Atvērts</span>' : btn('Atvērt', 'openTask', r.id, 'sm primary')}${btn('Kopēt', 'dupTask', r.id, 'sm')}${confirmBtn('Dzēst', 'delTask', r.id, 'Dzēst neatgriezeniski')}</div></div>`; }).join('')}</div>` +
        `<p class="note">Dzēšot uzdevumu, tiek dzēsti arī tā rezultāti un atslēga, un šī uzdevuma iesniegumus vairs nevarēs atšifrēt. Pirms dzēšanas lejupielādē rezultātus vai rezerves kopiju.</p>`;
}
function dataPage() {
    if (relay.on && relay.kind === 'hand' && handOut) return relayView() + `<div class="row mt" style="justify-content:center">${btn('Lejupielādēt failu', 'handFile', '', 'sm')}</div>`;
    const n = Object.values(workspace.tasks).reduce((a, r) => a + (r.subs?.length || 0), 0);
    return header('Dati un rezerves kopija', 'Viss glabājas tikai šajā pārlūkā') + handCards() +
        `<section class="card"><h2>Rezerves kopija</h2><p class="muted">Fails satur visus uzdevumus, atslēgas un rezultātus: ${Object.keys(workspace.tasks).length} uzdevumi, ${n} darbi, ~${storageSize()} KB. Ar to var atjaunot datus vai pārnest darba vidi uz citu datoru vai telefonu.</p><div class="row mt">${btn('Lejupielādēt kopiju', 'backup', '', 'primary')}${btn('Ielādēt kopiju', 'restore')}</div><input id="backupFile" type="file" accept=".json,application/json" hidden><p class="hint">${workspace.lastBackup ? 'Pēdējā kopija: ' + E(new Date(workspace.lastBackup).toLocaleString('lv-LV')) : 'Kopija vēl nav lejupielādēta.'} Glabā failu drošā vietā — ar to var atšifrēt skolēnu iesniegumus.</p></section>` +
        `<section class="card"><h2>Publiskā adrese</h2><p class="muted">Adrese, kas tiek ievietota uzdevuma QR. Parasti tā tiek noteikta automātiski.</p><div class="mt"><input id="base" value="${E(base)}" placeholder="https://cadet-tools.github.io/RouteCheck/"></div></section>` +
        `<section class="card"><h2>Notīrīt šo ierīci</h2><p class="muted">Dzēš visus uzdevumus, atslēgas un rezultātus no šī pārlūka, piemēram, pirms atstāj kopīgu datoru.</p><div class="row mt">${confirmBtn('Dzēst visus datus', 'wipe', 'all', 'Jā, dzēst visu', '')}</div></section>`;
}
function aboutPage() {
    return header('Par rīku', 'RouteCheck — digitālā maršruta kartīte') +
        `<section class="card about"><a href="${APP.url}" target="_blank" rel="noopener" class="about-logo" aria-label="${APP.developer}"><i class="cadet-mark lg" role="img" aria-label="${APP.developer}"></i></a><p class="lead">Instruktors izveido maršruta kartīti ar pareizajām atbildēm, skolēni to aizpilda savā telefonā, un darbi tiek saņemti un novērtēti ar QR kodiem — bez konta, servera un instalēšanas.</p><dl class="mt"><dt>Versija</dt><dd>${VERSION}</dd><dt>Izstrādātājs</dt><dd><a href="${APP.url}" target="_blank" rel="noopener">${APP.developer}</a></dd></dl><div class="row mt">${btn('Atvērt instrukciju', 'page', 'help', 'primary sm')}</div></section>` +
        `<section class="card"><h2>Dati un drošība</h2><ul class="mt-s"><li>Uzdevumi, atslēgas un rezultāti glabājas tikai šajā pārlūkā. Serverī nekas netiek sūtīts.</li><li>Skolēna iesniegums ir šifrēts; to var atvērt tikai ierīce, kurā uzdevums izveidots.</li><li>Uzdevuma QR nesatur pareizās atbildes.</li><li>Laiks grupai tiek ņemts no servera pulksteņa, nevis no telefoniem.</li><li>Godīgas izpildes aizsardzība attur no krāpšanās, bet tīmekļa lapa nevar pilnībā bloķēt telefona ekrānuzņēmumus vai otru ierīci. Reģistrētos notikumus izvērtē instruktors.</li></ul></section>`;
}
// Instrukcija instruktoram pašā rīkā. Soļi ir patiesa secība, tāpēc numurēti.
function helpPage() {
    const sec = (t, items, ordered = true) => `<section class="card"><h2>${t}</h2><${ordered ? 'ol' : 'ul'} class="guide mt-s">${items.map(x => `<li>${x}</li>`).join('')}</${ordered ? 'ol' : 'ul'}></section>`;
    const go = (p, l) => btn(l, 'page', p, 'sm ghost');
    return header('Instrukcija', 'Kā novadīt nodarbību ar RouteCheck') +
        sec('Pirms nodarbības', [
            `<b>Izveido kartīti.</b> Augšā „+ Jauna kartīte”, ieraksti nosaukumu. Grupu norādīsi, kad rādīsi QR. ${go('tasks', 'Visi uzdevumi')}`,
            `<b>Ievadi pareizās atbildes.</b> Koordinātes — 8 cipari vienā laukā (piem., 02318901), leņķi grādos, attālumu metros. Posmus pievieno ar „+ Pievienot posmu”, katrā rindā ir zaļais „+” (ievietot aiz) un sarkanais „×” (dzēst). Atbildes aizmiglotas projektora dēļ — „Rādīt atbildes” tās parāda. ${go('editor', 'Maršruta kartīte')}`,
            `<b>Iestati vērtēšanu un laiku:</b> darba laiks un sagatavošanās laiks, vērtējums (AP/DA/NA, balles vai abi) ar savām procentu robežām, punkti katram laukam, pielaides, atļautās iziešanas no lapas, koordinātu atkārtojums pamācībā (ieslēgt vai izslēgt). ${go('settings', 'Vērtēšana un laiks')}`,
            `<b>Pārbaudi kā skolēns.</b> Skolēna skatā vari aizpildīt testa darbu un uzreiz redzēt testa rezultātu. ${go('student', 'Skolēna skats')}`,
            `<b>Rādi uzdevuma QR.</b> Ieraksti, kas pildīs (kurss vai grupa). Posmus var mainīt, kamēr neviens nav iesniedzis darbu un laiks nav sākts; pēc tam — atbildes, pielaides un vērtēšanu var, posmu skaitu ne (izveido kopiju).`]) +
        sec('Nodarbībā', [
            `<b>Uzdevuma QR → Sākt laiku.</b> Darbs visiem sāksies apaļā minūtē pēc sagatavošanās laika un beigsies vienlaikus. Rādi QR pilnā ekrānā uz projektora. ${go('qr', 'Uzdevuma QR')}`,
            `<b>Skolēni noskenē QR</b>, iziet pamācību un ieraksta vārdu. Sākuma brīdī kartīte atveras visiem. Kas noskenē vēlāk, tam paliek mazāk laika.`,
            `<b>Saņem darbus.</b> Ieslēdz kameru, un skolēni pēc kārtas parāda iesnieguma QR. Katrs darbs uzreiz parādās sarakstā ar rezultātu. ${go('transfer', 'Saņemt darbus')}`,
            `<b>Nākamā grupa:</b> Uzdevuma QR lapā ieraksti grupas nosaukumu un spied „Izveidot kodu nākamajai grupai”. Jauns kods, jauns laiks, atsevišķi rezultāti.`]) +
        sec('Ja darbs tiek apturēts', [
            `Kopēšana, ielīmēšana, drukāšana, ekrānuzņēmuma taustiņš datorā vai pārāk daudz iziešanu no lapas aptur skolēna darbu. Skolēna telefons atskaņo trauksmes signālu un pēc tam maigus pīkstienus, līdz tu darbu atbloķē — tā apturētu darbu var sadzirdēt klasē.`,
            `Noskenē skolēna incidenta QR tāpat kā iesniegumu, atver ${go('incidents', 'Pārkāpumi')} un izvērtē situāciju.`,
            `Ja atļauj turpināt, spied „Atļaut turpināt” un parādi QR skolēnam. Atbildes saglabājas, bloķējuma laiks tiek pieskaitīts.`]) +
        sec('Pēc nodarbības', [
            `<b>Rezultāti:</b> punkti, procenti, vērtējums, darba laiks, iziešanas un pārkāpumi. Lejupielādē CSV (atveras Excel) vai drukā. ${go('review', 'Rezultāti')}`,
            `<b>Rezerves kopija:</b> lejupielādē pēc katras nodarbības. Ar to var atjaunot datus vai pārnest uz citu datoru. ${go('data', 'Dati un kopija')}`]) +
        sec('Svarīgi zināt', [
            `Dati glabājas tikai šajā pārlūkā. Pārlūka datu dzēšana, privātais režīms vai cits dators — un datu tur nebūs. Tāpēc rezerves kopija.`,
            `Rezerves kopijas fails satur atslēgas un skolēnu rezultātus — glabā to drošā vietā.`,
            `Telefona ekrānuzņēmumu neviena tīmekļa lapa nobloķēt nevar. Ūdenszīme ar skolēna vārdu un darba kodu ļauj noskaidrot, kura darbs redzams attēlā.`,
            `Kopīgā datorā beigās: Dati un kopija → Dzēst visus datus.`], false);
}
function menuPage() { return header('Izvēlne') + NAV().map(([g, items]) => `<section class="card"><h2>${g}</h2><div class="stack mt-s">${items.map(navButton).join('')}</div></section>`).join('') + `<section class="card"><h2>Tēma</h2><div class="row mt-s">${btn(icon(themePref() === 'auto' ? 'auto' : themePref() === 'light' ? 'sun' : 'moon') + { auto: 'Pēc ierīces', light: 'Gaiša', dark: 'Tumša' }[themePref()], 'theme')}</div></section>`; }

// Pārnešana starp ierīcēm (dators → telefons): sūtīšana un saņemšana.
function handCards() {
    const got = handIn.parts.filter(Boolean).length, ready = handIn.n && got === handIn.n;
    const recv = ready ? `<div class="hand-open mt"><label for="handPin">Kods no datora ekrāna (6 cipari)</label><div class="row"><input id="handPin" class="mono" inputmode="numeric" maxlength="7" autocomplete="one-time-code" placeholder="000 000" style="max-width:180px;font-size:22px;letter-spacing:3px">${btn('Atvērt', 'handOpen', '', 'primary')}${btn('Atcelt', 'handReset', '', 'ghost')}</div></div>`
        : `<div class="row mt">${btn(icon('scan') + (scanStop ? 'Apturēt kameru' : 'Skenēt no datora'), 'handScan', '', 'primary')}${btn('Ielādēt failu', 'handLoad', '', '')}</div><input id="handFileIn" type="file" accept=".json,application/json" hidden><div id="handBox" class="scan-view mt" hidden></div><p class="hint" id="handProg">${handIn.n ? `Saņemtas ${got} no ${handIn.n} daļām — turi kameru pret datora ekrānu.` : 'Datorā: „Dati un kopija” → „Rādīt QR telefonam”.'}</p>`;
    const send = `<section class="card"><h2>Pārnest uz telefonu</h2><p class="muted">Pārnes atvērto uzdevumu „${E(title)}” ar atslēgām, pareizajām atbildēm un saņemtajiem darbiem uz telefonu vai citu ierīci — lai tur varētu turpināt darbu (saņemt, vērtēt, atbloķēt). Dati ir šifrēti ar vienreizēju kodu.</p><div class="row mt">${btn(icon('qr') + 'Rādīt QR telefonam', 'handStart', '', 'primary')}${btn('Lejupielādēt failu', 'handFile', '', '')}</div><p class="hint">Dari to, kad skolēni neredz ekrānu: QR kopā ar kodu ļauj atvērt pareizās atbildes.</p></section>`;
    const get = `<section class="card"><h2>Saņemt no datora</h2><p class="muted">Šajā ierīcē saņem uzdevumu no datora. Esošie dati netiek dzēsti — tas pats uzdevums tiek apvienots.</p>${recv}</section>`;
    // Telefonā vispirms saņemšana, datorā — sūtīšana.
    const phone = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
    return phone || handIn.n ? get + send : send + get;
}
async function startHandScan() {
    if (scanStop) { stopScan(); render(); return; }
    const box = $('handBox'); if (box) box.hidden = false;
    try { scanStop = await startScanner(box, async v => {
        const r = takeHandPart(v); if (!r) { beep(false); return; }
        const p = $('handProg'); if (p) p.textContent = `Saņemtas ${r.got} no ${r.n} daļām — turi kameru pret datora ekrānu.`;
        if (r.done) { beep(true); stopScan(); notice = 'Visas daļas saņemtas. Ieraksti kodu no datora ekrāna.'; render(); setTimeout(() => $('handPin')?.focus(), 50); }
    }, { continuous: true, onEnd: () => { scanStop = null; const p = $('handProg'); if (p) p.textContent = 'Kamera tika apturēta. Spied „Skenēt no datora” vēlreiz.'; const b = document.querySelector('[data-a=handScan]'); if (b) b.innerHTML = icon('scan') + 'Skenēt no datora'; } });
    } catch (e) { notice = e.message || 'Kamera nav pieejama.'; noticeTone = 'bad'; render(); return; }
    // Nedrīkst izsaukt render(): tas aizver kameru. Tikai pogas teksts un skata lauks.
    const b = document.querySelector('[data-a=handScan]'); if (b) b.innerHTML = icon('scan') + 'Apturēt kameru';
}

// Kolonnas vērtēšanas slēdzis: vērtē, ja ieslēgts un ir ievadītas pareizās atbildes.
function gtag(k, wide = false) {
    if (given[k]) return `<span class="gtag given" data-gcol="${k}">dots</span>`;
    const off = !!cfg.gradeOff?.[k], has = refs.some(r => String(r?.[k] ?? '').trim()), lock = settingsLocked();
    const label = off ? 'nevērtē' : 'vērtē';
    const tip = lock ? 'Darbs jau sākts — mainīt nevar' : off ? 'Pieskaries, lai vērtētu šo kolonnu' : has ? 'Pieskaries, lai šo kolonnu nevērtētu' : 'Vērtēs, kad ievadīsi pareizās atbildes. Pieskaries, lai nevērtētu';
    return `<button type="button" class="gtag ${off ? 'off' : has ? 'on' : 'wait'}${wide ? ' wide' : ''}" data-a="gradeToggle" data-v="${k}" data-gcol="${k}" title="${tip}" aria-pressed="${off ? 'false' : 'true'}" ${lock ? 'disabled' : ''}><span class="gdot"></span>${label}</button>`;
}

// Pareizo atbilžu aizmiglošana redaktorā (ekrāns var būt dublēts uz projektora).
// Pēc noklusējuma aizmiglots; „Rādīt atbildes” atklāj uz 2 minūtēm.
let showAnswers = false, showAnsTimer = null;
function toggleAnswers() {
    showAnswers = !showAnswers; clearTimeout(showAnsTimer);
    if (showAnswers) showAnsTimer = setTimeout(() => { showAnswers = false; if (page === 'editor') render(); }, 120000);
}

// ---------- Skolēna skats: simulēta ierīce ----------
// Iekšā īsta skolēna lapa (iframe ar ?preview=1) dabiskajā izmērā, samazināta, lai ietilpst ekrānā.
let previewDevice = 'phone';
const DEVICES = { phone: { w: 390, h: 844, label: 'Telefons', note: 'iPhone, 390 × 844' }, desktop: { w: 1280, h: 800, label: 'Dators', note: 'Dators, 1280 × 800' } };
function devicePage() {
    const d = DEVICES[previewDevice], src = `${location.pathname}?preview=1&d=${previewDevice}&t=${Date.now()}`;
    const tog = Object.entries(DEVICES).map(([k, v]) => `<button type="button" class="${previewDevice === k ? 'on' : ''}" data-a="device" data-v="${k}" aria-pressed="${previewDevice === k}">${icon(k === 'phone' ? 'phone' : 'monitor')}${v.label}</button>`).join('');
    const chrome = previewDevice === 'phone'
        ? `<div class="dev-status"><b>9:41</b><span class="dev-island"></span><span>5G ▮▮▮</span></div><div class="dev-url">🔒 ${E(location.host || 'cadet-tools.github.io')}</div>`
        : `<div class="dev-bar"><span class="dots"><i></i><i></i><i></i></span><div class="dev-url">🔒 ${E((location.host || 'cadet-tools.github.io') + location.pathname)}#task=…</div></div>`;
    return header('Skolēna skats', 'Tieši tā, kā skolēns redz uzdevumu savā ierīcē. Vari iziet pamācību, aizpildīt un iesniegt testa darbu.',
        `<div class="dev-toggle" role="group" aria-label="Ierīce">${tog}</div>` + btn(icon('refresh') + 'Sākt no jauna', 'deviceReload', '', '')) +
        `<p class="hint dev-hint">${d.note}. Testa darbs netiek saglabāts un iziešanas no lapas šeit netiek skaitītas. ${publicTask ? '' : 'Uzdevums vēl nav publicēts — skolēni to redzēs pēc QR parādīšanas.'}</p>` +
        `<div class="dev-stage" id="devStage"><div class="device ${previewDevice}" id="devBox" style="--dw:${d.w}px;--dh:${d.h}px"><div class="dev-screen">${chrome}<div class="dev-view"><iframe id="devFrame" src="${src}" title="Skolēna skats: ${d.label}" style="width:${d.w}px;height:${d.h - (previewDevice === 'phone' ? 98 : 44)}px"></iframe></div></div></div></div>`;
}
// Mērogo ierīci, lai tā ietilpst pieejamajā platumā un ekrāna augstumā.
function fitDevice() {
    const st = document.getElementById?.('devStage'), box = document.getElementById?.('devBox'); if (!st?.getBoundingClientRect || !box?.style || typeof innerHeight === 'undefined') return;
    const d = DEVICES[previewDevice], pad = previewDevice === 'phone' ? 28 : 16, W = d.w + pad, H = d.h + pad + (previewDevice === 'desktop' ? 0 : 0);
    const top = st.getBoundingClientRect().top, availH = Math.max(420, innerHeight - Math.max(top, 80) - 24), availW = st.clientWidth;
    const k = Math.min(1, availW / W, previewDevice === 'phone' ? availH / H : 1);
    box.style.transform = `scale(${k})`; st.style.height = Math.ceil(H * k) + 'px';
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => fitDevice());
