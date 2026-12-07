// Iestatījumi (instruktora profils, izskats, skaņa) un kartītes koplietošana (6.5).
function avatar(cls = '') { const n = profileName(); return `<span class="av ${cls} ${n ? '' : 'empty'}" aria-hidden="true">${n ? E(initials(n)) : icon('user')}</span>`; }
let shareOut = null, shareIn = '';
function prefsPage() {
    const p = profile(), tp = themePref(), sug = profileSuggest && !profileName();
    const themeOpt = [['auto', 'Pēc ierīces'], ['light', 'Gaiša'], ['dark', 'Tumša']];
    return header('Iestatījumi', 'Šai ierīcei — pāriet uz telefonu kopā ar „Pārnest uz telefonu”') +
        `<section class="card"><h2>Profils</h2>${sug ? `<div class="notice warn mt-s">Uzdevums saņemts no ${E(profileSuggest)}. Ja šis ir tavs telefons — spied „Tas esmu es”. Ja šo ierīci lietos cits instruktors, ieraksti viņa vārdu.</div>` : ''}` +
        `<div class="prof mt">${avatar('lg')}<div class="prof-f"><label for="profName">Vārds, uzvārds</label><input id="profName" value="${E(p.name || '')}" maxlength="60" autocomplete="name" autocapitalize="words" placeholder="piem., Jānis Eglis"></div></div>` +
        `${sug ? `<div class="row mt-s">${btn('Tas esmu es: ' + E(profileSuggest), 'profMe', '', 'primary')}</div>` : ''}` +
        `<label class="check mt"><input type="checkbox" id="profCheck" ${p.check !== false ? 'checked' : ''}><span><b>Pārbaudīt skolēna izvēlēto instruktoru</b><br><span class="muted small">Ja skolēns izvēlējies citu instruktoru, darbs netiek saglabāts, kamēr tu neizlem — pieņemt vai atcelt. Salīdzina bez garumzīmēm; „J. Eglis” atbilst „Jānis Eglis”.</span></span></label></section>` +
        `<section class="card"><h2>Izskats un skaņa</h2><label>Tēma</label><div class="seg mt-s" role="group" aria-label="Tēma">${themeOpt.map(([k, l]) => `<button type="button" data-a="setTheme" data-v="${k}" aria-pressed="${tp === k}" class="${tp === k ? 'on' : ''}">${l}</button>`).join('')}</div>` +
        `<label class="check mt"><input type="checkbox" id="profSound" ${p.sound !== false ? 'checked' : ''}><span><b>Skaņas signāls, skenējot darbus</b><br><span class="muted small">Izslēdzot telefons tikai vibrē (ja var).</span></span></label></section>` +
        `<section class="card"><h2>Jaunām kartītēm</h2><label for="insDef">Instruktoru saraksts skolēnu izvēlnei (katrs savā rindā)</label><textarea id="insDef" rows="3" class="mt-s" placeholder="${E(p.name || 'Jānis Eglis')}">${E((workspace.insDefault || []).join('\n'))}</textarea><p class="hint">Atsevišķai kartītei sarakstu var mainīt sadaļā „Vērtēšana un laiks”.</p></section>`;
}
// Koplietošanas kartes sadaļā „Dati un kopija”.
function shareCards() {
    const pub = !!activeKeys;
    const out = shareOut ? `<div class="share-out mt"><p><b>Gatavs: „${E(shareOut.title)}”</b> — ${shareOut.mode === 'session' ? 'kopīga nodarbība' : 'tikai kartīte'}.</p><div class="row mt-s">${btn('Kopēt saiti', 'shareCopy', '', 'primary')}${btn('Lejupielādēt failu', 'shareFile', '', '')}${btn('Gatavs', 'shareClear', '', 'ghost')}</div><p class="hint">Saiti vai failu sūti, piemēram, e-pastā vai WhatsApp. <b>Paroli pasaki atsevišķi</b> (mutiski vai citā kanālā) — bez tās kartīti neatvērs neviens, arī skolēns ar RouteCheck.</p></div>` :
        `<fieldset class="mt"><legend>Ko nosūtīt</legend><label class="check"><input type="radio" name="shareMode" value="card" checked><span><b>Tikai kartīti</b><br><span class="muted small">Atbildes un vērtēšana. Kolēģis to publicē pats — savs QR un savi rezultāti.</span></span></label><label class="check mt-s"><input type="radio" name="shareMode" value="session" ${pub ? '' : 'disabled'}><span><b>Kopīgu nodarbību</b><br><span class="muted small">${pub ? 'Tas pats skolēnu QR; katrs instruktors saņem savus darbus. Saņemtie darbi netiek nosūtīti.' : 'Pieejams pēc publicēšanas (Uzdevuma QR).'}</span></span></label></fieldset>` +
        `<div class="mt"><label for="sharePw">Parole (vismaz ${SHARE_MIN} rakstzīmes)</label><input id="sharePw" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="piem., kompass-24"></div><div class="row mt">${btn(icon('share') + 'Izveidot', 'shareMake', '', 'primary')}</div>`;
    return `<section class="card"><h2>Koplietot kartīti ar instruktoru</h2><p class="muted">Kartīte „${E(title)}” tiek šifrēta ar paroli. Atvērt to var tikai RouteCheck, ievadot paroli.</p>${out}</section>` +
        `<section class="card" id="shareInCard"><h2>Atvērt kolēģa kartīti</h2><p class="muted">Ielīmē saņemto saiti vai izvēlies failu un ievadi paroli.</p><textarea id="shareText" rows="2" class="mt" placeholder="https://…#share=…">${E(shareIn)}</textarea><div class="row mt-s">${btn('Izvēlēties failu', 'shareLoad', '', 'sm')}</div><input id="shareFileIn" type="file" accept=".json,.routecheck,application/json" hidden><div class="mt"><label for="shareOpenPw">Parole</label><input id="shareOpenPw" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"></div><div class="row mt">${btn('Atvērt', 'shareOpen', '', 'primary')}</div></section>`;
}
// Atverot saiti #share= — tikai paroles ievade.
function shareOpenPage() {
    return header('Kolēģa kartīte', 'Šifrēta RouteCheck kartīte') + `<section class="card"><p>Tev nosūtīta maršruta kartīte. Ievadi paroli, ko tev pateica instruktors.</p><div class="mt"><label for="shareOpenPw">Parole</label><input id="shareOpenPw" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="row mt">${btn('Atvērt kartīti', 'shareOpen', '', 'primary lg')}${btn('Atcelt', 'shareCancel', '', 'ghost')}</div><p class="hint">Kartīte tiks pievienota tavai darba videi šajā ierīcē. Esošie uzdevumi netiek mainīti.</p></section>`;
}
// Darbi, kur skolēns izvēlējies citu instruktoru (ielīmēti vai no faila).
function otherCard() {
    const q = otherQueue.filter(x => x.task === workspace.activeId); if (!q.length) return '';
    return `<section class="card other-card"><h2>Skolēns izvēlējies citu instruktoru</h2><p class="muted">Šie darbi nav saglabāti. Tu esi „${E(profileName())}”.</p>${q.map(x => `<div class="other-row"><div><b>${E(x.name)}</b><span class="muted small">Izvēlējās: ${E(x.ins)}</span></div><div class="row">${btn('Atcelt', 'otherNo', x.t, 'sm')}${btn('Pieņemt tomēr', 'otherYes', x.t, 'sm primary')}</div></div>`).join('')}</section>`;
}
