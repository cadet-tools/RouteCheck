// Rezultāta kods skolēnam (6.3).
// Instruktors parāda QR; skolēns to atver savā telefonā tajā pašā pārlūkā, kurā pildīja darbu.
// Saturs: kopējais rezultāts un katram laukam — precīzi / pielaidē / kļūda ar aptuvenu novirzi (intervālā, bez zīmes).
// Pareizās atbildes netiek iekļautas, un no intervāla tās nevar atjaunot.
// Šifrēts ar atslēgu no uzdevuma ID un skolēna mēģinājuma ID — atvērt var tikai skolēna paša ierīce.
// Derīgs FB_MINUTES minūtes; skolēna ierīcē nekas netiek saglabāts.
const FB_MINUTES = 20, FB_INFO = 'routecheck-fb1|';
// Kodi: 0 nevērtē, 1 precīzi, 2 pielaidē, 3 nav atbildes, 4 nepareizs formāts, 5–8 novirzes intervāls, 9 atšķirīgs teksts.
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
        const m = Math.hypot(+v.slice(0, 4) - +p.slice(0, 4), +v.slice(4) - +p.slice(4)) * 10;
        return 5 + band(m, [100, 300, 1000]);
    }
    const vN = Number(v.replace(',', '.')), pN = Number(p.replace(',', '.'));
    if (!Number.isFinite(vN) || !Number.isFinite(pN)) return 4;
    if (kind === 'angle') return 5 + band(Math.abs(((vN - pN + 540) % 360) - 180), [10, 30, 90]);
    return 5 + band(pN > 0 ? Math.abs(vN - pN) / pN * 100 : 100, [10, 25, 50]);
}
function fbText(code, k) {
    return ['', 'Precīzi', 'Pielaidē', 'Nav atbildes', 'Nepareizs formāts', ...[0, 1, 2, 3].map(i => FB_BANDS[fbKind(k)]?.[i] || 'Kļūda'), 'Neatbilst'][code] || '';
}
const fbTone = code => code === 1 ? 'ok' : code === 2 ? 'near' : code ? 'bad' : 'off';
async function fbKey(taskId, attemptId) {
    const h = await crypto.subtle.digest('SHA-256', enc.encode(FB_INFO + taskId + '|' + attemptId));
    return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
// Rezultāta saturs (bez pareizajām atbildēm). Izmanto arī instruktora simulācija.
function feedbackData(s, pp = publicTask?.pts) {
    const r = assess(s), mk = markOf(r.pct);
    return { v: 1, exp: now() + FB_MINUTES * 60000, name: String(s.name || '').slice(0, 60), pct: r.pct, lv: mk.level, gr: mk.grade, pt: [r.points, r.total], c: [r.ok, r.near, r.bad], f: fields.map(([k]) => k), ...(pp ? { pp } : {}), r: r.rows.map(row => fields.map(([k]) => fbCode(row[k], k)).join('')) };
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
async function openFeedback(value) {
    const raw = extract(value, 'result'), dot = raw.lastIndexOf('.'), taskId = raw.slice(0, dot), data = unb64(raw.slice(dot + 1));
    if (dot < 1 || data.length < 30) throw Error('Rezultāta kods ir bojāts. Lūdz instruktoram parādīt to vēlreiz.');
    let draft = null; try { draft = JSON.parse(localStorage.getItem('routecheck:draft:' + taskId) || 'null'); } catch { }
    if (!draft?.attempt) throw Error('Šajā pārlūkā nav tava darba šim uzdevumam. Atver kodu tajā pašā telefonā un pārlūkā, kurā pildīji kartīti.');
    let body;
    try { body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, await fbKey(taskId, draft.attempt), data.slice(12))); }
    catch { throw Error('Šis rezultāts nav tavs vai ir no cita mēģinājuma. Pagaidi, kad instruktors parāda tavu kodu.'); }
    const o = JSON.parse(dec.decode(body[0] === 1 ? await unzip(body.slice(1)) : body.slice(1)));
    if (o.v !== 1 || !Array.isArray(o.r) || !Array.isArray(o.f)) throw Error('Nederīgs rezultāta kods.');
    if (now() > o.exp + 120000) throw Error('Šis rezultāta kods vairs nav derīgs. Lūdz instruktoram parādīt to vēlreiz.');
    fbView = { ...o };
    return fbView;
}
function feedbackPage() {
    if (!fbView) return unlockErrorPage();
    const o = fbView, left = Math.max(0, o.exp - now());
    if (!left) { fbView = null; return `<section class="student card center"><h1>Skatīšanas laiks beidzies</h1><p class="lead" style="margin:10px auto 0">Ja vēlies apskatīt vēlreiz, lūdz instruktoram parādīt tavu rezultāta kodu.</p></section>`; }
    const lbl = k => (fields.find(f => f[0] === k)?.[1] || k).replace(' (8 cipari)', '');
    const tone = o.lv === 'AP' ? 'ok' : o.lv === 'DA' ? 'near' : o.lv === 'NA' ? 'bad' : '';
    // Rāda tikai laukus ar kļūdu vai pielaidi. Savas atbildes netiek rādītas — citādi ekrānuzņēmums kļūtu par pareizo atbilžu lapu.
    const rows = o.r.map((row, i) => ({ i, items: o.f.map((k, j) => [k, +row[j]]).filter(([, c]) => c) }));
    const legs = rows.filter(x => x.items.some(([, c]) => c > 1)).map(({ i, items }) => {
        const miss = items.filter(([, c]) => c > 1), bad = miss.filter(([, c]) => c > 2).length, okN = items.length - miss.length;
        return `<section class="card fb-leg ${bad ? 'has-bad' : ''}"><div class="fb-leg-h"><b>${E(seg(i, o.r.length, o.pp || null))}</b>${bad ? `<span class="chip bad">${bad} ${bad === 1 ? 'kļūda' : 'kļūdas'}</span>` : '<span class="chip warn">pielaidē</span>'}</div>` +
            miss.map(([k, c]) => `<div class="fb-row ${fbTone(c)}"><span class="fb-l">${E(lbl(k))}</span><span class="fb-s">${E(fbText(c, k))}</span></div>`).join('') +
            (okN ? `<p class="muted small fb-more">Pārējie ${okN} lauki — precīzi.</p>` : '') + `</section>`;
    }).join('');
    const clean = rows.filter(x => !x.items.some(([, c]) => c > 1));
    const cleanHtml = clean.length ? `<section class="card"><div class="fb-leg-h"><b>Bez kļūdām</b><span class="chip ok">${clean.length} ${clean.length === 1 ? 'posms' : 'posmi'}</span></div><div class="fb-clean">${clean.map(x => `<span>${E(seg(x.i, o.r.length, o.pp || null))}</span>`).join('')}</div></section>` : '';
    return `<div class="student fb"><section class="card fb-top"><p class="muted">Tavs rezultāts</p><h1>${E(o.name || '—')}</h1><div class="fb-score"><span class="v">${o.pct}%</span>${o.lv ? `<span class="lvl lvl-${o.lv}">${o.lv}</span>` : ''}${o.gr !== '' && o.gr != null ? `<span class="grade">${o.gr} balles</span>` : ''}</div>` +
        `<p class="muted">${pts(o.pt[0])} no ${pts(o.pt[1])} punktiem</p><div class="tally"><span class="chip ok">${o.c[0]} precīzi</span><span class="chip warn">${o.c[1]} pielaidē</span><span class="chip bad">${o.c[2]} kļūdas</span></div>` +
        `<div class="fb-bar ${tone}"><i style="width:${o.pct}%"></i></div></section>${legs}${cleanHtml}` +
        `<p class="note">Pareizās atbildes netiek rādītas — novirze norādīta aptuveni. Skats pieejams vēl <b id="fbLeft">${Math.ceil(left / 60000)} min</b> un šajā ierīcē netiek saglabāts. Jautājumus pārrunā ar instruktoru.</p></div>`;
}

