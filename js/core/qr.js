// QR zīmēšana un nolasīšana. Nolasīšana: BarcodeDetector, ja pārlūks to atbalsta, citādi jsQR (ielādē tikai pēc vajadzības).
function drawQR(text, canvas) {
    const q = new QRlib.QRCode(-1, QRlib.L); q.addData(text); q.make();
    let n = q.getModuleCount(), pad = 4, scale = Math.max(4, Math.ceil(480 / (n + 2 * pad)));
    canvas.width = canvas.height = (n + 2 * pad) * scale;
    let c = canvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#000';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect((x + pad) * scale, (y + pad) * scale, scale, scale);
}
function qrCanvas() { return '<div class="qr"><canvas id="qrcanvas" aria-label="QR kods"></canvas></div>'; }

let jsQRLoading = null;
function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    return jsQRLoading ||= new Promise((res, rej) => {
        const s = document.createElement('script'); s.src = 'js/vendor/jsQR.js'; s.onload = res;
        s.onerror = () => { jsQRLoading = null; rej(Error('QR lasītāju neizdevās ielādēt. Pārbaudi interneta savienojumu.')); };
        document.head.append(s);
    });
}
async function makeDetector() {
    if ('BarcodeDetector' in window) {
        try {
            const f = BarcodeDetector.getSupportedFormats ? await BarcodeDetector.getSupportedFormats() : ['qr_code'];
            if (f.includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return async src => (await d.detect(src))[0]?.rawValue || ''; }
        } catch { }
    }
    await loadJsQR();
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    return async src => {
        const w = src.videoWidth || src.width, h = src.videoHeight || src.height; if (!w || !h) return '';
        const sc = Math.min(1, 1600 / Math.max(w, h)); cv.width = Math.round(w * sc); cv.height = Math.round(h * sc);
        cx.drawImage(src, 0, 0, cv.width, cv.height);
        const img = cx.getImageData(0, 0, cv.width, cv.height);
        return window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })?.data || '';
    };
}
// Atver kameru elementā box. onCode izsauc katram jaunam kodam. Atgriež apturēšanas funkciju.
async function startScanner(box, onCode, { continuous = false, onEnd = null } = {}) {
    // iPhone: skaņa (trauksme, sagatavotie skaņas elementi) var pārtraukt kameru — pirms kameras to apklusina.
    try { stopAlarm(); if (typeof alarmEls !== 'undefined' && alarmEls) Object.values(alarmEls).forEach(a => { try { a.pause(); } catch { } }); if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { }
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Kamera nav pieejama. Lapai jābūt atvērtai caur HTTPS, un pārlūkam jāatļauj kamera.');
    const detect = await makeDetector();
    const video = document.createElement('video'); video.playsInline = true; video.muted = true; video.autoplay = true; video.setAttribute('playsinline', '');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    let stopped = false, last = '', lastAt = 0;
    const stop = () => { if (stopped) return; stopped = true; stream.getTracks().forEach(t => t.stop()); video.remove(); };
    // Ja sistēma kameru pārtrauc (zvans, cita lietotne, skaņa), paziņo, nevis klusi aizver.
    stream.getVideoTracks().forEach(t => t.addEventListener('ended', () => { if (!stopped) { stop(); onEnd?.(); } }));
    if (!box.isConnected) { stop(); return stop; }
    box.hidden = false; box.prepend(video); video.srcObject = stream;
    await video.play().catch(() => { });
    const loop = async () => {
        if (stopped) return;
        if (!video.isConnected) { stop(); return; }
        if (video.readyState >= 2) {
            let v = ''; try { v = await detect(video); } catch { }
            if (v && !(v === last && Date.now() - lastAt < 5000)) {
                last = v; lastAt = Date.now();
                if (!continuous) stop();
                try { await onCode(v); } catch { }
                if (!continuous) return;
            }
        }
        setTimeout(loop, 150);
    };
    loop();
    return stop;
}
async function decodeImageFile(file) {
    const detect = await makeDetector(), bm = await createImageBitmap(file);
    const v = await detect(bm); if (!v) throw Error('Attēlā QR kods nav atrasts.'); return v;
}
function beep(ok = true) {
    try { navigator.vibrate?.(ok ? 60 : [60, 60, 60]); } catch { }
    try {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        beep.ctx ||= new A(); const c = beep.ctx, o = c.createOscillator(), g = c.createGain();
        o.frequency.value = ok ? 1046 : 330; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + (ok ? 0.12 : 0.3));
    } catch { }
}

