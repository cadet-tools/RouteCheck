function toler(r) { return { ...cfg, ...r.over }; }
function distTol(t) { return t.dmode === 'meters' ? +t.meters : +t.scale * +t.mm / 1000; }
function evaluate(r, a, k) { const v = String(a[k] ?? ''), p = String(r[k] ?? ''), t = toler(r); if (given[k] || !graded[k])
    return { s: 'off', p, v, why: given[k] ? 'Dots uzdevumā' : 'Manuāli / nevērtē', score: null }; if (!v.trim())
    return { s: 'bad', p, v, why: 'Nav atbildes', score: 0 }; let exact = false, ok = false, why = ''; if (k === 'from' || k === 'to') {
    if (!/^\d{8}$/.test(v) || !/^\d{8}$/.test(p))
        return { s: 'bad', p, v, why: 'Nepieciešami 8 cipari', score: 0 };
    const x = +v.slice(0, 4) - +p.slice(0, 4), y = +v.slice(4) - +p.slice(4);
    exact = x === 0 && y === 0;
    ok = Math.abs(x) <= t.x && Math.abs(y) <= t.y;
    why = `X ${signed(x)} / Y ${signed(y)} · ±${t.x}/±${t.y}`;
}
else if (k === 'angle' || k === 'distance') {
    const vN = Number(v.replace(',', '.')), pN = Number(p.replace(',', '.'));
    if (!/^\d+(?:[.,]\d+)?$/.test(v.trim()) || !/^\d+(?:[.,]\d+)?$/.test(p.trim()) || !Number.isFinite(vN) || !Number.isFinite(pN) || vN < 0 || pN < 0 || (k === 'angle' && (vN > 360 || pN > 360)))
        return { s: 'bad', p, v, why: 'Nederīga vērtība', score: 0 };
    let d = vN - pN;
    if (k === 'angle')
        d = ((d + 540) % 360) - 180;
    const lim = k === 'angle' ? t.angle : distTol(t);
    exact = d === 0;
    ok = Math.abs(d) <= lim + 1e-9;
    why = `Δ ${signed(Math.round(d * 100) / 100)}${k === 'angle' ? '°' : ' m'} · ±${lim}${k === 'angle' ? '°' : ' m'}`;
}
else {
    exact = ok = v.trim().toLocaleLowerCase('lv') === p.trim().toLocaleLowerCase('lv');
    why = ok ? 'Sakrīt' : 'Atšķirīgs teksts';
} return { s: exact ? 'ok' : ok ? 'near' : 'bad', p, v, why: exact ? 'Precīzi' : why, score: ok ? 1 : 0 }; }
function assess(s) { const rows = refs.map((r, i) => Object.fromEntries(fields.map(([k]) => [k, evaluate(r, s.answers[i] || {}, k)]))), a = rows.flatMap(Object.values).filter(c => c.score !== null), points = a.reduce((n, c) => n + c.score, 0); return { rows, points, total: a.length, pct: a.length ? Math.round(points / a.length * 100) : 0, ok: a.filter(c => c.s === 'ok').length, near: a.filter(c => c.s === 'near').length, bad: a.filter(c => c.s === 'bad').length }; }
