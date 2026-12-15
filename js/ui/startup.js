let startupShownAt = 0, startupBrand = '';
let openedFromCache = document.documentElement.dataset.offline === 'true';
let simulatedOffline = previewMode && /[?&]offline=1(?:&|$)/.test(location.search);
if (simulatedDevice === 'phone') document.documentElement.classList?.add('preview-phone');
function syncLearnerLayout() {
    document.documentElement.classList?.toggle('learner-desktop', learnerDesktopLayout());
}
syncLearnerLayout();
window.addEventListener('resize', syncLearnerLayout);
const connectionUnavailable = () => openedFromCache || navigator.onLine === false || simulatedOffline;
function updateConnectionStatus() {
    const offline = connectionUnavailable();
    const note = $('connectionNote');
    const hasCloud = typeof instructorCloudView === 'function' && instructorCloudView();
    note.classList.toggle('connection-cloud', hasCloud);
    if (hasCloud) {
        const state = cloudStatusForConnection(offline);
        const drive = `Google Drive · ${E(uiText(CLOUD_STATE[state]))}`;
        const details = !standalone && !instructorSignInRequired()
            ? uiText`<button type="button" class="connection-drive ghost ${state}" data-a="page" data-v="data" title="Dati un kopija">${drive}</button>`
            : `<span class="connection-drive ${state}">${drive}</span>`;
        const html = `<span class="connection-internet ${offline ? 'offline' : 'online'}">${E(uiText(offline ? 'Bezsaistē' : 'Tiešsaistē'))}</span>${details}`;
        if (note.innerHTML !== html) note.innerHTML = html;
    } else {
        note.textContent = offline ? uiText('Bezsaistē. Pārbaudiet interneta savienojumu.') : uiText('Tiešsaistē');
    }
    for (const id of ['top', 'calc']) $(id).classList.toggle('connection-offline', offline);
    const startupNote = $('startupConnection');
    if (startupNote) startupNote.hidden = !offline;
}
window.addEventListener('offline', updateConnectionStatus);
window.addEventListener('online', () => { openedFromCache = false; updateConnectionStatus(); });
window.addEventListener('message', event => {
    if (!previewMode || event.origin !== location.origin || event.source !== window.parent ||
        typeof event.data?.routeCheckOffline !== 'boolean') return;
    simulatedOffline = event.data.routeCheckOffline;
    updateConnectionStatus();
});
if (navigator.serviceWorker && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}
updateConnectionStatus();
if (uiLanguage === 'en') {
    document.title = 'RouteCheck — route cards';
    $('startup').setAttribute?.('aria-label', 'Loading');
    $('nav').setAttribute?.('aria-label', 'Session leader menu');
    $('tabbar').setAttribute?.('aria-label', 'Main menu');
    $('studentPrivacyTitle').textContent = 'Privacy policy';
    $('studentPrivacyBody').setAttribute?.('aria-label', 'Privacy policy text');
    $('studentPrivacy').querySelector?.('button').replaceChildren('Close');
    $('blackout').textContent = 'Content hidden. Return to your task.';
}
function showStartup(student) {
    const content = $('startupContent');
    if (!content?.querySelector) return;
    const label = student ? 'Write' : 'Check';
    if (startupBrand === label) return;
    startupBrand = label; startupShownAt = Date.now();
    content.innerHTML = uiText`${entryBrand(student)}<i class="cadet-mark" role="img" aria-label="CADET.LV"></i><p id="startupConnection" class="startup-connection" ${connectionUnavailable() ? '' : 'hidden'}>Pārbaudiet interneta savienojumu.<span>Rīks darbojas bezsaistē.</span></p>`;
    content.hidden = false;
}
function finishStartup(student, quick = false) {
    if (!$('startup')?.remove) return;
    showStartup(student);
    setTimeout(() => {
        $('startup')?.remove();
        document.body.classList.remove('starting');
    }, Math.max(0, (quick ? 500 : 3000) - (Date.now() - startupShownAt)));
}
// Tiešajām saitēm zīmols ir zināms uzreiz. Atsākot darbu no pamatsaites, to nosaka ielādētais skats.
if (previewMode || /^#(?:task=|receipt=|result=|unlock=|student$|scan-task$)/.test(location.hash)) showStartup(true);
else if (/[?&]feedbackPresent=1(&|$)/.test(location.search)) {
    $('startup').classList.add?.('startup-quick');
    showStartup(false);
}
else if (presentWin) showStartup(false);
else if (!location.hash) {
    try {
        const hasDraft = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).some(k => k?.startsWith('routecheck:draft:'));
        if (!hasDraft) showStartup(false);
    } catch { }
}
