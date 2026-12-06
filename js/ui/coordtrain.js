// Koordinātu atkārtojums pirms darba (pēc CADET.LV nodarbības „Topogrāfija: koordinātes”).
// Metode „mājā iekšā, pa trepēm augšā”: vispirms vertikālā līnija (pa labi), tad horizontālā (uz augšu).
// 4 cipari — kvadrāts (1 km), 6 cipari — kvadrāts dalīts 10 daļās (~100 m), 8 cipari — katra daļa vēl 10 daļās (~10 m).
// Katram skolēnam savi nejauši skaitļi, lai atbildi nevar pārrakstīt.
function newCoordEx() { const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); return { sx: r(12, 88), sy: r(12, 88), cx: r(1, 8), cy: r(1, 8), fx: r(1, 8), fy: r(1, 8), q: r(0, 3) }; }
let coordEx = newCoordEx(), coordTries = 0, coordShow = false;
function coordAnswer(k, e = coordEx) { return k === 'c4' ? `${e.sx}${e.sy}` : k === 'c6' ? `${e.sx}${e.cx}${e.sy}${e.cy}` : `${e.sx}${e.cx}${e.fx}${e.sy}${e.cy}${e.fy}`; }
// Paskaidro, kura daļa ir nepareiza (X/Y, secība, ciparu skaits).
function coordFeedback(k, v) {
    const want = coordAnswer(k), half = want.length / 2;
    if (v.length !== want.length) return `Vajag ${want.length} ciparus (tagad ${v.length}).`;
    if (v === want.slice(half) + want.slice(0, half)) return 'Secība nav pareiza: vispirms vertikālā līnija (pa labi), tad horizontālā (uz augšu) — „mājā iekšā, pa trepēm augšā”.';
    const xOk = v.slice(0, half) === want.slice(0, half), yOk = v.slice(half) === want.slice(half);
    if (xOk && !yOk) return 'Pirmā daļa (pa labi) ir pareiza. Pārbaudi otro daļu — uz augšu.';
    if (!xOk && yOk) return 'Otrā daļa (uz augšu) ir pareiza. Pārbaudi pirmo daļu — pa labi.';
    if (k !== 'c4' && v.slice(0, 2) === want.slice(0, 2) && v.slice(half, half + 2) === want.slice(half, half + 2)) return 'Kvadrāts ir pareizs. Pārbaudi, cik iedaļas objekts atrodas no kvadrāta kreisās un apakšējās malas.';
    return 'Nav pareizi. Sāc ar kvadrātu: līnija pa kreisi no objekta un līnija zem objekta.';
}
// Kartes krāsas nāk no CSS mainīgajiem (--map-*), lai tēmas tās var mainīt.
function mapPalette() {
    try { const cs = getComputedStyle(document.documentElement), g = n => cs.getPropertyValue('--map-' + n).trim(); const p = { paper: g('paper'), grid: g('grid'), fine: g('fine'), ink: g('ink'), obj: g('obj'), hi: g('hi') }; if (p.paper) return p; } catch { }
    return { paper: 'white', grid: 'navy', fine: 'silver', ink: 'black', obj: 'red', hi: 'rgba(0,128,0,.15)' };
}
function objMark(x, y) { const MAP = mapPalette(); return `<g aria-label="objekts"><path d="M${x} ${y - 9}l8 13h-16z" fill="none" stroke="${MAP.obj}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="2.4" fill="${MAP.obj}"/></g>`; }
function svgWrap(w, h, body, label) { const MAP = mapPalette(); return `<svg class="coordmap" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="Barlow,system-ui,sans-serif"><rect width="${w}" height="${h}" rx="10" fill="${MAP.paper}"/>${body}</svg>`; }
// 4 cipari: 3×3 kvadrāti, līnijas ar numuriem; objekts kvadrātā (sx, sy).
function svgC4(e = coordEx, show = false) {
    const MAP = mapPalette();
    const xs = [50, 130, 210, 290], ys = [262, 182, 102, 22], ox = 130 + 80 * (e.cx + 0.5) / 10, oy = 182 - 80 * (e.cy + 0.5) / 10;
    let b = '';
    if (show) b += `<rect x="130" y="102" width="80" height="80" fill="${MAP.hi}"/>`;
    xs.forEach((x, i) => { b += `<line x1="${x}" y1="14" x2="${x}" y2="270" stroke="${MAP.grid}" stroke-width="1.6"/><text x="${x}" y="292" text-anchor="middle" font-size="15" font-weight="700" fill="${MAP.ink}">${e.sx - 1 + i}</text>`; });
    ys.forEach((y, i) => { b += `<line x1="42" y1="${y}" x2="298" y2="${y}" stroke="${MAP.grid}" stroke-width="1.6"/><text x="30" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="${MAP.ink}">${e.sy - 1 + i}</text>`; });
    if (show) b += `<path d="M50 182H130" stroke="${MAP.obj}" stroke-width="3" marker-end="url(#ah)"/><path d="M130 182V182" /><circle cx="130" cy="182" r="6" fill="${MAP.obj}"/><text x="88" y="176" font-size="12" fill="${MAP.obj}" text-anchor="middle">1. pa labi</text><text x="136" y="198" font-size="12" fill="${MAP.obj}">2. uz augšu</text>`;
    return svgWrap(310, 305, b + objMark(ox, oy), 'Koordinātu tīkls ar objektu');
}
// 6 cipari: viens kvadrāts, dalīts 10×10; objekts šūnā (cx, cy).
function svgC6(e = coordEx, show = false) {
    const MAP = mapPalette();
    const L = 46, B = 266, S = 230, ox = L + S * (e.cx + 0.3) / 10, oy = B - S * (e.cy + 0.3) / 10;
    let b = '';
    for (let i = 1; i < 10; i++) { const p = S * i / 10; b += `<line x1="${L + p}" y1="${B - S}" x2="${L + p}" y2="${B}" stroke="${MAP.fine}" stroke-width="1"/><line x1="${L}" y1="${B - p}" x2="${L + S}" y2="${B - p}" stroke="${MAP.fine}" stroke-width="1"/><text x="${L + p}" y="${B + 14}" text-anchor="middle" font-size="11" fill="${MAP.ink}">${i}</text><text x="${L - 8}" y="${B - p + 4}" text-anchor="end" font-size="11" fill="${MAP.ink}">${i}</text>`; }
    b += `<rect x="${L}" y="${B - S}" width="${S}" height="${S}" fill="none" stroke="${MAP.grid}" stroke-width="2.4"/>`;
    b += `<text x="${L}" y="${B + 32}" text-anchor="middle" font-size="16" font-weight="700" fill="${MAP.grid}">${e.sx}</text><text x="${L + S}" y="${B + 32}" text-anchor="middle" font-size="16" font-weight="700" fill="${MAP.grid}">${e.sx + 1}</text><text x="${L - 26}" y="${B + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="${MAP.grid}">${e.sy}</text><text x="${L - 26}" y="${B - S + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="${MAP.grid}">${e.sy + 1}</text>`;
    if (show) { const gx = L + S * e.cx / 10, gy = B - S * e.cy / 10; b += `<path d="M${ox} ${oy}V${B}M${ox} ${oy}H${L}" stroke="${MAP.obj}" stroke-width="2" stroke-dasharray="5 4"/><rect x="${gx}" y="${gy - S / 10}" width="${S / 10}" height="${S / 10}" fill="${MAP.hi}" stroke="${MAP.obj}"/>`; }
    return svgWrap(300, 310, b + objMark(ox, oy), 'Kvadrāts, sadalīts 10 daļās, ar objektu');
}
// 8 cipari: kvadrāts ar iezīmētu šūnu (cx, cy) un palielināta šūna, dalīta vēl 10 daļās; objekts (fx, fy).
function svgC8(e = coordEx, show = false, vertical = (typeof innerWidth === 'number' && innerWidth < 640)) {
    const MAP = mapPalette();
    const L = vertical ? 50 : 40, B = 236, S = 200, gx = L + S * e.cx / 10, gy = B - S * (e.cy + 1) / 10;
    let a = '';
    for (let i = 1; i < 10; i++) { const p = S * i / 10; a += `<line x1="${L + p}" y1="${B - S}" x2="${L + p}" y2="${B}" stroke="${MAP.fine}"/><line x1="${L}" y1="${B - p}" x2="${L + S}" y2="${B - p}" stroke="${MAP.fine}"/><text x="${L + p}" y="${B + 13}" text-anchor="middle" font-size="10" fill="${MAP.ink}">${i}</text><text x="${L - 6}" y="${B - p + 4}" text-anchor="end" font-size="10" fill="${MAP.ink}">${i}</text>`; }
    a += `<rect x="${L}" y="${B - S}" width="${S}" height="${S}" fill="none" stroke="${MAP.grid}" stroke-width="2.2"/><rect x="${gx}" y="${gy}" width="${S / 10}" height="${S / 10}" fill="${MAP.hi}" stroke="${MAP.obj}" stroke-width="2"/>`;
    a += `<text x="${L}" y="${B + 30}" text-anchor="middle" font-size="15" font-weight="700" fill="${MAP.grid}">${e.sx}</text><text x="${L - 24}" y="${B + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="${MAP.grid}">${e.sy}</text>`;
    // Palielinātā šūna (kā koordināšu noteicējs / protraktors).
    const ZL = vertical ? 30 : 300, ZB = vertical ? 520 : 236, ZS = vertical ? 230 : 200, ox = ZL + ZS * (e.fx + 0.3) / 10, oy = ZB - ZS * (e.fy + 0.3) / 10;
    let z = `<path d="${vertical ? `M${gx} ${gy + S / 10}L${ZL} ${ZB - ZS}M${gx + S / 10} ${gy + S / 10}L${ZL + ZS} ${ZB - ZS}` : `M${gx + S / 10} ${gy}L${ZL} ${ZB - ZS}M${gx + S / 10} ${gy + S / 10}L${ZL} ${ZB}`}" stroke="${MAP.obj}" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>`;
    for (let i = 1; i < 10; i++) { const p = ZS * i / 10; z += `<line x1="${ZL + p}" y1="${ZB - ZS}" x2="${ZL + p}" y2="${ZB}" stroke="${MAP.fine}"/><line x1="${ZL}" y1="${ZB - p}" x2="${ZL + ZS}" y2="${ZB - p}" stroke="${MAP.fine}"/><text x="${ZL + p}" y="${ZB + 13}" text-anchor="middle" font-size="10" fill="${MAP.ink}">${i}</text><text x="${ZL + ZS + 6}" y="${ZB - p + 4}" font-size="10" fill="${MAP.ink}">${i}</text>`; }
    z += `<rect x="${ZL}" y="${ZB - ZS}" width="${ZS}" height="${ZS}" fill="none" stroke="${MAP.obj}" stroke-width="2"/><text x="${ZL + ZS / 2}" y="${ZB + 32}" text-anchor="middle" font-size="12" fill="${MAP.ink}">palielināta iezīmētā daļa</text>`;
    if (show) z += `<path d="M${ox} ${oy}V${ZB}M${ox} ${oy}H${ZL}" stroke="${MAP.obj}" stroke-width="2" stroke-dasharray="5 4"/>`;
    return svgWrap(vertical ? 290 : 530, vertical ? 565 : 280, a + z + objMark(ox, oy), 'Kvadrāts ar iezīmētu daļu un palielinājums');
}
const POINT_Q = [
    ['ģeodēziskajam punktam (trīsstūris)', 'c'], ['dūmenim', 'b'], ['atsevišķam kokam', 'r'], ['tornim', 'l'],
];
const POINT_OPTS = [['c', 'Figūras ģeometriskajā centrā'], ['b', 'Apzīmējuma pamatnes vidū'], ['r', 'Taisnā leņķa virsotnē pie pamatnes'], ['l', 'Apakšējās figūras ģeometriskajā centrā']];
// Pamācības solis koordinātu atkārtojumam.
function coordStep(k) {
    const e = coordEx, inp = (n, ph) => `<label for="tCoord" class="mt">Ieraksti ${n} ciparus vienā laukā</label><input id="tCoord" class="mono" inputmode="numeric" maxlength="${n}" autocomplete="off" placeholder="${ph}" value="${E(tutorialCoord)}">`;
    const sol = coordTries >= 2 ? `<div class="row mt-s">${btn(coordShow ? 'Paslēpt risinājumu' : 'Rādīt risinājumu', 'coordShow', '', 'sm ghost')}</div>` : '';
    if (k === 'c4') return `<h2>Atkārtojums: 4 ciparu koordinātes</h2><p class="lead">4 cipari nosaka kvadrātu (1×1 km). Metode „mājā iekšā, pa trepēm augšā”: vispirms vertikālā līnija pa kreisi no objekta, tad horizontālā līnija zem objekta.</p><div class="coordbox">${svgC4(e, coordShow)}</div>${coordShow ? `<p class="hint">Kvadrāta kreisā apakšējā stūra līnijas: ${e.sx} un ${e.sy} → <b class="mono">${coordAnswer('c4')}</b></p>` : ''}${inp(4, 'piem. 4737')}${sol}`;
    if (k === 'c6') return `<h2>6 ciparu koordinātes</h2><p class="lead">Kvadrātu sadala 10 daļās (~100 m). Pēc kvadrāta līnijas pieraksti, cik daļas objekts atrodas pa labi; pēc horizontālās — cik daļas uz augšu. Pierakstā: ${e.sx} _ ${e.sy} _.</p><div class="coordbox">${svgC6(e, coordShow)}</div>${coordShow ? `<p class="hint">${e.sx} ${e.cx} ${e.sy} ${e.cy} → <b class="mono">${coordAnswer('c6')}</b></p>` : ''}${inp(6, 'piem. 474375')}${sol}`;
    if (k === 'c8') return `<h2>8 ciparu koordinātes</h2><p class="lead">Katru no 10 daļām dala vēl 10 daļās (~10 m), kā ar koordināšu noteicēju. Pierakstā katrai asij: kvadrāta līnija, daļa, iedaļa. Tieši tā raksta RouteCheck koordinātu laukā — 8 cipari bez atstarpēm.</p><div class="coordbox wide">${svgC8(e, coordShow)}</div>${coordShow ? `<p class="hint">X: ${e.sx} ${e.cx} ${e.fx}, Y: ${e.sy} ${e.cy} ${e.fy} → <b class="mono">${coordAnswer('c8')}</b></p>` : ''}${inp(8, '8 cipari')}${sol}`;
    if (k === 'point') { const [what] = POINT_Q[e.q]; return `<h2>Objekta noteikšanas punkts</h2><p class="lead">6 un 8 ciparu koordinātes nosaka konkrētam apzīmējuma punktam, lai visi nodotu koordinātes vienādi.</p><h3 class="mt">Kur nosaka koordinātes ${what}?</h3>${POINT_OPTS.map(([v, l]) => btn(l, 'tutorialChoice', v, 'choice ' + (tutorialChoice === v ? 'picked' : ''))).join('')}`; }
    return '';
}
function coordCheck(k) {
    if (k === 'point') { if (tutorialChoice !== POINT_Q[coordEx.q][1]) return tutorialChoice ? 'Nav pareizi. Padomā par apzīmējuma formu un mēģini vēlreiz.' : 'Izvēlies atbildi.'; return ''; }
    if (tutorialCoord === coordAnswer(k)) return '';
    coordTries++; return coordFeedback(k, tutorialCoord);
}
