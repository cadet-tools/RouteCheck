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
// Kartes krāsas nāk no CSS mainīgajiem (--map-*), lai tēmas tās var mainīt.
function mapPalette() {
    try { const cs = getComputedStyle(document.documentElement), g = n => cs.getPropertyValue('--map-' + n).trim(); const p = { paper: g('paper'), grid: g('grid'), fine: g('fine'), ink: g('ink'), obj: g('obj'), hi: g('hi'), forest: g('forest'), water: g('water'), contour: g('contour'), road: g('road') }; if (p.paper) return p; } catch { }
    return { paper: 'white', grid: 'navy', fine: 'silver', ink: 'black', obj: 'red', hi: 'rgba(0,128,0,.15)', forest: 'lightgreen', water: 'lightblue', contour: 'peru', road: 'black' };
}
// Objekta patiesā vieta kvadrātā (0..1): smalkās iedaļas vidus — viennozīmīgi nolasāms visos tuvinājumos.
const objPos = (e = coordEx) => ({ x: (e.cx + (e.fx + 0.5) / 10) / 10, y: (e.cy + (e.fy + 0.5) / 10) / 10 });
function objMark(x, y, M, big = false) { const s = big ? 1.5 : 1; return `<g aria-label="objekts" pointer-events="none"><path d="M${x} ${y - 10 * s}l${9 * s} ${14 * s}h${-18 * s}z" fill="none" stroke="${M.obj}" stroke-width="${2.4 * s}" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${2.6 * s}" fill="${M.obj}"/></g>`; }
// Deterministisks „reljefs” no sēklas: mežs, upe, augstumlīknes, ceļš.
function terrain(x0, y0, w, h, M, seed) {
    let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const pt = (fx, fy) => `${(x0 + w * fx).toFixed(1)} ${(y0 + h * fy).toFixed(1)}`;
    let out = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${M.paper}" pointer-events="none"/><g pointer-events="none">`;
    for (let i = 0; i < 3; i++) { const cx = rnd(), cy = rnd(), r = 0.12 + rnd() * 0.12; out += `<path d="M${pt(cx - r, cy)}Q${pt(cx - r, cy - r * 1.3)} ${pt(cx, cy - r)}T${pt(cx + r, cy)}Q${pt(cx + r * 1.1, cy + r)} ${pt(cx, cy + r)}T${pt(cx - r, cy)}Z" fill="${M.forest}"/>`; }
    out += `<path d="M${pt(rnd() * 0.2, 0)}C${pt(0.3, 0.3 + rnd() * 0.2)} ${pt(0.5, 0.5)} ${pt(0.6 + rnd() * 0.2, 1)}" fill="none" stroke="${M.water}" stroke-width="4" stroke-linecap="round"/>`;
    for (let k = 0; k < 4; k++) { const c = 0.62 + k * 0.07; out += `<path d="M${pt(c, 0)}C${pt(c + 0.15, 0.25)} ${pt(c - 0.1, 0.55)} ${pt(c + 0.08, 1)}" fill="none" stroke="${M.contour}" stroke-width="1"/>`; }
    out += `<path d="M${pt(0, 0.82 - rnd() * 0.1)}L${pt(0.45, 0.7)}L${pt(1, 0.78 + rnd() * 0.1)}" fill="none" stroke="${M.road}" stroke-width="3"/></g>`;
    return out;
}
const svgOpen = (w, h, label, extra = '') => `<svg class="coordmap" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="Barlow,system-ui,sans-serif" ${extra}>`;

