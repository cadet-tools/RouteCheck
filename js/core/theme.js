// Izskats (6.6): stils un tēma. Ielādējas <head>, lai lapa uzreiz atveras pareizajās krāsās.
// routecheck:theme = auto | light | dark | true | oled | custom; routecheck:bg = pielāgotā fona krāsa (#rrggbb).
// Pielāgotajam stilam virsmas, līnijas, teksts un akcents tiek aprēķināti no fona krāsas (akcents — tajā pašā tonī, kontrastā).
const STYLES = [
    ['auto', 'Pēc ierīces', 'Papīrs dienā, grafīts naktī'],
    ['light', 'Kartes papīrs', 'Gaišs'],
    ['dark', 'Grafīts', 'Tumšs ar zaļu'],
    ['true', 'Neitrāli tumšs', 'Pelēks, bez nokrāsas'],
    ['oled', 'OLED melns', 'Pilnīgi melns fons'],
    ['custom', 'Pielāgots', 'Sava fona krāsa']
];
function themePref() { try { return localStorage.getItem('routecheck:theme') || 'auto'; } catch { return 'auto'; } }
function customBg() { try { const c = localStorage.getItem('routecheck:bg') || ''; return /^#[0-9a-f]{6}$/i.test(c) ? c : ''; } catch { return ''; } }
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixHex = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
function lum(h) { const c = hex2rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function hueSat(h) { const [r, g, b] = hex2rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; if (!d) return [145, 0]; const s = d / (1 - Math.abs(2 * l - 1)); let hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(hu * 60 + 360) % 360, s]; }
function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return rgb2hex([f(0), f(8), f(4)].map(v => v * 255)); }
// Fona krāsa → pilna palete. Akcents: fona tonis (pelēkam fonam — zaļš), gaišums pielāgots, līdz kontrasts ≥ 4,5.
function paletteFrom(bg) {
    const dark = lum(bg) < 0.18, [h0, s0] = hueSat(bg), h = s0 < 0.12 ? 145 : h0, sat = s0 < 0.12 ? 55 : 62;
    let L = dark ? 66 : 34, acc = hsl(h, sat, L);
    for (let i = 0; i < 12 && contrast(acc, bg) < 4.5; i++) { L += dark ? 3 : -3; acc = hsl(h, sat, L); }
    const W = '#FFFFFF', B = '#000000';
    const p = dark
        ? { surface: mixHex(bg, W, .05), 'surface-2': mixHex(bg, W, .09), line: mixHex(bg, W, .15), 'line-strong': mixHex(bg, W, .26), ink: mixHex(W, bg, .08), muted: mixHex(W, bg, .40), 'accent-hover': hsl(h, sat, Math.min(90, L + 8)), 'accent-ink': hsl(h, 60, 10) }
        : { surface: mixHex(bg, W, .75), 'surface-2': mixHex(bg, B, .04), line: mixHex(bg, B, .13), 'line-strong': mixHex(bg, B, .27), ink: hsl(h, Math.min(sat, 25), 11), muted: hsl(h, 12, 36), 'accent-hover': hsl(h, sat, Math.max(15, L - 7)), 'accent-ink': W };
    return { dark, vars: { bg, ...p, accent: acc, 'accent-soft': mixHex(bg, acc, dark ? .2 : .14), focus: acc } };
}
const CUSTOM_VARS = ['bg', 'surface', 'surface-2', 'line', 'line-strong', 'ink', 'muted', 'accent', 'accent-hover', 'accent-ink', 'accent-soft', 'focus'];
function applyTheme() {
    try {
        const d = document.documentElement, p = themePref(), bg = customBg();
        CUSTOM_VARS.forEach(k => d.style?.removeProperty?.('--' + k));
        let dark, style = '', meta;
        if (p === 'custom' && bg) { const pal = paletteFrom(bg); dark = pal.dark; style = 'custom'; Object.entries(pal.vars).forEach(([k, v]) => d.style?.setProperty?.('--' + k, v)); meta = bg; }
        else { dark = ['dark', 'true', 'oled'].includes(p) || (p === 'auto' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches); style = ['true', 'oled'].includes(p) ? p : ''; meta = p === 'oled' ? '#000000' : p === 'true' ? '#121212' : dark ? '#0F1513' : '#F5F7F3'; }
        d.dataset.theme = dark ? 'dark' : 'light';
        if (style) d.dataset.style = style; else delete d.dataset.style;
        const m = document.querySelector?.('meta[name=theme-color]'); if (m) m.content = meta;
    } catch { }
}
function setStyle(p, bg) { try { localStorage.setItem('routecheck:theme', p); if (bg) localStorage.setItem('routecheck:bg', bg); } catch { } applyTheme(); }
function cycleTheme() {
    const order = ['auto', 'light', 'dark', 'true', 'oled', ...(customBg() ? ['custom'] : [])], i = order.indexOf(themePref()), n = order[(i + 1) % order.length];
    setStyle(n); notice = 'Stils: ' + (STYLES.find(s => s[0] === n)?.[1] || n);
}
applyTheme();