// Skolēna atbloķēšanas skenēšana.
let unlockStop = null;
function stopUnlockCamera() { unlockScanSession++; try { unlockStop?.(); } catch { } unlockStop = null; unlockScanOpen = false; const box = $('unlockVideo'); if (box) { box.hidden = true; box.replaceChildren(); } if (typeof alarmLocked === 'function' && alarmLocked()) setTimeout(() => { if (!unlockScanOpen && alarmLocked()) startAlarm(); }, 400); }
async function scanUnlockCamera() {
    if (unlockScanOpen) { stopUnlockCamera(); render(); return; }
    const box = $('unlockVideo'), session = ++unlockScanSession;
    unlockScanOpen = true;
    const cancel = document.createElement('button'); cancel.textContent = 'Aizvērt kameru'; cancel.className = 'mt'; cancel.onclick = () => { stopUnlockCamera(); };
    try {
        const stop = await startScanner(box, async value => {
            unlockStop = null; unlockScanOpen = false;
            try { await verifyUnlock(extract(value, 'unlock')); } catch (e) { notice = e.message; }
            render();
        });
        if (session !== unlockScanSession) { stop(); return; }
        unlockStop = stop; box.append(cancel);
    } catch (e) {
        unlockScanOpen = false;
        notice = 'Kamera nav pieejama. Noskenē instruktora QR ar telefona kameru un atver saiti tajā pašā pārlūkā.';
        render();
    }
}

// Instruktora sērijveida skenēšana: katrs noskenētais iesniegums tiek uzreiz importēts.
let scanStop = null, scanLog = [], scanSeen = new Set();
function stopScan() { try { scanStop?.(); } catch { } scanStop = null; }
function logScan(text, ok) {
    scanLog.unshift({ time: new Date().toLocaleTimeString('lv-LV'), text, ok }); scanLog = scanLog.slice(0, 50);
    const el = $('scanLog'); if (el) el.innerHTML = scanLogHtml();
}
function scanLogHtml() { return scanLog.map(x => `<div class="scanrow ${x.ok ? 'ok' : 'bad'}"><span class="muted">${E(x.time)}</span> ${E(x.text)}</div>`).join('') || '<p class="muted">Vēl nekas nav noskenēts.</p>'; }
async function startBatchScan() {
    if (scanStop) { stopScan(); render(); return; }
    const box = $('videoBox');
    scanStop = await startScanner(box, async value => {
        if (value.startsWith('RCH1:')) { const h = takeHandPart(value); if (h) { logScan(`Pārnese no datora: ${h.got}/${h.n} daļas`, true); if (h.done) { beep(true); stopScan(); page = 'data'; notice = 'Visas daļas saņemtas. Ieraksti kodu no datora ekrāna.'; render(); } } return; }
        if (!value.includes('submit=')) { beep(false); logScan('Tas nav iesnieguma vai incidenta QR.', false); return; }
        if (scanSeen.has(value)) return;
        try {
            const r = await importSubmission(value, { quiet: true }); scanSeen.add(value);
            if (r.kind === 'dup') { logScan(`${r.name}: jau saņemts`, true); return; }
            if (r.kind === 'pendingDup') return;
            if (r.kind === 'pending') { beep(true); logScan(`📦 Darbs citam uzdevumam — saglabāts pārsūtīšanai uz datoru (kopā ${pendingList().length})`, true); const p = $('pendCount'); if (p) p.textContent = pendingList().length; return; }
            beep(true);
            if (r.kind === 'update') { logScan(`↻ ${r.name}: labots darbs, ${r.pct}% (jaunākā versija)`, true); return; }
            logScan(r.kind === 'incident' ? `⚑ Incidents: ${r.name} — atver sadaļu "Pārkāpumi"` : `✓ ${r.name}: ${r.pct}% · ${title}`, r.kind !== 'incident');
            const c = $('subCount'); if (c) c.textContent = subs.length; renderNav();
        } catch (e) { beep(false); logScan(e.message, false); }
    }, { continuous: true, onEnd: () => { scanStop = null; logScan('Kamera tika apturēta (iespējams, cita lietotne vai skaņa). Spied „Ieslēgt kameru” vēlreiz.', false); const b = document.querySelector('[data-a=scan]'); if (b) b.innerHTML = icon('scan') + 'Ieslēgt kameru'; } });
}
