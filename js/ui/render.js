function render() { const isStudent = page === 'student'; document.body.classList.toggle('student-protected', isStudent && task().strict); document.body.classList.toggle('standalone', standalone); $('main').classList.toggle('protected', isStudent); $('nav').innerHTML = '<div class="eyebrow" style="padding:8px 10px">Darba vide</div>' + [['home', '◫  Pārskats'], ['editor', '⌖  Maršruta kartīte'], ['settings', '☷  Pielaides'], ['review', '✓  Darbu pārbaude'], ['incidents', '⚑  Pārkāpumi (' + incidents.length + ')'], ['transfer', '▧  QR / pārsūtīšana'], ['student', '▯  Skolēna skats']].map(([p, l]) => btn(l, 'page', p, page === p ? 'active' : '')).join('') + '<div class="note mt">Demo profils. Dati tikai šajā atvērtajā lapā.</div>'; $('status').textContent = standalone ? 'UZDEVUMS / RELEJS' : 'PROTOTIPS'; $('main').innerHTML = (notice ? `<div class="notice">${E(notice)}</div>` : '') + ({ home, editor, settings, review, transfer: transferPage, incidents: incidentsPage, student, qr: qrPage, unlockError: unlockErrorPage }[page] || home)(); if ($('qrcanvas')) {
    let data = page === 'incidents' ? link('unlock', unlockToken) : isStudent ? (lockedUntil > Date.now() ? incidentLink : packetLink) : assignmentLink;
    if (data) {
        try {
            drawQR(data, $('qrcanvas'));
        }
        catch (err) {
            $('qrcanvas').replaceWith(document.createTextNode('QR kodu neizdevās izveidot. Vērsies pie instruktora.'));
        }
    }
} }
