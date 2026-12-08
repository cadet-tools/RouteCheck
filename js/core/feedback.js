// Rezultāta kods skolēnam (6.3).
// Instruktors parāda QR; skolēns to atver savā telefonā tajā pašā pārlūkā, kurā pildīja darbu.
// Saturs: kopējais rezultāts un katram laukam — precīzi / pielaidē / kļūda ar aptuvenu novirzi (intervālā, bez zīmes).
// Pareizās atbildes netiek iekļautas, un no intervāla tās nevar atjaunot.
// Šifrēts ar atslēgu no uzdevuma ID un skolēna mēģinājuma ID — atvērt var tikai skolēna paša ierīce.
// Derīgs FB_MINUTES minūtes; skolēna ierīcē nekas netiek saglabāts.
const FB_MINUTES = 20, FB_INFO = 'routecheck-fb1|';
// Kodi: 0 nevērtē, 1 precīzi, 2 pielaidē, 3 nav atbildes, 4 nepareizs formāts, 5–8 novirzes intervāls (leņķis, attālums), 9 atšķirīgs teksts.
// 6.12 (v: 2): koordinātēm — kura daļa nepareiza (10 X, 11 Y, 12 X un Y, 13 X un Y sajaukti vietām), jo rīks salīdzina ciparus.
// Kodi rindā glabājas kā base36 zīmes (v1 — cipari 0–9, saderīgi).
const FB_BANDS = {
    coord: ['nobīde līdz 100 m', 'nobīde 100–300 m', 'nobīde 300 m – 1 km', 'nobīde vairāk nekā 1 km'],
    angle: ['novirze līdz 10°', 'novirze 10–30°', 'novirze 30–90°', 'novirze vairāk nekā 90°'],
    distance: ['novirze līdz 10 %', 'novirze 10–25 %', 'novirze 25–50 %', 'novirze vairāk nekā 50 %']
};
const fbKind = k => k === 'from' || k === 'to' ? 'coord' : k === 'angle' || k === 'distance' ? k : '';
function band(x, lims) { let i = 0; while (i < lims.length && x > lims[i]) i++; return i; }
function fbCode(c, k) {
    if (c.s === 'off') return 0;
    if (c.s === 'ok') return 1;
    if (c.s === 'near') return 2;
    const v = String(c.v ?? '').trim(), p = String(c.p ?? '').trim();
    if (!v) return 3;
    const kind = fbKind(k);
    if (!kind) return 9;
    if (kind === 'coord') {
        if (!/^\d{8}$/.test(v) || !/^\d{8}$/.test(p)) return 4;
        const vx = v.slice(0, 4), vy = v.slice(4), px = p.slice(0, 4), py = p.slice(4);
        if (vx === py && vy === px) return 13;
        const gx = vx.slice(0, 2), gy = vy.slice(0, 2), pgx = px.slice(0, 2), pgy = py.slice(0, 2);
        const dx = vx.slice(2), dy = vy.slice(2), pdx = px.slice(2), pdy = py.slice(2);
        if (pgx !== pgy && gx === pgy && gy === pgx && dx === pdx && dy === pdy) return 14;
        if (pdx !== pdy && gx === pgx && gy === pgy && dx === pdy && dy === pdx) return 15;
        if ((gx !== pgx || gy !== pgy) && dx === pdx && dy === pdy) return 16;
        if (gx === pgx && gy === pgy) return 17;
        return vx !== px && vy !== py ? 12 : vx !== px ? 10 : 11;
    }
    const vN = Number(v.replace(',', '.')), pN = Number(p.replace(',', '.'));
    if (!isNum(v, kind === 'angle' ? 360 : Infinity) || !isNum(p, kind === 'angle' ? 360 : Infinity)) return 4;
    if (kind === 'angle') return 5 + band(Math.abs(((vN - pN + 540) % 360) - 180), [10, 30, 90]);
    return 5 + band(pN > 0 ? Math.abs(vN - pN) / pN * 100 : 100, [10, 25, 50]);
}
const FB_COORD = {
    10: 'Pārbaudi X (pirmos 4 ciparus)',
    11: 'Pārbaudi Y (pēdējos 4 ciparus)',
    12: 'Pārbaudi X un Y koordinātes',
    13: 'X un Y sajaukti vietām',
    14: 'Kvadrāta X un Y sajaukti vietām',
    15: 'Punkta X un Y kvadrātā sajaukti vietām',
    16: 'Pārbaudi kilometra kvadrāta koordinātes',
    17: 'Kvadrāts sakrīt. Pārbaudi punkta koordinātes tajā'
};
function fbText(code, k, limits) {
    const kind = fbKind(k), tolerance = k === 'angle' ? limits?.[2] : limits?.[3];
    if (code >= 5 && code <= 8 && (kind === 'angle' || kind === 'distance') && Number.isFinite(tolerance)) {
        const unit = kind === 'angle' ? '°' : ' m';
        return `Ārpus pielaides ±${fmtNum(tolerance)}${unit} (${FB_BANDS[kind][code - 5]})`;
    }
    if (FB_COORD[code]) {
        const [x, y] = Array.isArray(limits) ? limits : [];
        const limit = Number.isFinite(x) && Number.isFinite(y) ? ` · ārpus pielaides (X ±${fmtNum(x)}, Y ±${fmtNum(y)})` : '';
        return FB_COORD[code] + limit;
    }
    if (code === 4 && fbKind(k) === 'coord') return 'Jābūt 8 cipariem';
    return ['', 'Precīzi', 'Pielaidē', 'Nav atbildes', 'Nepareizs formāts', ...[0, 1, 2, 3].map(i => FB_BANDS[fbKind(k)]?.[i] || 'Kļūda'), 'Neatbilst'][code] || '';
}
const fbDecode = (o, ch) => o.v >= 2 ? parseInt(ch, 36) || 0 : +ch || 0;
const fbTone = code => code === 1 ? 'ok' : code === 2 ? 'near' : code ? 'bad' : 'off';
async function fbKey(taskId, attemptId) {
    const h = await crypto.subtle.digest('SHA-256', enc.encode(FB_INFO + taskId + '|' + attemptId));
    return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
// Rezultāta saturs (bez pareizajām atbildēm). Izmanto arī instruktora simulācija.
function feedbackData(s, pp = publicTask?.pts) {
    const r = assess(s), mk = markOf(r.pct), codes = r.rows.map(row => fields.map(([k]) => fbCode(row[k], k))), empty = codes.flat().filter(c => c === 3).length;
    const limits = refs.map(ref => {
        const t = toler(ref);
        return [+t.x, +t.y, +t.angle, distTol(t)];
    });
    return { v: 2, tl: limits, exp: now() + FB_MINUTES * 60000, name: String(s.name || '').slice(0, 60), pct: r.pct, lv: mk.level, gr: mk.grade, pt: [r.points, r.total], c: [r.ok, r.near, r.bad - empty, empty], nc: Math.max(0, Math.min(100, +(cfg.nearCredit ?? 100))), ...(+s.dur > 0 ? { dur: Math.round(+s.dur) } : {}), f: fields.map(([k]) => k), ...(pp ? { pp } : {}), r: codes.map(row => row.map(c => c.toString(36)).join('')) };
}
// Instruktora pusē: rezultāta saite konkrētam iesniegumam.
async function feedbackLink(s) {
    if (!publicTask?.id || !s?.id) throw Error('Rezultāta kodu var izveidot tikai publicētam uzdevumam.');
    const o = feedbackData(s);
    const iv = crypto.getRandomValues(new Uint8Array(12)), key = await fbKey(publicTask.id, s.id);
    const raw = enc.encode(JSON.stringify(o)), z = await zip(raw), body = z && z.length < raw.length ? new Uint8Array([1, ...z]) : new Uint8Array([0, ...raw]);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, body));
    return link('result', publicTask.id + '.' + b64(new Uint8Array([...iv, ...ct])));
}
// Skolēna pusē: atver saiti, izmantojot šajā pārlūkā saglabāto darbu.
let fbView = null;
async function openFeedback(value, { fromScanner = false } = {}) {
    const raw = extract(value, 'result'), dot = raw.lastIndexOf('.'), taskId = raw.slice(0, dot), data = unb64(raw.slice(dot + 1));
    if (dot < 1 || data.length < 30) throw Error('Rezultāta kods ir bojāts. Lūdz instruktoram parādīt to vēlreiz.');
    let resultAttempt;
    if (fromScanner && previewMode && !standalone) {
        // Testa darbs paliek priekšskatījuma atmiņā.
        if (page === 'student' && subview === 'sent' && packetLink && taskId === task().id) resultAttempt = attempt;
    } else {
        try { resultAttempt = JSON.parse(localStorage.getItem('routecheck:draft:' + taskId) || 'null')?.attempt; } catch { }
    }
    if (!resultAttempt) throw Error('Šajā pārlūkā nav tava darba šim uzdevumam. Atver kodu tajā pašā telefonā un pārlūkā, kurā pildīji kartīti.');
    let body;
    try { body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, await fbKey(taskId, resultAttempt), data.slice(12))); }
    catch { throw Error('Šis rezultāts nav tavs vai ir no cita mēģinājuma. Pagaidi, kad instruktors parāda tavu kodu.'); }
    const o = JSON.parse(dec.decode(body[0] === 1 ? await unzip(body.slice(1)) : body.slice(1)));
    if (![1, 2].includes(o.v) || !Array.isArray(o.r) || !Array.isArray(o.f)) throw Error('Nederīgs rezultāta kods.');
    if (now() > o.exp + 120000) throw Error('Šis rezultāta kods vairs nav derīgs. Lūdz instruktoram parādīt to vēlreiz.');
    fbView = { ...o };
    return fbView;
}
async function scanOwnFeedback() {
    await openScanOverlay({
        mode: 'result',
        title: 'Skenēt rezultāta QR',
        hint: 'Ietver savu rezultāta QR rāmī',
        cameraHelp: standalone ? 'Ja kamera nav pieejama, atver instruktora rezultāta saiti tajā pašā pārlūkā, kur pildīji darbu.' : '',
        onCode: async value => {
            const overlay = scanOv;
            try { await openFeedback(value, { fromScanner: true }); }
            catch (e) { if (scanOv === overlay) scanFlash('bad', 'Rezultātu nevar atvērt', e.message); return; }
            if (scanOv !== overlay) return;
            page = 'result'; notice = ''; noticeTone = '';
            closeScanOverlay();
        }
    });
}
function feedbackPage() {
    if (!fbView) return unlockErrorPage();
    const o = fbView, left = Math.max(0, o.exp - now());
    if (!left) { fbView = null; return `<section class="student card center"><h1>Skatīšanas laiks beidzies</h1><p class="lead" style="margin:10px auto 0">Ja vēlies apskatīt vēlreiz, lūdz instruktoram parādīt tavu rezultāta kodu.</p></section>`; }
    const lbl = k => k === 'angle' ? 'Direkcijas leņķis' : (fields.find(f => f[0] === k)?.[1] || k).replace(' (8 cipari)', '').replace(' (metri)', '');
    const tone = o.lv === 'AP' ? 'ok' : o.lv === 'DA' ? 'near' : o.lv === 'NA' ? 'bad' : o.pct >= 80 ? 'ok' : o.pct >= 50 ? 'near' : 'bad';
    // Kodi pa posmiem un laukiem. Savas atbildes netiek rādītas — citādi ekrānuzņēmums kļūtu par pareizo atbilžu lapu.
    const grid = o.r.map(row => o.f.map((k, j) => [k, fbDecode(o, row[j])]));
    const n = o.r.length, okN = o.c[0], nearN = o.c[1], empty = o.c[3] ?? 0, badN = o.c[3] == null ? o.c[2] : o.c[2];
    // Pa lauku veidiem: cik precīzi / pielaidē / kļūdas.
    const byField = o.f.map((k, j) => { const cs = grid.map(r => r[j][1]).filter(Boolean); return { k, n: cs.length, ok: cs.filter(c => c === 1).length, near: cs.filter(c => c === 2).length, bad: cs.filter(c => c > 2).length }; }).filter(x => x.n);
    const bars = byField.map(x => `<div class="fbx-f"><div class="fbx-fh"><span>${E(lbl(x.k))}</span><b>${x.ok + x.near} / ${x.n}</b></div><div class="fbx-bar" role="img" aria-label="${x.ok} precīzi, ${x.near} pielaidē, ${x.bad} kļūdas no ${x.n}"><i class="ok" style="flex:${x.ok}"></i><i class="near" style="flex:${x.near}"></i><i class="bad" style="flex:${x.bad}"></i></div></div>`).join('');
    const legs = grid.map((items, i) => ({ i, miss: items.filter(([, c]) => c > 1) })).filter(x => x.miss.length);
    const legHtml = legs.map(({ i, miss }) => { const bad = miss.filter(([, c]) => c > 2).length;
        return `<div class="fbx-leg ${bad ? 'bad' : 'near'}"><div class="fbx-legh"><b>${E(seg(i, n, o.pp || null))}</b><span class="fbx-tag ${bad ? 'bad' : 'near'}">${bad ? `${bad} ${bad === 1 ? 'kļūda' : 'kļūdas'}` : 'pielaidē'}</span></div>${miss.map(([k, c]) => `<div class="fbx-row"><span>${E(lbl(k))}</span><em class="${fbTone(c)}">${E(fbText(c, k, o.tl?.[i]))}</em></div>`).join('')}</div>`; }).join('');
    const clean = grid.map((items, i) => ({ i, ok: !items.some(([, c]) => c > 1) })).filter(x => x.ok);
    const tile = (v, l, c) => `<div class="fbx-tile ${c}"><b>${v}</b><span>${l}</span></div>`;
    const mins = o.dur ? Math.max(1, Math.round(o.dur / 60)) : 0;
    return `<div class="student fbx"><section class="card fbx-hero"><p class="fbx-k">Tavs rezultāts</p><h1>${E(o.name || '—')}</h1>` +
        `<div class="fbx-ring ${tone}" style="--p:${o.pct}"><div><b>${o.pct}%</b><span>${pts(o.pt[0])} no ${pts(o.pt[1])} p.</span></div></div>` +
        `<div class="fbx-mark">${o.lv ? `<span class="lvl lvl-${o.lv}">${o.lv}</span><span class="muted">${E(LEVELS[o.lv] || '')}</span>` : ''}${o.gr !== '' && o.gr != null ? `<span class="fbx-grade">${o.gr} balles</span>` : ''}</div>` +
        `<div class="fbx-tiles">${tile(okN, 'precīzi', 'ok')}${tile(nearN, 'pielaidē', 'near')}${tile(badN, 'kļūdas', 'bad')}${tile(empty, 'tukši', 'empty')}</div>` +
        `<p class="fbx-meta">${n} ${n === 1 ? 'posms' : 'posmi'} · ${okN + nearN + badN + empty} vērtēti lauki${mins ? ` · darbs ${mins} min` : ''}</p></section>` +
        `<section class="card"><h2 class="fbx-h">Pa lauku veidiem</h2><div class="fbx-fields">${bars}</div></section>` +
        (legs.length ? `<section class="card"><h2 class="fbx-h">Kur jāpārbauda</h2><p class="fbx-sub">Posmi, kuros ir kļūda vai pielaide. Pārējie lauki šajos posmos — precīzi.</p><div class="fbx-legs">${legHtml}</div></section>` : '') +
        (clean.length ? `<section class="card"><h2 class="fbx-h">Bez kļūdām</h2><div class="fbx-clean">${clean.map(x => `<span>${E(seg(x.i, n, o.pp || null))}</span>`).join('')}</div></section>` : '') +
        `<section class="card fbx-help"><h2 class="fbx-h">Ko nozīmē</h2><dl><dt><i class="ok"></i>Precīzi</dt><dd>Atbilde sakrīt ar pareizo.</dd><dt><i class="near"></i>Pielaidē</dt><dd>Atbilde nav gluži precīza, bet atšķirība ir tik maza, ka instruktors to pieļauj${o.nc != null && o.nc < 100 ? ` — par to saņem ${o.nc} % no punktiem` : ' — punkti tiek ieskaitīti'}.</dd><dt><i class="bad"></i>Kļūda</dt><dd>Atšķirība lielāka par pieļauto vai atbilde nav pareizā formā. Koordinātēm norādīts, kura daļa nepareiza (X — pirmie 4 cipari, Y — pēdējie 4), leņķim un attālumam — aptuvena novirze.</dd><dt><i class="empty"></i>Tukšs</dt><dd>Lauks nav aizpildīts.</dd></dl></section>` +
        `<p class="fbx-note">Pareizās atbildes netiek rādītas. Skats pieejams vēl <b id="fbLeft">${Math.ceil(left / 60000)} min</b> un šajā ierīcē netiek saglabāts.<br>Jautājumus pārrunā ar instruktoru.</p></div>`;
}

