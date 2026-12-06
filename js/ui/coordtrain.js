// Koordinātu atkārtojums kā interaktīva spēle (pēc CADET.LV nodarbības „Topogrāfija: koordinātes”).
// Metode „mājā iekšā, pa trepēm augšā”: vispirms vertikālā līnija (pa labi), tad horizontālā (uz augšu).
// 1. posms — atrodi kvadrātu (4 cipari), 2. — velc līnijas kvadrāta 10 daļās (6 cipari),
// 3. — koordināšu noteicējs: vēl 10 smalkās iedaļas (8 cipari). Atsevišķs solis — objekta noteikšanas punkts.
// Viens un tas pats objekts visos posmos; katram skolēnam savi nejauši skaitļi.
function newCoordEx() { const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); return { sx: r(12, 86), sy: r(12, 86), cx: r(1, 8), cy: r(1, 8), fx: r(1, 8), fy: r(1, 8), q: r(0, 3), seed: r(1, 9999) }; }
let coordEx = newCoordEx(), coordTries = 0, coordShow = false;
let game = { stage: 1, sq: null, four: '', xv: 0, yv: 0, msg: '', ok: '', pt: null, ptTries: 0 };
function resetGame() { game = { stage: 1, sq: null, four: '', xv: 0, yv: 0, msg: '', ok: '', pt: null, ptTries: 0 }; }
function coordAnswer(k, e = coordEx) { return k === 'c4' ? `${e.sx}${e.sy}` : k === 'c6' ? `${e.sx}${e.cx}${e.sy}${e.cy}` : `${e.sx}${e.cx}${e.fx}${e.sy}${e.cy}${e.fy}`; }
// Paskaidro, kura daļa ir nepareiza (X/Y, secība, ciparu skaits).
function coordFeedback(k, v) {
    const want = coordAnswer(k), half = want.length / 2;
    if (v.length !== want.length) return `Vajag ${want.length} ciparus (tagad ${v.length}).`;
    if (v === want.slice(half) + want.slice(0, half)) return 'Secība nav pareiza: vispirms vertikālā līnija (pa labi), tad horizontālā (uz augšu) — „mājā iekšā, pa trepēm augšā”.';
    const xOk = v.slice(0, half) === want.slice(0, half), yOk = v.slice(half) === want.slice(half);
    if (xOk && !yOk) return 'Pirmā daļa (pa labi) ir pareiza. Pārbaudi otro daļu — uz augšu.';
    if (!xOk && yOk) return 'Otrā daļa (uz augšu) ir pareiza. Pārbaudi pirmo daļu — pa labi.';
    return 'Nav pareizi. Sāc ar kvadrātu: līnija pa kreisi no objekta un līnija zem objekta.';
}
// Kartes krāsas nāk no CSS mainīgajiem (--map-*). Karte vienmēr ir „papīra” lapa ar malām — arī tumšajā režīmā, lai skaitļi būtu salasāmi.
function mapPalette() {
    try { const cs = getComputedStyle(document.documentElement), g = n => cs.getPropertyValue('--map-' + n).trim(); const p = { paper: g('paper'), sheet: g('sheet'), grid: g('grid'), fine: g('fine'), ink: g('ink'), obj: g('obj'), y: g('y'), hi: g('hi'), forest: g('forest'), water: g('water'), contour: g('contour'), road: g('road') }; if (p.paper) return { ...p, sheet: p.sheet || p.paper, y: p.y || p.grid }; } catch { }
    return { paper: '#F6F4EC', sheet: '#FFFFFF', grid: '#1F4E79', fine: '#A9BCCB', ink: '#1B2420', obj: '#C0392B', y: '#1F5FA8', hi: 'rgba(192,57,43,.12)', forest: '#D3E8BD', water: '#5B9BD5', contour: '#B7804F', road: '#2B2B2B' };
}
// Objekta patiesā vieta kvadrātā (0..1): smalkās iedaļas vidus — viennozīmīgi nolasāms visos tuvinājumos.
const objPos = (e = coordEx) => ({ x: (e.cx + (e.fx + 0.5) / 10) / 10, y: (e.cy + (e.fy + 0.5) / 10) / 10 });
// Objekts — ģeodēziskā punkta apzīmējums (trīsstūris ar punktu centrā); koordinātes nosaka punktā.
function objMark(x, y, M, k = 1) { return `<g pointer-events="none"><path d="M${x} ${y - 9 * k}l${8.5 * k} ${13.5 * k}h${-17 * k}z" fill="${M.paper}" fill-opacity=".85" stroke="${M.obj}" stroke-width="${2.2 * k}" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${2.4 * k}" fill="${M.obj}"/></g>`; }
// Kartes saturs (mežs, upe, augstumlīknes, ceļš), kas neaizsedz objekta kvadrātu (2. kolonna, 2. rinda no apakšas).
function terrain1(L, T, W, H, M, seed) {
    let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280, P = (fx, fy) => `${(L + W * fx).toFixed(1)} ${(T + H * fy).toFixed(1)}`;
    const blob = (cx, cy, rx, ry) => `<path d="M${P(cx - rx, cy)}C${P(cx - rx, cy - ry)} ${P(cx - rx * .2, cy - ry * 1.1)} ${P(cx + rx * .3, cy - ry)}S${P(cx + rx * 1.1, cy - ry * .2)} ${P(cx + rx, cy + ry * .2)}S${P(cx + rx * .1, cy + ry * 1.1)} ${P(cx - rx * .4, cy + ry)}S${P(cx - rx * 1.05, cy + ry * .4)} ${P(cx - rx, cy)}Z" fill="${M.forest}" stroke="#8DB36A" stroke-width=".8"/>`;
    let o = `<g pointer-events="none">` + blob(0.83, 0.2 + r() * 0.06, 0.15, 0.17) + blob(0.1, 0.16, 0.09, 0.12) + blob(0.36 + r() * 0.08, 0.88, 0.12, 0.09);
    for (let k = 0; k < 4; k++) { const c = 0.56 + k * 0.045; o += `<path d="M${P(c, 1)}C${P(c + 0.06, 0.75)} ${P(c - 0.04, 0.5)} ${P(c + 0.02 + k * 0.02, 0.36)}S${P(c + 0.1, 0.1)} ${P(c + 0.08, 0)}" fill="none" stroke="${M.contour}" stroke-width="${k === 2 ? 1.4 : .8}"/>`; }
    o += `<path d="M${P(0.97, 0)}C${P(0.9, 0.3)} ${P(1.02, 0.55)} ${P(0.9, 1)}" fill="none" stroke="${M.water}" stroke-width="3.4" stroke-linecap="round"/>`;
    o += `<path d="M${P(0, 0.74)}C${P(0.2, 0.7)} ${P(0.35, 0.76)} ${P(0.5, 0.73)}S${P(0.8, 0.66)} ${P(1, 0.7)}" fill="none" stroke="${M.road}" stroke-width="2.6"/><path d="M${P(0, 0.74)}C${P(0.2, 0.7)} ${P(0.35, 0.76)} ${P(0.5, 0.73)}S${P(0.8, 0.66)} ${P(1, 0.7)}" fill="none" stroke="#F2C14E" stroke-width="1"/>`;
    return o + '</g>';
}
const svgOpen = (w, h, label, extra = '') => `<svg class="coordmap" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="Barlow,system-ui,sans-serif" ${extra}>`;
// Kartes lapa: balta mala ar skaitļiem, iekšā karte ar dubultu rāmi kā topogrāfiskajā kartē.
const mapSheet = (w, h, L, T, W, H, M) => `<rect width="${w}" height="${h}" fill="${M.sheet}"/><rect x="${L}" y="${T}" width="${W}" height="${H}" fill="${M.paper}"/>`;
const frame = (L, T, W, H, M) => `<rect x="${L - 3}" y="${T - 3}" width="${W + 6}" height="${H + 6}" fill="none" stroke="${M.ink}" stroke-width="1" pointer-events="none"/><rect x="${L}" y="${T}" width="${W}" height="${H}" fill="none" stroke="${M.ink}" stroke-width="1.6" pointer-events="none"/>`;
const pill = (x, y, t, fill, size = 16) => { const w = String(t).length * size * 0.62 + 12; return `<rect x="${x - w / 2}" y="${y - size * 0.78}" width="${w}" height="${size * 1.12}" rx="${size * 0.5}" fill="${fill}"/><text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="#fff">${t}</text>`; };

