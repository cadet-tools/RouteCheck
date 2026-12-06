// Skaņas signāls apturētam darbam: trauksme uzreiz, pēc tam maigi pīkstieni līdz atbloķēšanai,
// lai instruktors klasē pamana, ka kāda skolēna darbs ir apturēts.
// Pārlūki atļauj skaņu tikai pēc lietotāja pieskāriena — konteksts tiek „atslēgts” pie katra pieskāriena.
let alarmCtx = null, alarmTimer = null;
function audioUnlock() {
    try {
        if (!alarmCtx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; alarmCtx = new A(); }
        if (alarmCtx.state === 'suspended') alarmCtx.resume();
        // iPhone (Safari 16.4+): „atskaņošanas” sesija skan arī ar klusuma slēdzi.
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    } catch { }
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('pointerdown', audioUnlock, { capture: true, passive: true });
function alarmTone(freq, dur, vol, when = 0) {
    const c = alarmCtx; if (!c || c.state !== 'running') return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}
const alarmOn = () => task().alarm !== 0 && page === 'student';
function startAlarm() {
    if (!alarmOn() || alarmTimer) return;
    audioUnlock();
    // Trauksme: trīs divu toņu signāli.
    for (let i = 0; i < 3; i++) { alarmTone(880, 0.2, 0.45, i * 0.55); alarmTone(660, 0.2, 0.45, i * 0.55 + 0.25); }
    try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch { }
    // Pēc tam maigi pīkstieni, līdz darbs atbloķēts.
    alarmTimer = setInterval(() => {
        if (lockedUntil <= Date.now() || page !== 'student') { stopAlarm(); return; }
        audioUnlock(); alarmTone(740, 0.14, 0.14); alarmTone(990, 0.12, 0.1, 0.18);
        try { navigator.vibrate?.(120); } catch { }
    }, 2500);
}
function stopAlarm() { if (alarmTimer) clearInterval(alarmTimer); alarmTimer = null; }