// 1. posms: kartes fragments 4×3 kvadrāti; jāpieskaras kvadrātam ar objektu (tas vienmēr ir 2. kolonnā, 2. rindā no apakšas).
function stage1Svg(e = coordEx, M = mapPalette()) {
    const L = 44, T = 12, W = 300, H = 240, cw = W / 4, ch = H / 3, B = T + H, o = objPos(e);
    let s = svgOpen(360, 290, 'Kartes fragments ar koordinātu tīklu', 'data-cg="map1"') + terrain(L, T, W, H, M, e.seed);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) {
        const picked = game.sq && game.sq[0] === c && game.sq[1] === r, ok = picked && c === 1 && r === 1;
        s += `<rect data-sq="${c},${r}" x="${L + c * cw}" y="${B - (r + 1) * ch}" width="${cw}" height="${ch}" fill="${ok ? M.hi : picked ? 'rgba(184,50,42,.16)' : 'rgba(0,0,0,0)'}" stroke="${ok ? M.obj : 'none'}" stroke-width="2.5" class="cg-sq"/>`;
    }
    for (let i = 0; i <= 4; i++) s += `<line x1="${L + i * cw}" y1="${T}" x2="${L + i * cw}" y2="${B}" stroke="${M.grid}" stroke-width="1.4" pointer-events="none"/><text x="${L + i * cw}" y="${B + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="${M.ink}" pointer-events="none">${e.sx - 1 + i}</text>`;
    for (let j = 0; j <= 3; j++) s += `<line x1="${L}" y1="${B - j * ch}" x2="${L + W}" y2="${B - j * ch}" stroke="${M.grid}" stroke-width="1.4" pointer-events="none"/><text x="${L - 10}" y="${B - j * ch + 5}" text-anchor="end" font-size="16" font-weight="700" fill="${M.ink}" pointer-events="none">${e.sy - 1 + j}</text>`;
    if (game.sq && game.sq[0] === 1 && game.sq[1] === 1) s += `<g pointer-events="none"><path d="M${L} ${B - ch}H${L + cw}" stroke="${M.obj}" stroke-width="3"/><circle cx="${L + cw}" cy="${B - ch}" r="6" fill="${M.obj}"/><text x="${L + cw / 2}" y="${B - ch - 7}" text-anchor="middle" font-size="12" font-weight="700" fill="${M.obj}">1. pa labi</text><text x="${L + cw + 8}" y="${B - ch + 16}" font-size="12" font-weight="700" fill="${M.obj}">2. uz augšu</text></g>`;
    return s + objMark(L + cw * (1 + o.x), B - ch * (1 + o.y), M) + '</svg>';
}
// 2. un 3. posms: kvadrāts (vai tā daļa) ar 10 iedaļām, skalām kā koordināšu noteicējam un divām velkamām līnijām.
function zoomSvg(stage, e = coordEx, M = mapPalette()) {
    const L = 58, B = 286, S = 250, T = B - S, o = objPos(e), fine = stage === 3;
    const objX = fine ? L + S * (e.fx + 0.5) / 10 : L + S * o.x, objY = fine ? B - S * (e.fy + 0.5) / 10 : B - S * o.y;
    let s = svgOpen(340, 350, fine ? 'Koordināšu noteicējs: kvadrāta daļa ar smalkām iedaļām' : 'Kvadrāts, sadalīts 10 daļās', `data-cg="zoom" data-l="${L}" data-b="${B}" data-s="${S}"`);
    s += fine ? `<rect x="${L}" y="${T}" width="${S}" height="${S}" fill="${M.paper}"/>` : terrain(L, T, S, S, M, e.seed + 7);
    for (let i = 1; i < 10; i++) { const p = S * i / 10; s += `<line x1="${L + p}" y1="${T}" x2="${L + p}" y2="${B}" stroke="${M.fine}" stroke-width="1" pointer-events="none"/><line x1="${L}" y1="${B - p}" x2="${L + S}" y2="${B - p}" stroke="${M.fine}" stroke-width="1" pointer-events="none"/>`; }
    s += `<rect x="${L}" y="${T}" width="${S}" height="${S}" fill="none" stroke="${fine ? M.obj : M.grid}" stroke-width="2.6" pointer-events="none"/>`;
    s += `<rect x="${L}" y="${B + 4}" width="${S}" height="22" rx="3" fill="${M.ink}" opacity=".9" data-scale="x"/><rect x="${L - 26}" y="${T}" width="22" height="${S}" rx="3" fill="${M.ink}" opacity=".9" data-scale="y"/>`;
    for (let i = 0; i <= 10; i++) { const p = S * i / 10; s += `<g pointer-events="none"><line x1="${L + p}" y1="${B + 4}" x2="${L + p}" y2="${B + 10}" stroke="#fff" stroke-width="1.2"/><line x1="${L - 4}" y1="${B - p}" x2="${L - 10}" y2="${B - p}" stroke="#fff" stroke-width="1.2"/>${i < 10 ? `<text x="${L + p + S / 20}" y="${B + 21}" text-anchor="middle" font-size="11" fill="#fff">${i}</text><text x="${L - 15}" y="${B - p - S / 20 + 4}" text-anchor="middle" font-size="11" fill="#fff">${i}</text>` : ''}</g>`; }
    s += `<text x="${L}" y="${B + 46}" text-anchor="middle" font-size="15" font-weight="700" fill="${M.grid}" pointer-events="none">${fine ? e.sx + ' ' + e.cx : e.sx}</text><text x="${L - 30}" y="${B + 5}" text-anchor="end" font-size="15" font-weight="700" fill="${M.grid}" pointer-events="none">${fine ? e.sy + ' ' + e.cy : e.sy}</text>`;
    s += objMark(objX, objY, M, fine);
    const lx = L + S * game.xv / 10, ly = B - S * game.yv / 10;
    s += `<g class="cg-line" data-drag="x" tabindex="0" role="slider" aria-label="Vertikālā līnija (pa labi)" aria-valuemin="0" aria-valuemax="9" aria-valuenow="${game.xv}"><line x1="${lx}" y1="${T - 26}" x2="${lx}" y2="${B}" stroke="rgba(0,0,0,0)" stroke-width="28"/><line x1="${lx}" y1="${T - 6}" x2="${lx}" y2="${B}" stroke="${M.obj}" stroke-width="3"/><circle cx="${lx}" cy="${T - 14}" r="13" fill="${M.obj}"/><text x="${lx}" y="${T - 9}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${game.xv}</text></g>`;
    s += `<g class="cg-line" data-drag="y" tabindex="0" role="slider" aria-label="Horizontālā līnija (uz augšu)" aria-valuemin="0" aria-valuemax="9" aria-valuenow="${game.yv}"><line x1="${L}" y1="${ly}" x2="${L + S + 30}" y2="${ly}" stroke="rgba(0,0,0,0)" stroke-width="28"/><line x1="${L}" y1="${ly}" x2="${L + S + 6}" y2="${ly}" stroke="${M.grid}" stroke-width="3"/><circle cx="${L + S + 16}" cy="${ly}" r="13" fill="${M.grid}"/><text x="${L + S + 16}" y="${ly + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${game.yv}</text></g>`;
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
        return head(1, 'Atrodi kvadrātu', 'Pieskaries kvadrātam, kurā atrodas objekts △. Tad ieraksti tā 4 ciparu koordinātes: līnija pa kreisi no objekta, tad līnija zem tā — „mājā iekšā, pa trepēm augšā”.') +
            `<div class="coordbox cg-box">${stage1Svg()}</div>${found ? `<label for="tFour" class="mt">Kvadrāta koordinātes (4 cipari)</label><div class="cg-answer"><input id="tFour" class="mono cg-in" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="····" value="${E(game.four)}">${btn('Pārbaudīt', 'cgCheck', '4', 'primary')}</div>` : ''}` + msg;
    }
    if (st === 2) return head(2, 'Sadali kvadrātu 10 daļās', 'Kvadrāts ir tuvināts. Velc sarkano līniju pa labi un zilo uz augšu līdz iedaļai tieši pirms objekta — pa kreisi no tā un zem tā. Tā iegūsti 6 ciparu koordinātes (~100 m).') +
        `<div class="coordbox cg-box">${zoomSvg(2)}</div>${slots([[e.sx, 'fixed'], [game.xv, 'live x'], '|', [e.sy, 'fixed'], [game.yv, 'live y']])}<div class="cg-actions">${btn('Pārbaudīt', 'cgCheck', '6', 'primary')}</div>` + msg;
    if (st === 3) return head(3, 'Koordināšu noteicējs', 'Tagad redzama tikai iezīmētā daļa, sadalīta vēl 10 smalkās iedaļās (~10 m). Velc līnijas līdz objektam tāpat kā iepriekš.') +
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
    const L = +svg.dataset.l, B = +svg.dataset.b, S = +svg.dataset.s, g = svg.querySelector(`[data-drag="${axis}"]`), t = g.querySelector('text'), c = g.querySelector('circle');
    if (axis === 'x') { const x = L + S * v / 10; g.querySelectorAll('line').forEach(l => { l.setAttribute('x1', x); l.setAttribute('x2', x); }); c.setAttribute('cx', x); t.setAttribute('x', x); }
    else { const y = B - S * v / 10; g.querySelectorAll('line').forEach(l => { l.setAttribute('y1', y); l.setAttribute('y2', y); }); c.setAttribute('cy', y); t.setAttribute('y', y + 5); }
    t.textContent = v; g.setAttribute('aria-valuenow', v);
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
