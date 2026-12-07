// Skaņas signāls apturētam darbam: trauksme uzreiz, pēc tam maigi pīkstieni līdz atbloķēšanai,
// lai instruktors klasē pamana, ka kāda skolēna darbs ir apturēts.
// Pārlūki (īpaši iPhone) atļauj skaņu tikai pēc lietotāja pieskāriena, un pēc lapas paslēpšanas WebAudio tiek apturēts.
// Tāpēc: (1) pie pirmā pieskāriena „sagatavo” WebAudio un divus <audio> elementus ar ģenerētu WAV skaņu;
// (2) kad lapa atkal redzama un darbs bloķēts, trauksme sākas no jauna; (3) ja WebAudio nedarbojas, skan <audio>.
let alarmCtx = null, alarmTimer = null, alarmEls = null, alarmPrimed = false;
// Ģenerē WAV (PCM 16 bit, 22 kHz) ar toņu virkni [frekvence, sākums s, ilgums s, skaļums].
function alarmWav(tones, total) {
    const rate = 22050, n = Math.round(rate * total), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const t = i / rate; let s = 0; for (const [f, a, d, g] of tones) if (t >= a && t < a + d) { const k = t - a, env = Math.min(1, k / 0.015, (d - k) / 0.03); s += Math.sin(2 * Math.PI * f * k) * g * env; } v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true); }
    let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return 'data:audio/wav;base64,' + btoa(bin);
}
function alarmElements() {
    if (alarmEls || typeof Audio === 'undefined') return alarmEls;
    const strong = []; for (let i = 0; i < 3; i++) strong.push([880, i * 0.55, 0.2, 0.8], [660, i * 0.55 + 0.25, 0.2, 0.8]);
    try { alarmEls = { alarm: new Audio(alarmWav(strong, 1.7)), beep: new Audio(alarmWav([[740, 0, 0.14, 0.35], [990, 0.18, 0.12, 0.28]], 0.35)) }; Object.values(alarmEls).forEach(a => { a.preload = 'auto'; a.setAttribute('playsinline', ''); }); } catch { alarmEls = null; }
    return alarmEls;
}
function audioUnlock() {
    // Tikai skolēna darbā (signāls vajadzīgs tikai tur). Instruktoram tas nav vajadzīgs un iPhone var traucēt kamerai.
    if (!(standalone || previewMode) || page !== 'student' || scanStop || unlockScanOpen) return;
    try {
        // iPhone (Safari 16.4+): „atskaņošanas” sesija skan arī ar klusuma slēdzi.
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
        if (!alarmCtx) { const A = window.AudioContext || window.webkitAudioContext; if (A) alarmCtx = new A(); }
        if (alarmCtx && alarmCtx.state !== 'running') alarmCtx.resume().catch(() => { });
        // <audio> elementu sagatavošana pieskāriena brīdī: atskaņo bez skaņas un uzreiz aptur — pēc tam to drīkst atskaņot arī bez pieskāriena.
        const els = alarmElements();
        if (els && !alarmPrimed) { alarmPrimed = true; Object.values(els).forEach(a => { a.muted = true; const p = a.play(); const done = () => { a.pause(); a.currentTime = 0; a.muted = false; }; p && p.then ? p.then(done).catch(() => { a.muted = false; alarmPrimed = false; }) : done(); }); }
    } catch { }
}
// Pieskāriens bloķētā darbā: skaņu atļauj un trauksmi atjauno (piem., ja pārlūks to apklusināja, kamēr lapa bija paslēpta).
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('pointerdown', () => {
    const wasRunning = alarmCtx?.state === 'running';
    audioUnlock();
    if (alarmLocked() && alarmOn()) { if (!alarmTimer) startAlarm(); else if (!wasRunning) alarmPlay('alarm'); }
}, { capture: true, passive: true });
function alarmTone(freq, dur, vol, when = 0) {
    const c = alarmCtx; if (!c || c.state !== 'running') return false;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    return true;
}
// Atskaņo signālu: WebAudio, ja tas darbojas; citādi sagatavoto <audio> elementu.
function alarmPlay(kind) {
    const web = () => kind === 'alarm' ? [0, 1, 2].every(i => alarmTone(880, 0.2, 0.45, i * 0.55) && alarmTone(660, 0.2, 0.45, i * 0.55 + 0.25)) : alarmTone(740, 0.14, 0.14) && alarmTone(990, 0.12, 0.1, 0.18);
    const el = () => { const a = alarmElements()?.[kind]; if (a) { try { a.currentTime = 0; a.play()?.catch?.(() => { }); } catch { } } };
    if (alarmCtx && alarmCtx.state === 'running') { if (!web()) el(); return; }
    if (alarmCtx) alarmCtx.resume().then(() => { if (!web()) el(); }).catch(el);
    el();
}
// Arī instruktora skolēna skatā (simulācijā), lai skaņu var pārbaudīt.
const alarmOn = () => task().alarm !== 0 && page === 'student';
const alarmLocked = () => lockedUntil > Date.now() && page === 'student';
function startAlarm() {
    if (!alarmOn()) return;
    stopAlarm();
    // Paslēptā lapā skaņa neskan — trauksme sāksies, kad lapa atkal redzama.
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    audioUnlock();
    alarmPlay('alarm');
    try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch { }
    // Pēc tam maigi pīkstieni, līdz darbs atbloķēts.
    alarmTimer = setInterval(() => {
        if (!alarmLocked()) { stopAlarm(); return; }
        alarmPlay('beep');
        try { navigator.vibrate?.(120); } catch { }
    }, 2500);
}
function stopAlarm() { if (alarmTimer) clearInterval(alarmTimer); alarmTimer = null; }
// Kad skolēns atgriežas lapā un darbs ir bloķēts — trauksme no jauna.
if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && alarmLocked()) setTimeout(startAlarm, 250); else if (document.visibilityState === 'hidden') stopAlarm(); });
    if (typeof addEventListener === 'function') addEventListener('pageshow', () => { if (alarmLocked()) setTimeout(startAlarm, 250); });
}

// Instruktora poga „Pārbaudīt skaņas signālu” — atskaņo trauksmi šajā logā (pieskāriens jau ir).
function alarmTest() {
    try { if (!alarmCtx) { const A = window.AudioContext || window.webkitAudioContext; if (A) alarmCtx = new A(); } } catch { }
    alarmPlay('alarm');
}
