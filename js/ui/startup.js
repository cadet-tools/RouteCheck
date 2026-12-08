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
    $('connectionNote').textContent = offline ? uiText('Bezsaistē. Pārbaudiet interneta savienojumu.') : uiText('Tiešsaistē');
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
    const attribution = student ? `<small class="startup-attribution">${uiLanguage === 'en' ? 'Powered by' : 'Darbina'} <span class="startup-powered-brand">Route<span>Check</span></span></small>` : '';
    content.innerHTML = uiText`<div class="brand">${LOGO}<div class="startup-wordmark"><b>Route<span>${label}</span></b>${attribution}</div></div><i class="cadet-mark" role="img" aria-label="CADET.LV"></i><p id="startupConnection" class="startup-connection" ${connectionUnavailable() ? '' : 'hidden'}>Pārbaudiet interneta savienojumu.<span>Rīks darbojas bezsaistē.</span></p>`;
    content.hidden = false;
}
function finishStartup(student) {
    if (!$('startup')?.remove) return;
    showStartup(student);
    setTimeout(() => {
        $('startup')?.remove();
        document.body.classList.remove('starting');
    }, Math.max(0, 2000 - (Date.now() - startupShownAt)));
}
// Tiešajām saitēm zīmols ir zināms uzreiz. Atsākot darbu no pamatsaites, to nosaka ielādētais skats.
if (previewMode || /^#(?:task=|result=|unlock=|student$|scan-task$)/.test(location.hash)) showStartup(true);
else if (presentWin || /[?&]feedbackPresent=1(&|$)/.test(location.search)) showStartup(false);
else if (!location.hash) {
    try {
        const hasDraft = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).some(k => k?.startsWith('routecheck:draft:'));
        if (!hasDraft) showStartup(false);
    } catch { }
}
