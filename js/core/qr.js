function drawQR(text, canvas) { const q = new QRlib.QRCode(-1, QRlib.L); q.addData(text); q.make(); let n = q.getModuleCount(), pad = 4, scale = 5; canvas.width = canvas.height = (n + 2 * pad) * scale; let c = canvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#000'; for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
        if (q.isDark(y, x))
            c.fillRect((x + pad) * scale, (y + pad) * scale, scale, scale); }
function qrCanvas() { return '<div class="qr"><canvas id="qrcanvas" aria-label="QR kods"></canvas></div>'; }
function stopUnlockCamera() { unlockScanSession++; unlockCamera?.getTracks().forEach(t => t.stop()); unlockCamera = null; unlockScanOpen = false; const box = $('unlockVideo'); if (box) {
    box.hidden = true;
    box.replaceChildren();
} }
async function scanUnlockCamera() { if (unlockScanOpen) {
    stopUnlockCamera();
    return;
} if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
    notice = 'Izmanto telefona sistēmas kameru, noskenē instruktora QR un atver saiti tajā pašā pārlūkā.';
    render();
    return;
} if (BarcodeDetector.getSupportedFormats && !((await BarcodeDetector.getSupportedFormats()).includes('qr_code'))) {
    notice = 'Izmanto telefona sistēmas kameru QR nolasīšanai.';
    render();
    return;
} let session = ++unlockScanSession; unlockScanOpen = true; const box = $('unlockVideo'); box.hidden = false; const video = document.createElement('video'); video.playsInline = true; video.autoplay = true; video.muted = true; box.append(video); const cancel = document.createElement('button'); cancel.textContent = 'Aizvērt kameru'; cancel.className = 'mt'; cancel.onclick = stopUnlockCamera; box.append(cancel); try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    if (session !== unlockScanSession || !video.isConnected) {
        stream.getTracks().forEach(t => t.stop());
        return;
    }
    unlockCamera = stream;
    video.srcObject = stream;
    await video.play();
    const detector = new BarcodeDetector({ formats: ['qr_code'] });
    const loop = async () => { if (session !== unlockScanSession || !video.isConnected) {
        if (session === unlockScanSession)
            stopUnlockCamera();
        return;
    } let codes = []; try {
        codes = await detector.detect(video);
    }
    catch { } if (codes.length) {
        const value = codes[0].rawValue;
        stopUnlockCamera();
        try {
            await verifyUnlock(extract(value, 'unlock'));
        }
        catch (e) {
            notice = e.message;
        }
        render();
        return;
    } requestAnimationFrame(loop); };
    loop();
}
catch (e) {
    stopUnlockCamera();
    notice = 'Kamera nav pieejama. Izmanto telefona sistēmas kameru un atver QR saiti tajā pašā pārlūkā.';
    render();
} }
async function scanCamera() { if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia)
    throw Error('Šis pārlūks neatbalsta QR skenēšanu. Izmanto telefona sistēmas kameru.'); let video = document.createElement('video'); video.playsInline = true; video.autoplay = true; video.style.width = '100%'; $('videoBox').append(video); camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }); video.srcObject = camera; let detector = new BarcodeDetector({ formats: ['qr_code'] }); const loop = async () => { if (!video.isConnected) {
    camera?.getTracks().forEach(t => t.stop());
    return;
} try {
    let codes = await detector.detect(video);
    if (codes.length) {
        camera.getTracks().forEach(t => t.stop());
        importText = codes[0].rawValue;
        render();
        return;
    }
}
catch { } requestAnimationFrame(loop); }; loop(); }