// 1. posms: kartes fragments 4×3 kvadrāti; jāpieskaras kvadrātam ar objektu (tas vienmēr ir 2. kolonnā, 2. rindā no apakšas).
function stage1Svg(e = coordEx, M = mapPalette()) {
    const L = 46, T = 14, cw = 74, W = cw * 4, H = cw * 3, B = T + H, o = objPos(e), found = game.sq && game.sq[0] === 1 && game.sq[1] === 1;
    let s = svgOpen(L + W + 16, B + 36, 'Kartes fragments ar koordinātu tīklu', 'data-cg="map1"') + mapSheet(L + W + 16, B + 36, L, T, W, H, M) + terrain1(L, T, W, H, M, e.seed);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) {
        const picked = game.sq && game.sq[0] === c && game.sq[1] === r, ok = picked && found;
        s += `<rect data-sq="${c},${r}" x="${L + c * cw}" y="${B - (r + 1) * cw}" width="${cw}" height="${cw}" fill="${ok ? 'rgba(255,255,255,.35)' : picked ? M.hi : 'rgba(0,0,0,0)'}" class="cg-sq"/>`;
    }
    for (let i = 1; i < 4; i++) s += `<line x1="${L + i * cw}" y1="${T}" x2="${L + i * cw}" y2="${B}" stroke="${M.grid}" stroke-width="1.2" pointer-events="none"/>`;
    for (let j = 1; j < 3; j++) s += `<line x1="${L}" y1="${B - j * cw}" x2="${L + W}" y2="${B - j * cw}" stroke="${M.grid}" stroke-width="1.2" pointer-events="none"/>`;
    s += frame(L, T, W, H, M);
    if (found) s += `<g pointer-events="none"><rect x="${L + cw}" y="${B - 2 * cw}" width="${cw}" height="${cw}" fill="none" stroke="${M.ink}" stroke-width="2.4" stroke-dasharray="6 4"/><line x1="${L + cw}" y1="${T}" x2="${L + cw}" y2="${B + 4}" stroke="${M.obj}" stroke-width="3"/><line x1="${L - 4}" y1="${B - cw}" x2="${L + W}" y2="${B - cw}" stroke="${M.y}" stroke-width="3"/></g>`;
    for (let i = 0; i <= 4; i++) { const v = e.sx - 1 + i, x = L + i * cw; s += found && i === 1 ? pill(x, B + 25, v, M.obj) : `<text x="${x}" y="${B + 25}" text-anchor="middle" font-size="16" font-weight="700" fill="${M.ink}" pointer-events="none">${v}</text>`; }
    for (let j = 0; j <= 3; j++) { const v = e.sy - 1 + j, y = B - j * cw + 6; s += found && j === 1 ? pill(L - 22, y, v, M.y) : `<text x="${L - 9}" y="${y}" text-anchor="end" font-size="16" font-weight="700" fill="${M.ink}" pointer-events="none">${v}</text>`; }
    return s + objMark(L + cw * (1 + o.x), B - cw * (1 + o.y), M) + '</svg>';
}
// 2. un 3. posms: tuvināts kvadrāts ar lineālu (koordināšu noteicēju) apakšā un kreisajā malā.
// Skolēns velk sarkano marķieri pa apakšējo lineālu un zilo pa kreiso; cipars ir tā iedaļa, uz kuras stāv līnija.
function zoomSvg(stage, e = coordEx, M = mapPalette()) {
    const L = 64, T = 18, S = 260, B = T + S, fine = stage === 3, o = objPos(e), w = L + S + 46, h = B + 92;
    const objX = fine ? L + S * (e.fx + 0.5) / 10 : L + S * o.x, objY = fine ? B - S * (e.fy + 0.5) / 10 : B - S * o.y;
    const x0 = fine ? `${e.sx}${e.cx}` : `${e.sx}`, x1 = fine ? `${e.sx}${e.cx + 1}` : `${e.sx + 1}`, y0 = fine ? `${e.sy}${e.cy}` : `${e.sy}`, y1 = fine ? `${e.sy}${e.cy + 1}` : `${e.sy + 1}`;
    let s = svgOpen(w, h, fine ? 'Koordināšu noteicējs: 100 m kvadrāta daļa ar 10 iedaļām' : 'Kilometra kvadrāts ar 10 iedaļām', `data-cg="zoom" data-l="${L}" data-b="${B}" data-s="${S}"`) + mapSheet(w, h, L, T, S, S, M);
    if (!fine) { s += `<g pointer-events="none"><path d="M${L} ${T}h${S * .32}c-10 30-40 40-${S * .32} 46z" fill="${M.forest}" stroke="#8DB36A" stroke-width=".8"/>`; for (let k = 0; k < 3; k++) s += `<path d="M${L + S * (.72 + k * .07)} ${T}c-14 ${S * .3} 20 ${S * .55} 0 ${S}" fill="none" stroke="${M.contour}" stroke-width="${k === 1 ? 1.4 : .8}"/>`; s += '</g>'; }
    for (let i = 1; i < 10; i++) { const p = S * i / 10; s += `<line x1="${L + p}" y1="${T}" x2="${L + p}" y2="${B}" stroke="${M.fine}" stroke-width="${i === 5 ? 1.2 : .8}" pointer-events="none"/><line x1="${L}" y1="${B - p}" x2="${L + S}" y2="${B - p}" stroke="${M.fine}" stroke-width="${i === 5 ? 1.2 : .8}" pointer-events="none"/>`; }
    s += frame(L, T, S, S, M);
    // Lineāli: iedaļas cipars stāv uz līnijas (0 — kvadrāta kreisā/apakšējā līnija).
    s += `<rect x="${L - 10}" y="${B + 6}" width="${S + 20}" height="26" rx="4" fill="${M.paper}" stroke="${M.ink}" stroke-width="1" data-scale="x" class="cg-ruler"/><rect x="${L - 34}" y="${T - 10}" width="26" height="${S + 20}" rx="4" fill="${M.paper}" stroke="${M.ink}" stroke-width="1" data-scale="y" class="cg-ruler"/>`;
    for (let i = 0; i <= 10; i++) { const p = S * i / 10; s += `<g pointer-events="none"><line x1="${L + p}" y1="${B + 6}" x2="${L + p}" y2="${B + (i % 5 ? 12 : 15)}" stroke="${M.ink}" stroke-width="1.2"/><line x1="${L - 8}" y1="${B - p}" x2="${L - (i % 5 ? 14 : 17)}" y2="${B - p}" stroke="${M.ink}" stroke-width="1.2"/>${i < 10 ? `<text x="${L + p}" y="${B + 28}" text-anchor="middle" font-size="12" font-weight="600" fill="${M.ink}">${i}</text><text x="${L - 23}" y="${B - p + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="${M.ink}">${i}</text>` : ''}</g>`; }
    // Kvadrāta līniju numuri stūros.
    s += `<g pointer-events="none" font-weight="700" font-size="15" fill="${M.ink}"><text x="${L}" y="${B + 52}" text-anchor="middle">${x0}</text><text x="${L + S}" y="${B + 52}" text-anchor="middle">${x1}</text><text x="${L + S + 8}" y="${B + 5}">${y0}</text><text x="${L + S + 8}" y="${T + 5}">${y1}</text></g>`;
    s += objMark(objX, objY, M, fine ? 1.6 : 1.2);
    const lx = S * game.xv / 10, ly = -S * game.yv / 10;
    s += `<g class="cg-line" data-drag="x" tabindex="0" role="slider" aria-label="Sarkanā līnija pa labi" aria-valuemin="0" aria-valuemax="9" aria-valuenow="${game.xv}" transform="translate(${lx} 0)"><line x1="${L}" y1="${T}" x2="${L}" y2="${B + 34}" stroke="rgba(0,0,0,0)" stroke-width="30"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="${M.obj}" stroke-width="2.6"/>${pill(L, B + 72, game.xv, M.obj, 15).replace('<rect', '<rect class="cg-knob"')}<path d="M${L - 7} ${B + 44}l7 -10l7 10z" fill="${M.obj}"/></g>`;
    s += `<g class="cg-line" data-drag="y" tabindex="0" role="slider" aria-label="Zilā līnija uz augšu" aria-valuemin="0" aria-valuemax="9" aria-valuenow="${game.yv}" transform="translate(0 ${ly})"><line x1="${L - 36}" y1="${B}" x2="${L + S}" y2="${B}" stroke="rgba(0,0,0,0)" stroke-width="30"/><line x1="${L}" y1="${B}" x2="${L + S}" y2="${B}" stroke="${M.y}" stroke-width="2.6"/>${pill(L - 50, B + 5, game.yv, M.y, 15)}<path d="M${L - 40} ${B - 7}l10 7l-10 7z" fill="${M.y}"/></g>`;
    return s + '</svg>';
}
// Koordinātu cipari, kas aizpildās spēles gaitā (pelēki — jau zināmi, krāsaini — tie, ko pašlaik nosaki).
function slots(parts) { return `<div class="cg-slots" aria-live="polite">${parts.map(p => p === '|' ? '<span class="cg-sep"></span>' : p).map(p => typeof p === 'string' ? p : (([v, cls]) => `<span class="cg-slot ${cls || ''}">${v === '' || v === null || v === undefined ? '·' : E(v)}</span>`)(p)).join('')}</div>`; }
function gameStep() {
    const e = coordEx, st = game.stage;
    const head = (n, t, lead) => `<div class="cg-head"><span class="cg-stage">${n}/3</span><h2>${t}</h2></div><p class="lead">${lead}</p>`;
    const msg = game.msg ? `<div class="tutorial-error" role="alert">${E(game.msg)}</div>` : game.ok ? `<div class="cg-ok" role="status">${E(game.ok)}</div>` : '';
    if (st === 1) {
        const found = game.sq && game.sq[0] === 1 && game.sq[1] === 1;
        return head(1, 'Atrodi kvadrātu', found ? 'Sarkanā līnija ir pa kreisi no objekta, zilā — zem tā. Nolasi to numurus malā: vispirms sarkanās (pa labi), tad zilās (uz augšu).' : 'Pieskaries kvadrātam, kurā atrodas objekts △.') +
            `<div class="coordbox cg-box">${stage1Svg()}</div>${found ? `<label for="tFour" class="mt">Kvadrāta koordinātes (4 cipari)</label><div class="cg-answer"><input id="tFour" class="mono cg-in" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="····" value="${E(game.four)}">${btn('Pārbaudīt', 'cgCheck', '4', 'primary')}</div>` : ''}` + msg;
    }
    if (st === 2) return head(2, '6 cipari — 100 m', 'Kvadrāts sadalīts 10 daļās. Velc sarkano marķieri pa apakšējo lineālu un zilo pa kreiso, līdz līnijas ir tieši pa kreisi no objekta un zem tā.') +
        `<div class="coordbox cg-box">${zoomSvg(2)}</div>${slots([[e.sx, 'fixed'], [game.xv, 'live x'], '|', [e.sy, 'fixed'], [game.yv, 'live y']])}<div class="cg-actions">${btn('Pārbaudīt', 'cgCheck', '6', 'primary')}</div>` + msg;
    if (st === 3) return head(3, '8 cipari — 10 m', 'Tagad redzama tikai tā 100 m daļa, kurā ir objekts, sadalīta vēl 10 iedaļās. Novieto līnijas tāpat kā iepriekš.') +
        `<div class="coordbox cg-box">${zoomSvg(3)}</div>${slots([[e.sx, 'fixed'], [e.cx, 'fixed'], [game.xv, 'live x'], '|', [e.sy, 'fixed'], [e.cy, 'fixed'], [game.yv, 'live y']])}<div class="cg-actions">${btn('Pārbaudīt', 'cgCheck', '8', 'primary')}</div>` + msg;
    return `<div class="cg-head"><span class="cg-stage ok">✓</span><h2>8 ciparu koordinātes</h2></div><p class="lead">Tieši tā tās raksta RouteCheck koordinātu laukā: 8 cipari bez atstarpēm, vispirms pa labi, tad uz augšu.</p>${slots([[e.sx, 'x'], [e.cx, 'x'], [e.fx, 'x'], '|', [e.sy, 'y'], [e.cy, 'y'], [e.fy, 'y']])}<label for="tCoord" class="mt">Ieraksti šīs koordinātes vienā laukā un spied „Turpināt”</label><input id="tCoord" class="mono cg-in" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="8 cipari" value="${E(tutorialCoord)}">` + msg;
}
// Spēles posmu pārbaude.
function gameCheck(kind) {
    const e = coordEx; game.msg = ''; game.ok = '';
    if (kind === 4) {
        if (game.four === coordAnswer('c4')) { game.stage = 2; game.xv = 0; game.yv = 0; game.ok = `Pareizi — kvadrāts ${e.sx} ${e.sy}. Tagad to tuvinām.`; return true; }
        game.msg = coordFeedback('c4', game.four); return false;
    }
    if (kind === 6) {
        const xo = game.xv === e.cx, yo = game.yv === e.cy;
        if (xo && yo) { game.stage = 3; game.xv = 0; game.yv = 0; game.ok = `Pareizi — ${e.sx} ${e.cx} ${e.sy} ${e.cy}. Tagad koordināšu noteicējs.`; return true; }
        game.msg = !xo && !yo ? 'Abas līnijas vēl nav vietā. Novieto tās uz iedaļām tieši pa kreisi no objekta un zem tā.' : !xo ? (game.xv > e.cx ? 'Sarkanā līnija ir pa labi no objekta — pavelc to pa kreisi līdz iedaļai pirms objekta.' : 'Sarkanā līnija ir par tālu pa kreisi — pavelc to līdz iedaļai tieši pirms objekta.') : (game.yv > e.cy ? 'Zilā līnija ir virs objekta — pavelc to uz leju līdz iedaļai zem objekta.' : 'Zilā līnija ir par zemu — pavelc to uz augšu līdz iedaļai tieši zem objekta.');
        return false;
    }
    if (kind === 8) {
        const xo = game.xv === e.fx, yo = game.yv === e.fy;
        if (xo && yo) { game.stage = 4; return true; }
        game.msg = !xo && !yo ? 'Abas līnijas vēl nav vietā — novieto tās smalkajās iedaļās pa kreisi no objekta un zem tā.' : !xo ? (game.xv > e.fx ? 'Sarkanā līnija ir pa labi no objekta.' : 'Sarkanā līnija ir par tālu pa kreisi.') : (game.yv > e.fy ? 'Zilā līnija ir virs objekta.' : 'Zilā līnija ir par zemu.');
        return false;
    }
    return false;
}
// Vilkšana ar pirkstu vai peli; tastatūrā — bultiņas.
let cgDrag = null;
function cgSet(axis, v) {
    v = Math.max(0, Math.min(9, v)); if (game[axis + 'v'] === v) return; game[axis + 'v'] = v; game.msg = ''; game.ok = '';
    const svg = document.querySelector?.('svg[data-cg="zoom"]'); if (!svg) return;
    const S = +svg.dataset.s, g = svg.querySelector(`[data-drag="${axis}"]`);
    g.setAttribute('transform', axis === 'x' ? `translate(${S * v / 10} 0)` : `translate(0 ${-S * v / 10})`); g.querySelector('text').textContent = v; g.setAttribute('aria-valuenow', v);
    document.querySelectorAll(`.cg-slot.live.${axis}`).forEach(el => { el.textContent = v; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
    document.querySelectorAll('.tutorial .tutorial-error, .tutorial .cg-ok').forEach(el => el.remove());
}
function cgPoint(svg, ev) { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function cgValueAt(svg, axis, ev) { const L = +svg.dataset.l, B = +svg.dataset.b, S = +svg.dataset.s, p = cgPoint(svg, ev); return Math.round(axis === 'x' ? (p.x - L) / S * 10 : (B - p.y) / S * 10); }
// Objekta noteikšanas punkts: pieskaries simbola vietai, no kuras nosaka koordinātes.
const POINT_Q = [
    ['ģeodēziskajam punktam', 'figūras ģeometriskajā centrā', 'geo'], ['dūmenim', 'apzīmējuma pamatnes vidū', 'chim'], ['atsevišķam kokam', 'taisnā leņķa virsotnē pie pamatnes', 'tree'], ['tornim', 'apakšējās figūras ģeometriskajā centrā', 'tower'],
];
// Simboli 200×200 laukā; „p” — pareizais punkts.
const SYMBOLS = {
    geo: { p: [100, 118], d: '<path d="M100 52 158 150H42Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="118" r="4" fill="currentColor"/>' },
    chim: { p: [100, 166], d: '<path d="M88 166V60h24v106" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 166h80" stroke="currentColor" stroke-width="6"/><path d="M112 60q20-18 6-34q-10-12 8-22" fill="none" stroke="currentColor" stroke-width="4"/>' },
    tree: { p: [100, 166], d: '<path d="M100 166V48" stroke="currentColor" stroke-width="6"/><path d="M100 166h40" stroke="currentColor" stroke-width="6"/><path d="M76 78 100 54l24 24M70 106l30-30 30 30M64 134l36-36 36 36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' },
    tower: { p: [100, 150], d: '<circle cx="100" cy="150" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M100 132V44M76 60h48M84 44l16-14 16 14" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>' },
};
const pointOk = () => { const S = SYMBOLS[POINT_Q[coordEx.q][2]]; return !!game.pt && Math.hypot(game.pt[0] - S.p[0], game.pt[1] - S.p[1]) <= 22; };
function pointStep() {
    const [what, where, key] = POINT_Q[coordEx.q], S = SYMBOLS[key], M = mapPalette(), hit = game.pt, ok = pointOk();
    return `<div class="cg-head"><span class="cg-stage">★</span><h2>Objekta noteikšanas punkts</h2></div><p class="lead">6 un 8 ciparu koordinātes nosaka konkrētam apzīmējuma punktam, lai visi tās nodotu vienādi. Pieskaries vietai, no kuras nosaka koordinātes <b>${what}</b>.</p>` +
        `<div class="coordbox cg-box" style="max-width:260px">${svgOpen(200, 200, 'Topogrāfiskais apzīmējums', 'data-cg="symbol"')}<rect width="200" height="200" rx="12" fill="${M.paper}"/><g style="color:${M.ink}" pointer-events="none">${S.d}</g>${hit && !ok && game.ptTries >= 2 ? `<circle cx="${S.p[0]}" cy="${S.p[1]}" r="12" fill="none" stroke="${M.obj}" stroke-width="3" stroke-dasharray="4 3" pointer-events="none"/>` : ''}${hit ? `<circle cx="${hit[0]}" cy="${hit[1]}" r="8" fill="${ok ? '#2E6B45' : M.obj}" pointer-events="none"/>` : ''}</svg></div>` +
        (ok ? `<div class="cg-ok" role="status">Pareizi — ${E(what)} koordinātes nosaka ${E(where)}.</div>` : hit ? `<div class="tutorial-error" role="alert">Nav pareizi. ${game.ptTries >= 2 ? 'Pareizā vieta ir iezīmēta ar punktotu apli — ' + E(where) + '. Pieskaries tai.' : 'Padomā par apzīmējuma formu un mēģini vēlreiz.'}</div>` : '');
}
if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('pointerdown', ev => {
        const t = ev.target; if (!t?.closest) return;
        const sq = t.closest('[data-sq]');
        if (sq) { const [c, r] = sq.dataset.sq.split(',').map(Number); game.sq = [c, r]; game.ok = ''; game.msg = c === 1 && r === 1 ? '' : 'Objekts nav šajā kvadrātā. Atrodi △ un pieskaries kvadrātam, kurā tas ir.'; render(); setTimeout(() => $('tFour')?.focus?.(), 50); return; }
        const sym = t.closest('svg[data-cg="symbol"]');
        if (sym) { const p = cgPoint(sym, ev); game.pt = [Math.round(p.x), Math.round(p.y)]; if (!pointOk()) game.ptTries = (game.ptTries || 0) + 1; render(); return; }
        const svg = t.closest('svg[data-cg="zoom"]'); if (!svg) return;
        const axis = t.closest('[data-drag]')?.dataset.drag || t.closest('[data-scale]')?.dataset.scale; if (!axis) return;
        ev.preventDefault(); cgDrag = { svg, axis }; try { svg.setPointerCapture(ev.pointerId); } catch { } cgSet(axis, cgValueAt(svg, axis, ev));
    });
    document.addEventListener('pointermove', ev => { if (cgDrag) { ev.preventDefault(); cgSet(cgDrag.axis, cgValueAt(cgDrag.svg, cgDrag.axis, ev)); } }, { passive: false });
    document.addEventListener('pointerup', () => { cgDrag = null; });
    document.addEventListener('pointercancel', () => { cgDrag = null; });
    document.addEventListener('keydown', ev => {
        const g = ev.target?.closest?.('[data-drag]'); if (!g) return;
        const a = g.dataset.drag, d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
        if (d !== undefined) { ev.preventDefault(); cgSet(a, game[a + 'v'] + d); }
    });
}
// Pamācības integrācija.
function coordStep(k) { return k === 'game' ? gameStep() : k === 'point' ? pointStep() : ''; }
function coordCheck(k) {
    if (k === 'game') { if (game.stage < 4) return 'Vispirms pabeidz visus trīs posmus (poga „Pārbaudīt”).'; if (tutorialCoord === coordAnswer('c8')) return ''; return coordFeedback('c8', tutorialCoord); }
    if (k === 'point') return pointOk() ? '' : 'Pieskaries pareizajai simbola vietai.';
    return '';
}
// Atrisina pašreizējo soli (testiem).
function gameSolve(k) { if (k === 'game') { game.stage = 4; tutorialCoord = coordAnswer('c8'); } if (k === 'point') game.pt = SYMBOLS[POINT_Q[coordEx.q][2]].p.slice(); }