// Instruktora rādīšanas skats (ārpus #app): liels QR ar vārdu, pārslēgšana pa darbiem, automātiska rādīšana.
let fbShow = null;
async function openFeedbackShow(list, start = 0) {
    if (!list.length) return;
    closeFeedbackShow(false);
    const el = document.createElement('div'); el.id = 'fbShow'; el.className = 'fbs'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Rezultāta kods skolēnam');
    el.innerHTML = `<header class="fbs-top"><b>Rezultāts skolēnam</b><span class="spacer"></span><button type="button" class="fbs-btn" data-fb="auto" aria-pressed="false">Automātiski</button><button type="button" class="fbs-btn fbs-close" data-fb="close">Aizvērt</button></header>
<div class="fbs-main"><div class="fbs-info"><p class="fbs-n" id="fbsN"></p><h1 id="fbsName"></h1><p class="fbs-hint">Skolēna iesnieguma skatā izvēlies „Skenēt rezultāta QR”. Vari izmantot arī telefona kameru, ja saiti atver tajā pašā vidē, kurā pildīji kartīti.</p><p class="fbs-hint">Pareizās atbildes netiek rādītas. Kods derīgs ${FB_MINUTES} minūtes.</p>${qrDisplayControl()}</div><div class="fbs-qr"><canvas id="fbsCanvas" aria-label="Rezultāta QR"></canvas></div></div>
<footer class="fbs-foot"><button type="button" class="fbs-btn" data-fb="prev">← Iepriekšējais</button><div class="fbs-prog" aria-hidden="true"><i id="fbsProg"></i></div><button type="button" class="fbs-btn" data-fb="next">Nākamais →</button></footer>`;
    document.body.append(el); document.body.classList.add('scan-open');
    fbShow = { el, list, i: start, auto: 0 };
    el.addEventListener('click', e => {
        const a = e.target.closest('[data-fb]')?.dataset.fb; if (!a) return;
        if (a === 'close') closeFeedbackShow();
        if (a === 'prev') fbGo(fbShow.i - 1);
        if (a === 'next') fbGo(fbShow.i + 1);
        if (a === 'auto') { const on = !fbShow.auto; clearInterval(fbShow.auto); fbShow.auto = on ? setInterval(() => fbGo((fbShow.i + 1) % fbShow.list.length), 6000) : 0; e.target.closest('button').setAttribute('aria-pressed', on); }
    });
    try { fbShow.wake = await navigator.wakeLock?.request('screen'); } catch { }
    el.querySelector('.fbs-close').focus();
    await fbGo(start);
}
async function fbGo(i) {
    if (!fbShow) return;
    const n = fbShow.list.length; i = Math.max(0, Math.min(n - 1, i)); fbShow.i = i;
    const s = subs[fbShow.list[i]];
    $('fbsName').textContent = s.name || '—'; $('fbsN').textContent = `${i + 1} no ${n}${s.group ? ', ' + s.group : ''}`;
    $('fbsProg').style.width = Math.round((i + 1) / n * 100) + '%';
    fbShow.el.querySelector('[data-fb=prev]').disabled = i === 0; fbShow.el.querySelector('[data-fb=next]').disabled = i === n - 1 && !fbShow.auto;
    try { drawQR(await feedbackLink(s), $('fbsCanvas')); } catch (e) { $('fbsName').textContent = e.message; }
}
function closeFeedbackShow(rerender = true) {
    if (!fbShow) return;
    const o = fbShow; fbShow = null; clearInterval(o.auto); try { o.wake?.release(); } catch { }
    o.el.remove(); document.body.classList.remove('scan-open');
    if (rerender) render();
}