// Instruktora rādīšanas skats (ārpus #app): liels QR ar vārdu, pārslēgšana pa darbiem, automātiska rādīšana.
let fbShow = null;
async function openFeedbackShow(list, start = 0) {
    if (!list.length) return;
    closeFeedbackShow(false);
    const el = document.createElement('div'); el.id = 'fbShow'; el.className = 'fbs'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Rezultāta kods skolēnam');
    el.innerHTML = `<header class="fbs-top"><b>Rezultāts skolēnam</b><span class="spacer"></span><button type="button" class="fbs-btn" data-fb="auto" aria-pressed="false">Automātiski</button><button type="button" class="fbs-btn fbs-close" data-fb="close">Aizvērt</button></header>
<div class="fbs-main"><div class="fbs-info"><p class="fbs-n" id="fbsN"></p><h1 id="fbsName"></h1><p class="fbs-hint">Noskenē ar sava telefona kameru un atver tajā pašā pārlūkā, kurā pildīji kartīti. Kodu var atvērt tikai tavs telefons.</p><p class="fbs-hint">Pareizās atbildes netiek rādītas. Kods derīgs ${FB_MINUTES} minūtes.</p></div><div class="fbs-qr"><canvas id="fbsCanvas" aria-label="Rezultāta QR"></canvas></div></div>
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
