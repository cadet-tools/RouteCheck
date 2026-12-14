// Īsais kods (sagatave, 6.22). Ja kamera nedarbojas, garu QR saturu (uzdevums, iesniegums, incidents, atļauja, atbloķēšana)
// varēs nodot ar 5 simbolu kodu: viena ierīce saturu nosūta serverim un parāda kodu, otra ievada kodu un saņem saturu.
// Serveris vēl nav izvēlēts (iespējams, Google Apps Script). Līdz tam rīkā redzams uzraksts „drīzumā” un nekas netiek sūtīts.
//
// Pieslēgšana: SHORT_CODE.provider = { put(text, { kind, ttlMs }) → Promise<kods>, get(kods) → Promise<teksts> }.
// Prasības serverim: glabā tikai to pašu tekstu, kas jau ir QR (iesniegumi un incidenti ir šifrēti nodarbību vadītājam),
// kods derīgs ≤ 30 min un vienreizējs (pēc nolasīšanas dzēš), ierobežots mēģinājumu skaits — 5 simbolus citādi var uzminēt.
const SHORT_CODE = { provider: null, ttlMs: 30 * 60000, alphabet: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', length: 5 };
let shortShown = null;
const shortCodeReady = () => !!(SHORT_CODE.provider && typeof SHORT_CODE.provider.put === 'function' && typeof SHORT_CODE.provider.get === 'function');
// Lietotāja ievadīto kodu normalizē: lielie burti, bez atstarpēm un domuzīmēm; O→0 un I→1 netiek jaukti, jo alfabētā to nav.
function shortCodeParse(value) {
    const code = String(value || '').toUpperCase().replace(/[\s-]/g, '');
    return code.length === SHORT_CODE.length && [...code].every(c => SHORT_CODE.alphabet.includes(c)) ? code : '';
}
async function shortCodePut(text, kind) {
    if (!shortCodeReady()) throw Error(uiText('Īsais kods vēl nav pieejams.'));
    const code = shortCodeParse(await SHORT_CODE.provider.put(String(text), { kind, ttlMs: SHORT_CODE.ttlMs }));
    if (!code) throw Error(uiText('Serveris neatgrieza derīgu kodu. Izmanto QR vai saiti.'));
    return code;
}
async function shortCodeGet(value) {
    const code = shortCodeParse(value);
    if (!code) throw Error(uiText('Kodam jābūt 5 simboliem.'));
    if (!shortCodeReady()) throw Error(uiText('Īsais kods vēl nav pieejams.'));
    const text = await SHORT_CODE.provider.get(code);
    if (typeof text !== 'string' || !text) throw Error(uiText('Kods nav atrasts vai tā derīgums beidzies.'));
    return text;
}
// Nodošanas puse: blakus QR. Kamēr serveris nav pieslēgts — „drīzumā”.
function shortCodeGive(kind) {
    if (!shortCodeReady()) return uiText`<div class="short-soon no-print"><span class="short-soon-t"><b>Īsais kods</b> <span class="muted">— ja kamera nedarbojas, otra ierīce ievadīs 5 simbolu kodu</span></span><span class="chip">drīzumā</span></div>`;
    if (shortShown && shortShown.kind === kind && shortShown.text === currentQrText()) return uiText`<div class="short-code no-print" aria-live="polite"><span class="muted">Īsais kods</span><b class="mono">${E(shortShown.code)}</b><span class="muted">Derīgs 30 min, vienu reizi.</span></div>`;
    return `<div class="short-soon no-print">${btn(uiText('Rādīt īso kodu'), 'shortGive', kind, 'sm')}</div>`;
}
// Saņemšanas puse: piezīme pie esošā saites vai koda lauka.
function shortCodeTakeNote() {
    return shortCodeReady() ? uiText('<p class="hint">Šeit var ievadīt arī 5 simbolu īso kodu.</p>')
        : uiText('<div class="short-soon"><span class="short-soon-t"><b>Ievadīt 5 simbolu kodu</b> <span class="muted">— ja kamera nedarbojas</span></span><span class="chip">drīzumā</span></div>');
}
