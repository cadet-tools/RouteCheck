let startupShownAt = 0, startupBrand = '';
function showStartup(student) {
    const content = $('startupContent');
    if (!content?.querySelector) return;
    const label = student ? 'Write' : 'Check';
    if (startupBrand === label) return;
    startupBrand = label; startupShownAt = Date.now();
    const attribution = student ? '<small class="startup-attribution">Darbina RouteCheck</small>' : '';
    content.innerHTML = `<div><div class="brand">${LOGO}<b>Route<span>${label}</span></b></div>${attribution}</div><i class="cadet-mark" role="img" aria-label="CADET.LV"></i>`;
    content.hidden = false;
}
function finishStartup(student) {
    if (!$('startup')?.remove) return;
    showStartup(student);
    setTimeout(() => {
        $('startup')?.remove();
        document.body.classList.remove('starting');
    }, Math.max(0, 1000 - (Date.now() - startupShownAt)));
}
// Tiešajām saitēm zīmols ir zināms uzreiz. Atsākot darbu no pamatsaites, to nosaka ielādētais skats.
if (previewMode || /^#(?:task=|result=|unlock=|student$)/.test(location.hash)) showStartup(true);
else if (presentWin || /[?&]feedbackPresent=1(&|$)/.test(location.search)) showStartup(false);
else if (!location.hash) {
    try {
        const hasDraft = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).some(k => k?.startsWith('routecheck:draft:'));
        if (!hasDraft) showStartup(false);
    } catch { }
}
