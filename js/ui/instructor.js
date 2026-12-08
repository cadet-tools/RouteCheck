const refsValid = () => { try { validateRefs(); return true; } catch { return false; } };
function home() {
    const list = subs.map(assess), avg = list.length ? Math.round(list.reduce((n, r) => n + r.pct, 0) / list.length) : null;
    const lastSub = subs.length, backedUp = workspace.lastBackup && (!lastSub || workspace.lastBackup > Date.now() - 864e5);
    const backupAge = workspace.lastBackup ? Math.floor((Date.now() - workspace.lastBackup) / 864e5) : null;
    const anySubs = Object.values(workspace.tasks).some(r => r.subs?.length);
    const backupNote = !anySubs ? '' : backupAge === null ? `<div class="notice warn"><span>Rezerves kopija vēl nav lejupielādēta. Ja pārlūka dati tiks izdzēsti, rezultāti pazudīs.</span>${btn('Lejupielādēt kopiju', 'backup', '', 'primary sm')}</div>` : backupAge >= 7 ? `<div class="notice warn"><span>Pēdējā rezerves kopija ir ${backupAge} dienas veca.</span>${btn('Lejupielādēt jaunu', 'backup', '', 'primary sm')}</div>` : '';
    const st = publicTask ? `<span class="chip ok">Publicēts</span>` : `<span class="chip">Melnraksts</span>`;
    const cta = publicTask ? btn(icon('qr') + 'Uzdevuma QR', 'page', 'qr', 'primary lg') + btn(icon('scan') + 'Saņemt darbus', 'page', 'transfer', 'lg') : btn('Publicēt uzdevumu', 'publish', '', 'primary lg') + btn('Rediģēt kartīti', 'page', 'editor', 'lg');
    const levels = list.length && gradingUsesLevels() ? ['AP', 'DA', 'NA'].map(l => `<span class="lvl lvl-${l}">${l} ${list.filter(r => levelOf(r.pct) === l).length}</span>`).join(' ') : '';
    const grades = list.length && gradingUsesGrades() ? gradeDistribution(list) : '';
    const steps = [
        [refsValid(), 'Sagatavo kartīti', 'Pareizās atbildes un pielaides', btn('Kartīte', 'page', 'editor', 'sm')],
        [!!publicTask, 'Publicē uzdevumu', 'Parādi QR uz ekrāna vai izdrukā', publicTask ? btn('Rādīt QR', 'page', 'qr', 'sm') : btn('Publicēt', 'publish', '', 'sm primary')],
        [subs.length > 0, 'Saņem darbus', 'Skenē skolēnu iesnieguma QR pēc kārtas', btn('Saņemt', 'page', 'transfer', 'sm')],
        [!!backedUp && subs.length > 0, 'Saglabā rezultātus', 'CSV failā vai rezerves kopijā', btn('Rezultāti', 'page', 'review', 'sm')],
    ];
    const now = steps.findIndex(s => !s[0]);
    return backupNote +
        `<section class="hero"><div class="row">${st}${cfg.limit ? `<span class="chip">${cfg.limit} min</span>` : ''}${[group, school].filter(Boolean).map(value => `<span class="chip">${E(value)}</span>`).join('')}</div><h1 class="mt-s">${E(title)}</h1><p class="meta">${refs.length} posmi, ${cfg.gradeMode === 'procenti' ? 'vērtējums procentos' : gradeModeLabel().replace(/^./, c => c.toLowerCase())}</p><div class="actions">${cta}</div></section>` +
        `<div class="stats"><div class="stat"><div class="v">${subs.length}</div><div class="l">saņemti darbi</div></div><div class="stat"><div class="v">${avg === null ? '–' : avg + '%'}</div><div class="l">vidējais rezultāts</div></div><div class="stat"><div class="v">${incidents.length}</div><div class="l">pārkāpumi</div></div>${levels ? `<div class="stat stat-wide"><div class="mark mt-s">${levels}</div><div class="l mt-s">apguves līmeņi</div></div>` : ''}${grades ? `<div class="stat stat-wide">${grades}<div class="l mt-s">10 ballu sadalījums</div></div>` : ''}</div>` +
        `<div class="grid2"><section class="card"><h2>Nodarbības gaita</h2><ol class="checklist mt">${steps.map(([d, t, s, b], i) => `<li class="${d ? 'done' : i === now ? 'now' : ''}"><div><b>${t}</b><span>${s}</span></div>${b}</li>`).join('')}</ol></section>` +
        `<section class="card"><div class="section-title"><h2>Pēdējie darbi</h2>${subs.length ? btn('Visi rezultāti', 'page', 'review', 'sm ghost') : ''}</div>${subs.length ? `<table class="results"><tbody>${subs.slice(-6).reverse().map(s => { const i = subs.indexOf(s), r = list[i]; return `<tr data-a="pickGo" data-v="${i}" tabindex="0"><td>${E(s.name)}<div class="muted small">${E(s.group)}</div></td><td class="pct">${r.pct}%</td><td>${markHtml(r.pct)}</td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">Kad noskenēsi pirmo iesniegumu, tas parādīsies šeit.</p>'}</section></div>`;
}
function gradeDistribution(list) {
    const counts = Array(11).fill(0);
    for (const result of list) counts[gradeOf(result.pct)]++;
    const rows = counts.map((count, grade) => count ? `<li><b>${grade}</b> <span>× ${count}</span></li>` : '').join('');
    return `<ul class="grade-distribution" aria-label="Balles un darbu skaits">${rows}</ul>`;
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
const SHORT_LABEL = { from: 'No<small>8 cipari</small>', to: 'Uz<small>8 cipari</small>', angle: 'Dir. ∢<small>grādi</small>', distance: 'Attālums<small>metri</small>', legend: 'Leģenda<small>objekts</small>', notes: 'Piezīmes<small>orientieris</small>', mark: 'Marķējums<small>kods</small>' };
let editorTable = false;
try { editorTable = localStorage.getItem('routecheck:editor-layout') === 'table'; } catch { }
function editor() {
    const L = isLocked(), filled = refs.some(r => fields.some(([k]) => String(r[k] || '').trim()));
    const layout = `<div class="editor-layout" role="group" aria-label="Posmu izkārtojums">
        <button type="button" class="${editorTable ? '' : 'primary'}" data-a="editorLayout" data-v="legs" aria-pressed="${!editorTable}">Pa posmiem</button>
        <button type="button" class="${editorTable ? 'primary' : ''}" data-a="editorLayout" data-v="table" aria-pressed="${editorTable}">Tabula</button>
    </div>`;
    const tools = L ? '' : `<div class="row mt">${`<div style="max-width:170px"><label for="legCount">Posmu skaits</label><input id="legCount" type="number" inputmode="numeric" min="1" max="30" value="${refs.length}"></div>`}<div style="max-width:230px"><label for="ptMode">Punktu nosaukumi</label><select id="ptMode">${PT_MODES.map(([k, l]) => `<option value="${k}" ${(cfg.ptMode || 'kp') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>${cfg.ptMode === 'custom' ? `<div style="flex:1;min-width:220px"><label for="ptCustom">Nosaukumi pēc kārtas (${refs.length + 1}), atdala ar komatu</label><input id="ptCustom" value="${E(cfg.ptCustom || '')}" maxlength="400" placeholder="${E(ptGen('kp', refs.length).join(', '))}" autocomplete="off"></div>` : ''}<span class="spacer"></span>${filled ? confirmBtn('Notīrīt atbildes', 'clearCard', 'x', 'Jā, notīrīt visas atbildes') : ''}${filled ? confirmBtn('Ielādēt paraugu', 'sample', 'x', 'Jā, aizstāt ar paraugu') : btn('Ielādēt paraugu', 'sample', 'x', 'sm ghost')}</div>`;
    return header('Maršruta kartīte', 'Ievadi pareizās atbildes. Koordinātes ir 8 cipari vienā laukā.', btn(icon('plus') + 'Jauna kartīte', 'newTask', '', '') + btn(icon(showAnswers ? 'eyeoff' : 'eye') + (showAnswers ? 'Slēpt atbildes' : 'Rādīt atbildes'), 'ansToggle', '', 'ans-toggle') + btn(icon('qr') + 'Rādīt uzdevuma QR', 'showQr', '', 'primary')) + lockedNote() + (showAnswers ? '' : `<p class="ans-note no-print">${icon('eyeoff')}Atbildes aizmiglotas, lai tās neredz uz projektora un ekrānuzņēmumā. Pieskaries laukam (ar aci), lai redzētu un labotu tā saturu.</p>`) +
        `<section class="card"><div><label for="title">Kartītes nosaukums</label><input id="title" value="${E(title)}" maxlength="120" placeholder="piem., Maršruts ap skolu"></div>${taskGroupField(true)}<div class="mt">${insEditor('card')}</div>${tools}</section>` +
        `<section class="card"><div class="section-title"><h2>Posmi <span class="muted">(${refs.length})</span></h2>${L ? `<span class="muted small">Posmus mainīt nevar — ar šo kodu jau strādā skolēni.</span>` : `<div class="row">${refs.length < 30 ? btn(icon('plus') + 'Pievienot posmu', 'add', '', 'sm add-btn') : ''}</div>`}</div>${layout}<div class="scroll editor-scroll"${editorTable ? ' tabindex="0" role="region" aria-label="Posmu tabula"' : ''}><table class="editor${editorTable ? ' editor-table' : ''}"><colgroup><col style="width:10%"><col style="width:14%"><col style="width:14%"><col style="width:9%"><col style="width:9%"><col style="width:16%"><col style="width:11%"><col style="width:10%">${L ? '' : '<col style="width:112px">'}</colgroup><thead><tr><th><span class="eh-l">Posms</span></th>${fields.map(([k]) => `<th><span class="eh-l">${SHORT_LABEL[k]}</span>${gtag(k)}</th>`).join('')}${L ? '' : '<th class="eh-tools"><span class="eh-l">Rinda<small>ievietot / dzēst</small></span></th>'}</tr></thead><tbody>${refs.map((r, i) => `<tr><td class="leg" data-seg="${i}">${seg(i)}</td>${fields.map(([k, l]) => `<td data-label="${E(l.replace(' (8 cipari)', '').replace(' (metri)', ', m'))}">${input(k, r[k], `data-ref="${i}" data-k="${k}" aria-label="${E(seg(i) + ', ' + l)}"`)}</td>`).join('')}${L ? '' : `<td class="rowtools"><button class="rt add" data-a="insLeg" data-v="${i}" data-tooltip="Ievietot posmu aiz šī" aria-label="Ievietot posmu aiz ${E(seg(i))}" ${refs.length >= 30 ? 'disabled' : ''}>${icon('plus')}</button><button class="rt del" data-a="delLeg" data-v="${i}" data-tooltip="Dzēst šo posmu" aria-label="Dzēst ${E(seg(i))}" ${refs.length <= 1 ? 'disabled' : ''}>${icon('x')}</button></td>`}</tr>`).join('')}</tbody></table></div>` +
        `<p class="hint">${editorTable ? '<span class="editor-swipe">Velc tabulu uz sāniem, lai redzētu visas kolonnas. </span>' : ''}Ar „vērtē” / „nevērtē” vari ieslēgt vai izslēgt attiecīgā lauka vērtēšanu. Tukšas šūnas netiek vērtētas. Izmaiņas saglabājas automātiski. Nākamā posma sākuma koordinātes aizpildās no iepriekšējā posma beigām.</p>${L ? '' : `<div class="row mt between">${refs.length < 30 ? btn(icon('plus') + 'Pievienot posmu beigās', 'add', '', 'sm add-btn') : '<span></span>'}${confirmBtn(icon('x') + 'Dzēst visu', 'wipeCard', 'x', 'Jā, dzēst visus posmus un atbildes', 'sm del-btn')}</div>`}</section>`;
}
function number(k, l, v, attr = '', hint = '') { return `<div><label>${l}</label><input type="number" inputmode="decimal" min="0" step="any" ${attr || 'data-cfg="' + k + '"'} value="${E(v)}">${hint ? `<p class="hint">${hint}</p>` : ''}</div>`; }
function gradeRange(key) {
    const { ap, da } = cfg.levels ?? { ap: 80, da: 50 };
    if (key === 'ap') return `${ap}–100 %`;
    if (key === 'da') return `${da}–${Math.max(0, ap - 1)} %`;
    if (key === 'na') return `0–${Math.max(0, da - 1)} %`;
    const grades = cfg.grades || defaultGrades(), i = Number(key);
    return `${grades[i]}–${i < 9 ? Math.max(+grades[i], +grades[i + 1] - 1) : 100} %`;
}
function refreshGradeRanges() {
    document.querySelectorAll('[data-grade-range]').forEach(el => { el.textContent = gradeRange(el.dataset.gradeRange); });
    const warning = $('levelWarning');
    if (warning) warning.hidden = !(cfg.levels?.da > cfg.levels?.ap);
}
function gradingCard() {
    const m = cfg.gradeMode || 'apguve', L = cfg.levels || { ap: 80, da: 50 }, G = cfg.grades || defaultGrades(), P = cfg.points || defaultPoints();
    const lv = `<div class="mt"><h3>Apguves līmenis</h3><p class="hint">Ievadi, no cik procentiem sākas katrs līmenis. NA ir viss, kas zem DA.</p><div class="scale mt-s"><div class="band"><div class="band-head"><span class="lvl lvl-AP">AP</span><span>apgūts</span></div><label>no %</label><input type="number" inputmode="numeric" min="0" max="100" data-level="ap" value="${E(L.ap)}"><div class="range" data-grade-range="ap">${E(gradeRange('ap'))}</div></div><div class="band"><div class="band-head"><span class="lvl lvl-DA">DA</span><span>daļēji apgūts</span></div><label>no %</label><input type="number" inputmode="numeric" min="0" max="100" data-level="da" value="${E(L.da)}"><div class="range" data-grade-range="da">${E(gradeRange('da'))}</div></div><div class="band"><div class="band-head"><span class="lvl lvl-NA">NA</span><span>neapgūts</span></div><label>no %</label><input type="number" value="0" readonly aria-label="NA no 0 %"><div class="range" data-grade-range="na">${E(gradeRange('na'))}</div></div></div><p class="hint" id="levelWarning" role="status" ${L.da > L.ap ? '' : 'hidden'}>DA sākuma procentam jābūt mazākam par AP.</p></div>`;
    const bl = `<div class="mt-l"><h3>10 ballu skala</h3><p class="hint">Minimālais procents katrai ballei.</p><div class="scale mt-s">${G.map((g, i) => `<div class="band"><div class="band-head"><span class="grade">${i + 1}</span><span>balle</span></div><label>no %</label><input type="number" inputmode="numeric" min="0" max="100" data-gradeidx="${i}" value="${E(g)}" ${i === 0 ? 'readonly' : ''}><div class="range" data-grade-range="${i}">${E(gradeRange(i))}</div></div>`).join('')}</div></div>`;
    return `<section class="card" id="grading"><div class="section-title"><h2>Vērtējums</h2>${btn(icon('share') + 'Koplietot kartīti ar vērtējumu', 'shareCard', '', 'sm')}</div><p class="muted">Šie iestatījumi tiek saglabāti katrai kartītei atsevišķi. Mainot vērtēšanu, saņemto darbu rezultāti pārrēķināsies.</p><div class="mt" style="max-width:420px"><label for="gradeMode">Vērtēšanas veids</label><select id="gradeMode" data-cfg="gradeMode">${GRADE_MODES.map(([v, l]) => `<option value="${v}" ${m === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>${m === 'apguve' || m === 'abi' ? lv : ''}${m === 'balles' || m === 'abi' ? bl : ''}</section>` +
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
        `<section class="card"><h2>Pielaide atsevišķam posmam</h2><div class="mt" style="max-width:420px"><select id="rowIndex">${refs.map((r, i) => `<option value="${i}" ${i === rowIndex ? 'selected' : ''}>${i + 1}. ${seg(i)}</option>`).join('')}</select></div><div class="grid3 mt">${[['x', 'X (± vienības)'], ['y', 'Y (± vienības)'], ['angle', 'Direkcijas leņķis (± °)'], ['mm', 'Attālums kartē (± mm)']].map(([k, l]) => `<div><label>${l}</label><input type="number" inputmode="decimal" min="0" step="any" data-over="${k}" placeholder="${E(cfg[k])}" value="${E(r.over[k] ?? '')}"></div>`).join('')}</div><p class="hint">Tukšs lauks izmanto kopējo pielaidi.</p></section>` +
        `<section class="card"><h2>Lauki</h2><div class="scroll mt"><table><thead><tr><th>Lauks</th><th>Vērtē</th><th>Dot skolēnam aizpildītu</th></tr></thead><tbody>${fields.map(([k, l]) => `<tr><td>${l}</td><td>${gtag(k, true)}</td><td><input type="checkbox" data-given="${k}" ${given[k] ? 'checked' : ''} ${isLocked() ? 'disabled' : ''} aria-label="Dot: ${E(l)}"></td></tr>`).join('')}</tbody></table></div><p class="hint">Vērtē tos laukus, kuriem kartītē ievadīta pareizā atbilde. Dotais lauks tiek ievietots uzdevuma QR, un skolēns to redz jau aizpildītu.</p></section>` +
        (settingsLocked() ? `<div class="notice warn"><span>Laiks ir sākts vai saņemti darbi, tāpēc godīgas izpildes, signāla, pamācības, skolēna rīku un laika iestatījumus mainīt vairs nevar — skolēniem jau ir šī QR versija. Lai mainītu, izveido kopiju (vai „Nākamā grupa”).</span>${btn('Izveidot kopiju', 'dupTask', workspace.activeId, 'sm')}</div>` : publicTask ? `<p class="hint">Uzdevums ir publicēts, bet vēl neviens nav sācis: izmaiņas zemāk tiks ievietotas QR automātiski.</p>` : '') +
        `<section class="card"><h2>Rīki skolēnam</h2><label class="check mt"><input type="checkbox" data-cfg="allowCalculator" ${cfg.allowCalculator !== false ? 'checked' : ''} ${settingsLocked() ? 'disabled' : ''}><span>Atļaut iebūvēto kalkulatoru</span></label><p class="hint">Ja kalkulators ir liegts, tas nebūs pieejams skolēna pamācībā un darba skatā.</p><label class="check mt"><input type="checkbox" data-cfg="showPaperCard" ${cfg.showPaperCard !== false ? 'checked' : ''} ${settingsLocked() ? 'disabled' : ''}><span>Rādīt papīra kartītes skatu</span></label><p class="hint">Ja izslēdz, skolēns pirms iesniegšanas redz tikai atbilžu sarakstu.</p></section>` +
        `<section class="card"><h2>Pamācība skolēnam</h2><label class="check mt"><input type="checkbox" data-cfg="coordReview" ${cfg.coordReview !== false ? 'checked' : ''} ${settingsLocked() ? 'disabled' : ''}><span>Rādīt koordinātu atkārtojumu pirms darba: 4, 6 un 8 ciparu koordinātes un objekta noteikšanas punkts. Katram skolēnam savi nejauši vingrinājumi, kas jāatrisina pareizi.</span></label></section>` +
        `<section class="card"><h2>Godīga izpilde</h2><label class="check mt"><input type="checkbox" data-cfg="strict" ${cfg.strict ? 'checked' : ''} ${settingsLocked() ? 'disabled' : ''}><span>Ieslēgt aizsardzību: ūdenszīme ar skolēna vārdu, satura paslēpšana, kad lapa nav aktīva, kopēšanas, ielīmēšanas un drukāšanas bloķēšana.</span></label><label class="check mt"><input type="checkbox" data-cfg="alarm" ${cfg.alarm !== false ? 'checked' : ''} ${settingsLocked() || !cfg.strict ? 'disabled' : ''}><span>Skaņas signāls apturētam darbam: skolēna telefons atskaņo trauksmi un pēc tam maigus pīkstienus, līdz tu darbu atbloķē (Android arī vibrē). Skolēns par to iepriekš netiek brīdināts. Ja telefons pilnībā noklusināts, skaņa var neskanēt.</span></label><div class="grid2 mt"><div><label for="leaveLimit">Atļautās iziešanas no darba lapas</label><input id="leaveLimit" type="number" inputmode="numeric" min="0" max="20" data-cfg="leaveLimit" value="${E(cfg.leaveLimit ?? 3)}" ${settingsLocked() || !cfg.strict ? 'readonly' : ''}><p class="hint">Pēc šīs reizes darbs tiek apturēts; 0 — iziešanu neskaita. Skolēns pēc katras iziešanas redz brīdinājumu. Lietotņu pārslēga atvēršanu telefonā ieskaita, kad pārlūks ziņo par fokusa zudumu vai lapas paslēpšanu.</p></div></div><p class="hint">Pirmais konstatētais kopēšanas, ielīmēšanas, drukāšanas vai ekrānuzņēmuma taustiņa mēģinājums uzreiz aptur darbu, un skolēnam jāvēršas pie tevis. Telefona ekrānuzņēmumu tīmekļa lapa bloķēt nevar — ūdenszīme ļauj noskaidrot, kura skolēna darbs redzams attēlā.</p></section>`;
}
function confirmBtn(label, action, v, confirmLabel, cls = 'sm') { const key = action + ':' + v; return confirmAction === key ? btn(confirmLabel, action, v, 'danger ' + cls) + btn('Atcelt', 'cancelConfirm', '', cls + ' ghost') : btn(label, 'ask', key, cls + ' ghost'); }
// Uzdevumu filtrs: grupa, instruktors (no saraksta vai saņemtajiem darbiem), nosaukums.
let tf = { g: '', s: '', i: '', q: '' };
const taskSchools = r => new Set([r.school || r.published?.school, ...(r.subs || []).map(s => s.school)].map(x => String(x || '').trim()).filter(Boolean));
const taskIns = r => new Set([...(r.cfg?.instructors || []), ...(r.subs || []).map(x => (x.ins || '').trim()).filter(Boolean)]);
function taskMatch(r) {
    if (tf.g && (r.group || '').trim() !== tf.g) return false;
    if (tf.s && !taskSchools(r).has(tf.s)) return false;
    if (tf.i && !taskIns(r).has(tf.i)) return false;
    if (tf.q && !(r.title || '').toLocaleLowerCase('lv').includes(tf.q.toLocaleLowerCase('lv'))) return false;
    return true;
}
function taskFilterBar() {
    const all = sortedTasks(); if (all.length < 2) return '';
    const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'lv'));
    const groups = uniq(all.map(r => (r.group || '').trim()).filter(Boolean)), ins = uniq(all.flatMap(r => [...taskIns(r)]));
    const sel = (id, k, label, first, opts) => `<div><label for="${id}">${label}</label><select id="${id}" data-tf="${k}"><option value="">${first}</option>${opts.map(o => `<option ${o === tf[k] ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></div>`;
    const n = all.filter(taskMatch).length, on = tf.g || tf.s || tf.i || tf.q;
    return `<div class="filter-row mb">${sel('tfG', 'g', 'Grupa', 'Visas grupas', groups)}${sel('tfS', 's', 'Skola', 'Visas skolas', uniq(all.flatMap(r => [...taskSchools(r)])))}${ins.length ? sel('tfI', 'i', 'Instruktors', 'Visi instruktori', ins) : ''}<div><label for="tfQ">Meklēt uzdevumu</label><input id="tfQ" type="search" value="${E(tf.q)}" placeholder="Nosaukums" autocomplete="off"></div></div>${on ? `<div class="row mb"><span class="muted">Rāda ${n} no ${all.length}</span><span class="spacer"></span>${btn('Notīrīt filtrus', 'tfClear', '', 'sm ghost')}</div>` : ''}`;
}
function tasksPage() {
    return header('Visi uzdevumi', 'Katram uzdevumam savas atbildes, atslēgas un rezultāti', btn(icon('plus') + 'Jauna kartīte', 'newTask', '', 'primary')) +
        taskFilterBar() + `<div class="tasklist">${(sortedTasks().filter(taskMatch).length ? '' : '<p class="muted">Neviens uzdevums neatbilst filtram.</p>')}${sortedTasks().filter(taskMatch).map(r => { const on = r.id === workspace.activeId; return `<div class="taskrow ${on ? 'on' : ''}"><div><h3>${E(r.title)}</h3><div class="meta">${[r.group, r.school || r.published?.school, r.refs.length + ' posmi', r.published ? 'publicēts' : 'melnraksts', (r.subs || []).length + ' darbi', (r.incidents || []).length ? r.incidents.length + ' pārkāpumi' : ''].filter(Boolean).map(E).join(', ')}</div></div><div class="row">${on ? '<span class="chip ok">Atvērts</span>' : btn('Atvērt', 'openTask', r.id, 'sm primary')}${btn('Kopēt', 'dupTask', r.id, 'sm')}${confirmBtn('Dzēst', 'delTask', r.id, 'Dzēst neatgriezeniski')}</div></div>`; }).join('')}</div>` +
        `<p class="note">Dzēšot uzdevumu, tiek dzēsti arī tā rezultāti un atslēga, un šī uzdevuma iesniegumus vairs nevarēs atšifrēt. Pirms dzēšanas lejupielādē rezultātus vai rezerves kopiju.</p>`;
}
function dataPage() {
    const n = Object.values(workspace.tasks).reduce((a, r) => a + (r.subs?.length || 0), 0);
    return header('Dati un rezerves kopija', 'Viss glabājas tikai šajā pārlūkā') + `<section class="card"><h2>Pārsūtīšana</h2><p class="muted">Uz citu savu ierīci, rezultātus kolēģim, kartīti kolēģim un saņemšana — vienuviet.</p><div class="row mt">${btn(icon('share') + 'Atvērt pārsūtīšanu', 'page', 'move', 'primary')}</div></section>` +
        `<section class="card"><h2>Rezerves kopija</h2><p class="muted">Fails satur visus uzdevumus, atslēgas un rezultātus: ${Object.keys(workspace.tasks).length} uzdevumi, ${n} darbi, ~${storageSize()} KB. Ar to var atjaunot datus vai pārnest darba vidi uz citu datoru vai telefonu.</p><div class="row mt">${btn('Lejupielādēt kopiju', 'backup', '', 'primary')}${fileDrop('backupFile', '.json,application/json', 'Ielādēt kopiju', 'restore')}</div><p class="hint">${workspace.lastBackup ? 'Pēdējā kopija: ' + E(new Date(workspace.lastBackup).toLocaleString('lv-LV')) : 'Kopija vēl nav lejupielādēta.'} Glabā failu drošā vietā — ar to var atšifrēt skolēnu iesniegumus.</p></section>` +
        `<section class="card"><h2>Publiskā adrese</h2><p class="muted">Adrese, kas tiek ievietota uzdevuma QR. Parasti tā tiek noteikta automātiski.</p><div class="mt"><input id="base" value="${E(base)}" placeholder="https://cadet-tools.github.io/RouteCheck/"></div></section>` +
        `<section class="card"><h2>Notīrīt šo ierīci</h2><p class="muted">Dzēš visus uzdevumus, atslēgas un rezultātus no šī pārlūka, piemēram, pirms atstāj kopīgu datoru.</p><div class="row mt">${confirmBtn('Dzēst visus datus', 'wipe', 'all', 'Jā, dzēst visu', '')}</div></section>`;
}
function aboutPage() {
    const tools = developerMode ? `<section class="card">
        <h2 tabindex="-1" id="developerModeTitle">Esat izstrādātāja režīmā</h2>
        <p class="muted mt-s">Žurnālā ir līdz ${DIAGNOSTIC_LIMIT} pēdējiem pārsūtīšanas, saņemšanas un atbloķēšanas notikumiem šajā pārlūkā.</p>
        <div class="row mt">${btn('Lejupielādēt darbību žurnālu', 'diagnosticsExport', '', 'primary')}${btn('Izslēgt izstrādātāja režīmu', 'developerOff')}</div>
    </section>` : '';
    return header('<button type="button" class="about-trigger" id="aboutTrigger" data-a="developerTap">Par rīku</button>', 'RouteCheck — digitālā maršruta kartīte') + tools +
        `<section class="card about"><a href="${APP.url}" target="_blank" rel="noopener" class="about-logo" aria-label="${APP.developer}"><i class="cadet-mark lg" role="img" aria-label="${APP.developer}"></i></a><p class="lead">Instruktors izveido maršruta kartīti ar pareizajām atbildēm, skolēni to aizpilda savā telefonā, un darbi tiek saņemti un novērtēti ar QR kodiem — bez konta, servera un instalēšanas.</p><dl class="mt"><dt>Versija</dt><dd>${VERSION}</dd><dt>Izstrādātājs</dt><dd><a href="${APP.url}" target="_blank" rel="noopener">${APP.developer}</a></dd></dl><div class="row mt">${btn('Atvērt instrukciju', 'page', 'help', 'primary sm')}</div></section>` +
        `<section class="card"><h2>Kartītes un vērtēšana</h2><p class="mt-s">Katrai kartītei ir savi vērtēšanas iestatījumi. Pārskats un Rezultāti rāda izvēlēto skalu. Sadaļā „Vērtēšana un laiks” vari koplietot kartīti ar tās vērtējumu un izvēlēties, vai skolēnam būs pieejams kalkulators un papīra kartītes skats.</p></section>` +
        `<section class="card"><h2>Interneta savienojums</h2><p class="mt-s">${connectionHelp}</p></section>` +
        `<section class="card"><h2>Dati un drošība</h2><ul class="mt-s"><li>Uzdevumi, atslēgas un rezultāti glabājas tikai šajā pārlūkā. Serverī nekas netiek sūtīts.</li><li>Skolēna iesniegums ir šifrēts. To atver ierīcē, kurā ir šā uzdevuma atslēga.</li><li>Uzdevuma QR no pareizajām atbildēm iekļauj tikai tos laukus, kurus instruktors atzīmējis kā dotus.</li><li>Laiks grupai tiek ņemts no servera pulksteņa, nevis no telefoniem.</li><li>Godīgas izpildes aizsardzība attur no krāpšanās, bet tīmekļa lapa nevar pilnībā bloķēt telefona ekrānuzņēmumus vai otru ierīci. Reģistrētos notikumus izvērtē instruktors.</li></ul><p class="mt-s">${privacyLink()}</p></section>`;
}
// Instrukcija instruktoram pašā rīkā. Soļi ir patiesa secība, tāpēc numurēti.
function helpPage() {
    const sec = (t, items, ordered = true) => `<section class="card"><h2>${t}</h2><${ordered ? 'ol' : 'ul'} class="guide mt-s">${items.map(x => `<li>${x}</li>`).join('')}</${ordered ? 'ol' : 'ul'}></section>`;
    const go = (p, l) => btn(l, 'page', p, 'sm ghost');
    return header('Instrukcija', 'Kā novadīt nodarbību ar RouteCheck') +
        sec('Pirms nodarbības', [
            `<b>Izveido kartīti.</b> Augšā „+ Jauna kartīte”, ieraksti nosaukumu. Grupu norādīsi, kad rādīsi QR. ${go('tasks', 'Visi uzdevumi')}`,
            `<b>Ievadi pareizās atbildes.</b> Koordinātes — 8 cipari vienā laukā (piem., 02318901), direkcijas leņķi grādos, attālumu metros. Posmus pievieno ar „+ Pievienot posmu”, katrā rindā ir zaļais „+” (ievietot aiz) un sarkanais „×” (dzēst). Atbildes aizmiglotas projektora dēļ — „Rādīt atbildes” tās parāda. ${go('editor', 'Maršruta kartīte')}`,
            `<b>Iestati vērtēšanu un laiku.</b> Katrai kartītei izvēlies AP/DA/NA, 10 ballu skalu, abus vai tikai procentus. Norādi sliekšņus, punktus, pielaides un darba laiku. Sadaļā „Rīki skolēnam” vari izslēgt kalkulatoru vai papīra kartītes skatu. ${go('settings', 'Vērtēšana un laiks')}`,
            `<b>Pārbaudi kā skolēns.</b> Ar „Simulācijas QR telefonam” atver aktīvo kartīti telefonā. Simulācijā vari izlaist pamācību, pāršķirt posmus ar tukšiem laukiem un izmēģināt iesnieguma QR. ${go('student', 'Skolēna skats')}`,
            `<b>Rādi uzdevuma QR.</b> Ieraksti, kas pildīs (kurss vai grupa). Posmus var mainīt, kamēr neviens nav iesniedzis darbu un laiks nav sākts; pēc tam — atbildes, pielaides un vērtēšanu var, posmu skaitu ne (izveido kopiju).`]) +
        sec('Nodarbībā', [
            `<b>Uzdevuma QR → Sākt laiku.</b> Darbs visiem sāksies apaļā minūtē pēc sagatavošanās laika un beigsies vienlaikus. Rādi QR pilnā ekrānā uz projektora. ${go('qr', 'Uzdevuma QR')}`,
            `<b>Skolēni noskenē QR</b>, iziet pamācību un ieraksta vārdu. Sākuma brīdī kartīte atveras visiem. Kas noskenē vēlāk, tam paliek mazāk laika.`,
            `<b>Saņem darbus.</b> Ieslēdz kameru, un skolēni pēc kārtas parāda iesnieguma QR. Katrs darbs uzreiz parādās sarakstā ar rezultātu. ${go('transfer', 'Saņemt darbus')}`,
            `<b>Nākamā grupa:</b> Uzdevuma QR lapā ieraksti grupas nosaukumu un spied „Izveidot kodu nākamajai grupai”. Jauns kods, jauns laiks, atsevišķi rezultāti.`]) +
        sec('Pārņem aktīvu nodarbību', [
            `Kolēģim sūti „Kartīti kolēģim” → „Kopīgu nodarbību”. Savai ierīcei izmanto „Uz savu citu ierīci”. Skolēni turpina ar to pašu uzdevuma QR. ${go('move', 'Pārsūtīšana')}`,
            `Uzdevuma QR un atslēgas identificē nodarbību. Ja kods gaida apstrādi, pēc atslēgu ielādes sadaļā „Saņemt darbus” spied „Apstrādāt šeit”.`,
            `Rezultāti katrā ierīcē tiek saglabāti atsevišķi. Pēc nodarbības savāc abas rezultātu kopas galvenajā ierīcē. Skenēšanas žurnālā „Dzēst rezultātu” pēc apstiprināšanas ļauj noņemt konkrēto darbu un to noskenēt vēlreiz.`]) +
        sec('Koplieto kartīti ar vērtējumu', [
            `Sadaļā „Vērtēšana un laiks” spied „Koplietot kartīti ar vērtējumu”. Izvēlies „Tikai kartīti” un izveido saiti vai failu ar paroli. Kolēģis saņems kartītes atbildes, vērtēšanas skalu, sliekšņus, punktus un pielaides.`,
            `Kolēģis atver saiti vai ievieto failu sadaļā „Pārsūtīšana”, ievada paroli un publicē kopiju ar savu QR.`]) +
        sec('Ja darbs tiek apturēts', [
            `Kopēšana, ielīmēšana, drukāšana, ekrānuzņēmuma taustiņš datorā vai pārāk daudz iziešanu no lapas aptur skolēna darbu. Skolēna telefons atskaņo trauksmes signālu un pēc tam maigus pīkstienus, līdz tu darbu atbloķē — tā apturētu darbu var sadzirdēt klasē.`,
            `Apturētā skatā redzams iemesls. Noskenē skolēna incidenta QR sadaļā „Saņemt darbus”. Skenēšanas žurnālā spied „Atvērt incidentu” vai atver ${go('incidents', 'Pārkāpumi')}.`,
            `Ja atļauj turpināt, spied „Atļaut turpināt” un parādi QR tieši šim skolēnam. Katram incidentam vajag savu atbloķēšanas QR. Atbildes saglabājas, bloķējuma laiks tiek pieskaitīts.`]) +
        sec('Pēc nodarbības', [
            `<b>Rezultāti.</b> Pārskatā un Rezultātos redzams izvēlētais vērtēšanas veids. Atlasot tabulas šūnu, vari salīdzināt ievadīto vērtību ar pareizo atbildi. Koordinātes ir sadalītas divās četrciparu grupās. Lejupielādē CSV (atveras Excel) vai drukā. ${go('review', 'Rezultāti')}`,
            `<b>Parādi skolēnam vērtējumu.</b> Spied „Rādīt rezultātu skolēnam” konkrētajā darbā vai „Rādīt rezultātus prezentācijā” kopskatā. Skolēns noskenē savu rezultāta QR tajā pašā pārlūkā, kurā pildīja kartīti.`,
            `<b>Rezerves kopija:</b> lejupielādē pēc katras nodarbības. Ar to var atjaunot datus vai pārnest uz citu datoru. ${go('data', 'Dati un kopija')}`]) +
        sec('Svarīgi zināt', [
            `Dati glabājas tikai šajā pārlūkā. Pārlūka datu dzēšana, privātais režīms vai cits dators — un datu tur nebūs. Tāpēc rezerves kopija.`,
            `Rezerves kopijas fails satur atslēgas un skolēnu rezultātus — glabā to drošā vietā.`,
            `Telefona ekrānuzņēmumu neviena tīmekļa lapa nobloķēt nevar. Ūdenszīme ar skolēna vārdu un darba kodu ļauj noskaidrot, kura darbs redzams attēlā.`,
            `Kopīgā datorā beigās: Dati un kopija → Dzēst visus datus.`], false);
}
function menuPage() { return header('Izvēlne') + NAV().map(([g, items]) => `<section class="card"><h2>${g}</h2><div class="stack mt-s">${items.map(navButton).join('')}</div></section>`).join('') + `<section class="card"><h2>Tēma</h2><div class="row mt-s">${btn(icon(themePref() === 'auto' ? 'auto' : document.documentElement.dataset.theme === 'light' ? 'sun' : 'moon') + (STYLES.find(x => x[0] === themePref())?.[1] || ''), 'theme')}${btn('Visi stili', 'page', 'prefs', 'ghost')}</div></section>`; }

async function startHandScan() {
    await openScanOverlay({ title: 'Saņemt pārnesi', hint: 'Turi kameru pret otras ierīces ekrāna QR', onCode: async v => {
        const r = takeHandPart(v); if (!r) { beep(false); scanFlash('bad', 'Nav pārneses QR', 'Otrā ierīcē atver „Pārsūtīšana” → „Rādīt QR un kodu”.'); return; }
        scanProgress(r.got, r.n); scanState('live', `Saņemtas ${r.got} no ${r.n} daļām`);
        if (r.done) { beep(true); notice = 'Visas daļas saņemtas. Ieraksti kodu no datora ekrāna.'; closeScanOverlay(); setTimeout(() => $('handPin')?.focus(), 50); }
    } });
}

// Kolonnas vērtēšanas slēdzis: vērtē, ja ieslēgts un ir ievadītas pareizās atbildes.
function gtag(k, wide = false) {
    if (given[k]) return `<span class="gtag given" data-gcol="${k}">dots</span>`;
    const off = !!cfg.gradeOff?.[k], has = refs.some(r => String(r?.[k] ?? '').trim()), lock = settingsLocked();
    const label = off ? 'nevērtē' : 'vērtē';
    const tip = lock ? 'Darbs jau sākts — mainīt nevar' : off ? 'Pieskaries, lai vērtētu šo kolonnu' : has ? 'Pieskaries, lai šo kolonnu nevērtētu' : 'Vērtēs, kad ievadīsi pareizās atbildes. Pieskaries, lai nevērtētu';
    return `<button type="button" class="gtag ${off ? 'off' : has ? 'on' : 'wait'}${wide ? ' wide' : ''}" data-a="gradeToggle" data-v="${k}" data-gcol="${k}" data-tooltip="${tip}" aria-pressed="${off ? 'false' : 'true'}" ${lock ? 'disabled' : ''}><span class="gdot"></span>${label}</button>`;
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
let previewOffline = false;
function syncPreviewConnection() {
    $('devFrame')?.contentWindow?.postMessage({ routeCheckOffline: previewOffline }, location.origin);
}
function togglePreviewConnection(button) {
    previewOffline = !previewOffline;
    button.setAttribute('aria-checked', String(!previewOffline));
    syncPreviewConnection();
}
const DEVICES = { phone: { w: 390, h: 844, label: 'Telefons', note: 'iPhone, 390 × 844' }, desktop: { w: 1280, h: 800, label: 'Dators', note: 'Dators, 1280 × 800' } };
// Skolēna skata simulācija: situācija nosaka arī simulēto laiku (sim=…), iframe to izspēlē (sc=…). Nekas netiek saglabāts.
let previewScene = 'start';
const SCENE_GROUPS = [['before', 'Pirms darba'], ['during', 'Darba laikā'], ['after', 'Pēc darba']];
// [grupa, nosaukums, laiks, vajag darba laiku, skolēns redz, tu dari, kad tas notiek]
const SCENES = {
    wait: ['before', 'Gaida sākumu', 'wait', true, 'Atpakaļskaitīšanu līdz kopējam sākumam; pa to laiku ieraksta vārdu, grupu un izvēlas instruktoru. Kartīti vēl aizpildīt nevar.', 'Pārliecinies, ka visi ir šajā ekrānā un izvēlējušies tevi. Darbs sāksies visiem vienlaikus.', 'Kad QR parādīts ar sagatavošanās laiku — līdz sākuma brīdim.'],
    start: ['during', 'Pamācība un vārds', 'run', false, 'Īsu pamācību, tad vārdu, grupu, instruktoru un „Sākt darbu”.', 'Seko, lai visi atver pareizo QR un izvēlas pareizo instruktoru.', 'Uzreiz pēc uzdevuma QR noskenēšanas.'],
    work: ['during', 'Pilda kartīti', 'run', false, 'Kartīti ar punktiem (Starts, KP…, Finišs), augšā laiku un progresu.', 'Nekas nav jādara. Atbildes tavā ekrānā ir aizmiglotas.', 'Visu darba laiku.'],
    incident: ['during', 'Iziet no lapas → bloķē', 'run', false, 'Sarkanu „!” un „Darbs apturēts”, incidenta QR un skaņas signālu.', 'Atver „Saņemt darbus”, noskenē incidenta QR un izlem — atbloķēt (parādi atbloķēšanas QR) vai nē.', 'Ja stingrajā režīmā skolēns aiziet no lapas, kopē vai ielīmē.'],
    foreign: ['during', 'Cita skolēna QR → bloķē', 'run', false, '„Darbs apturēts”: cita skolēna iesnieguma QR atvēršana nav atļauta, ierīce bloķēta. Skan signāls.', 'Noskenē incidenta QR un noskaidro, kāpēc skolēns atvēra cita darbu. Atbloķē tikai ar savu atbloķēšanas QR.', 'Tikai darba laikā: darbs sākts, vēl nav iesniegts un laiks nav beidzies (kartītei bez laika — 3 h no sākuma).'],
    ended: ['after', 'Laiks beidzies', 'end', true, 'Ziņu, ka laiks beidzies; aizpildīto var iesniegt.', 'Savāc iesniegumus („Saņemt darbus”). Ja vajag — pagarini laiku.', 'Kad pienāk darba beigu laiks.'],
    sent: ['after', 'Iesniegts', 'run', false, 'Iesnieguma QR un aicinājumu to parādīt instruktoram.', 'Atver „Saņemt darbus” un noskenē QR — darbs nonāk rezultātos.', 'Pēc „Iesniegt”.'],
    feedback: ['after', 'Rezultāta kods', 'run', false, 'Savu rezultātu: procents ar atzīmi, cik lauku precīzi / pielaidē / kļūdas / tukši, sadalījumu pa lauku veidiem un posmus, kuros jāpārbauda (koordinātēm — vai nepareizs X, Y vai abi; leņķim un attālumam — aptuvena novirze), kā arī skaidrojumu, ko nozīmē „pielaidē”. Pareizās atbildes netiek rādītas; skats derīgs 20 min.', 'Rezultātos atver skolēna darbu → „Rādīt rezultātu skolēnam” (vai „Rezultāti skolēniem” visiem pēc kārtas). Skolēns to noskenē savā telefonā, tajā pašā pārlūkā, kurā pildīja darbu.', 'Kad tu parādi skolēna rezultāta kodu (pēc darba, piem., konsultācijā).'],
    foreignAfter: ['after', 'Cita skolēna QR → brīdina', 'run', false, 'Dzeltenu brīdinājumu „Šis ir cita skolēna iesniegums — to var atvērt tikai instruktors”. Ierīce netiek bloķēta.', 'Nekas nav jādara — skolēns vienkārši apskatījās kodu.', 'Pēc iesniegšanas, pēc darba laika beigām vai citā dienā.']
};
async function phoneSimulationLink() {
    const url = new URL(location.pathname, location.href);
    url.search = 'preview=1&demo=1';
    url.hash = 'sim=' + await packObj(draftTask());
    return url.href;
}
async function showPhoneSimulationQR() {
    const url = await phoneSimulationLink(), dialog = $('phoneSimulationQR');
    dialog.innerHTML = `<div class="section-title"><h2 id="phoneSimulationTitle">Simulācija telefonā</h2><form method="dialog"><button class="iconbtn ghost" aria-label="Aizvērt" autofocus>${icon('x')}</button></form></div>
        <p>Noskenē kodu ar telefona kameru. Simulācijā atvērsies aktīvā kartīte. Vari pāriet tālāk un iesniegt darbu arī ar tukšiem laukiem.</p>
        <div class="qr"><canvas aria-label="Simulācijas QR kods"></canvas></div><div class="row"><a class="btn" href="${E(url)}" target="_blank" rel="noopener">Atvērt simulāciju</a></div>`;
    const canvas = dialog.querySelector('canvas');
    try { drawQR(url, canvas, 360); }
    catch { canvas.replaceWith(document.createTextNode('Kartīte ir par lielu vienam QR. Izmanto simulācijas saiti.')); }
    dialog.showModal();
}
function devicePage() {
    const d = DEVICES[previewDevice], lim = +(publicTask?.limit || cfg.limit) || 0;
    if (!SCENES[previewScene] || (SCENES[previewScene][3] && !lim)) previewScene = 'start';
    const sc = SCENES[previewScene], src = `${location.pathname}?preview=1&d=${previewDevice}&sim=${sc[2]}&sc=${previewScene}&offline=${+previewOffline}&t=${Date.now()}`;
    const tog = Object.entries(DEVICES).map(([k, v]) => `<button type="button" class="${previewDevice === k ? 'on' : ''}" data-a="device" data-v="${k}" aria-pressed="${previewDevice === k}">${icon(k === 'phone' ? 'phone' : 'monitor')}${v.label}</button>`).join('');
    const network = `<button type="button" class="dev-network" role="switch" aria-label="Internets simulācijā" aria-checked="${!previewOffline}" data-a="deviceInternet"><span class="dev-network-track" aria-hidden="true"><span>5G</span><span>${icon('airplane')}</span></span></button>`;
    const chrome = previewDevice === 'phone'
        ? `<div class="dev-status"><b id="devClock">${clockHM(Date.now())}</b><span class="dev-island"></span>${network}</div><div class="dev-url">🔒 ${E(location.host || 'cadet-tools.github.io')}</div>`
        : `<div class="dev-bar"><span class="dots"><i></i><i></i><i></i></span><div class="dev-url">🔒 ${E((location.host || 'cadet-tools.github.io') + location.pathname)}#task=…</div>${network}<b id="devClock">${clockHM(Date.now())}</b></div>`;
    const groups = SCENE_GROUPS.map(([g, title]) => `<div class="sim-group"><h3>${title}</h3>${Object.entries(SCENES).filter(([, v]) => v[0] === g).map(([k, v]) => {
        const off = v[3] && !lim; return `<button type="button" class="sim-opt ${previewScene === k ? 'on' : ''}" data-a="scene" data-v="${k}" aria-pressed="${previewScene === k}" ${off ? 'disabled data-tooltip="Kartītei nav darba laika"' : ''}>${E(v[1])}${off ? '<small>nav darba laika</small>' : ''}</button>`; }).join('')}</div>`).join('');
    const sound = ['incident', 'foreign'].includes(previewScene);
    return header('Skolēna skats', 'Izvēlies situāciju — ierīcē redzēsi tieši to, kas pēkšņi parādās skolēna ekrānā.',
        `<div class="dev-toggle" role="group" aria-label="Ierīce">${tog}</div>` + btn(icon('refresh') + 'Sākt no jauna', 'deviceReload', '', '') + btn(icon('qr') + 'Simulācijas QR telefonam', 'showPhoneSimulation', '', '')) +
        `<div class="sim ${previewDevice === 'desktop' ? 'desk' : ''}"><aside class="sim-panel" aria-label="Situācija">${groups}</aside>
        <div class="sim-side"><div class="sim-info"><h3>${E(sc[1])}</h3><dl><dt>Kad notiek</dt><dd>${sc[6]}</dd><dt>Skolēns redz</dt><dd>${sc[4]}</dd><dt>Tu dari</dt><dd>${sc[5]}</dd></dl>
        ${sound ? '<p class="muted small">Ja pārlūks bloķē incidenta skaņu, pieskaries simulētās ierīces ekrānam.</p>' : ''}
        ${btn(icon('bell') + 'Pārbaudīt skaņas signālu', 'alarmTest', '', 'sm')}
        <p class="muted small sim-note">${d.note}. ${lim ? `Darba laiks ${lim} min; simulācija nemaina īsto QR un laiku.` : 'Kartītei nav darba laika.'} Testa darbs netiek saglabāts. ${publicTask ? '' : 'Uzdevums vēl nav publicēts — skolēni to redzēs pēc QR parādīšanas.'}</p></div></div>` +
        `<div class="dev-stage" id="devStage"><div class="device ${previewDevice}" id="devBox" style="--dw:${d.w}px;--dh:${d.h}px"><div class="dev-screen">${chrome}<div class="dev-view"><iframe id="devFrame" allow="autoplay; camera" src="${src}" aria-label="Skolēna skats: ${d.label}" style="width:${d.w}px;height:${d.h - (previewDevice === 'phone' ? 98 : 44)}px"></iframe></div></div></div></div></div>`;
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

// Instruktoru saraksts (6.8): katrs savā lauciņā, pievienot / dzēst pa vienam / dzēst visus.
// scope 'card' — šīs kartītes saraksts skolēna izvēlnei; 'def' — noklusējums jaunām kartītēm (Iestatījumi).
function insArr(scope) { return scope === 'card' ? (cfg.instructors ||= []) : (workspace.insDefault ||= []); }
function insEditor(scope) {
    const list = insArr(scope), lock = scope === 'card' && settingsLocked();
    const rows = list.map((v, i) => `<div class="ins-row"><span class="ins-av" aria-hidden="true">${E(initials(v) || '?')}</span><input id="ins-${scope}-${i}" data-ins="${scope}:${i}" value="${E(v)}" maxlength="60" placeholder="Vārds Uzvārds vai V. Uzvārds" autocomplete="off" aria-label="${i + 1}. instruktors" ${lock ? 'readonly' : ''}>${lock ? '' : `<button type="button" class="ins-del" data-a="insDel" data-v="${scope}:${i}" aria-label="Dzēst instruktoru ${E(v || i + 1)}" data-tooltip="Dzēst">${icon('x')}</button>`}</div>`).join('');
    const title = scope === 'card' ? 'Instruktori skolēna izvēlnei' : 'Instruktoru saraksts jaunām kartītēm';
    const hint = scope === 'card' ? (lock ? 'Darbs jau sākts — sarakstu var mainīt nākamajai grupai.' : 'Skolēns izvēlas instruktoru no šī saraksta (vai ieraksta citu). Ja saraksts tukšs — ieraksta pats. Saraksts tiek atcerēts jaunām kartītēm.') : 'Jaunai kartītei šis saraksts tiek ielikts automātiski; atsevišķai kartītei to var mainīt kartītes redaktorā.';
    return `<div class="ins-ed"><div class="ins-top"><b>${title}</b><span class="chip">${list.filter(x => x.trim()).length}</span></div>${rows ? `<div class="ins-list">${rows}</div>` : `<p class="muted small mt-s">Saraksts ir tukšs.</p>`}${lock ? '' : `<div class="row mt-s">${btn(icon('plus') + 'Pievienot instruktoru', 'insAdd', scope, 'sm primary')}${list.length > 1 ? confirmBtn('Dzēst visus', 'insClear', scope, `Jā, dzēst visus (${list.length})`) : ''}</div>`}<p class="hint">${hint}</p></div>`;
}
function insChanged(scope) {
    if (scope === 'card') { cfg.instructors = cfg.instructors.map(x => String(x).slice(0, 60)); workspace.insDefault = cfg.instructors.filter(x => x.trim()); syncPublic(); }
    saveWorkspace();
}
