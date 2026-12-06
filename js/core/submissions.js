async function publish(silent = false) { if (!crypto.subtle)
    throw Error('Šifrēšanai nepieciešams HTTPS vai atbalstīta lokālā vide.'); if (refs.some(r => ['from', 'to'].some(k => !/^\d{8}$/.test(r[k]))))
    throw Error('Pareizajām koordinātēm jābūt 8 cipariem.'); await keys(); const p = await crypto.subtle.exportKey('jwk', publicKey); publicTask = { title, group, n: refs.length, values: refs.map(r => Object.fromEntries(fields.filter(([k]) => given[k]).map(([k]) => [k, r[k]]))), graded: cp(graded), given: cp(given), strict: cfg.strict, id: id(), verifyKey: await crypto.subtle.exportKey('jwk', signPublic), key: { kty: 'RSA', n: p.n, e: p.e, alg: 'RSA-OAEP-256', ext: true } }; assignmentLink = link('task', encodeObj(publicTask)); qrText = assignmentLink; qrRender = true; if (!silent) {
    page = 'qr';
    render();
} }
async function submit() { if (!name.trim() || !studentGroup.trim())
    throw Error('Norādi vārdu, uzvārdu un grupu.'); if (!task().key) {
    if (standalone)
        throw Error('Uzdevumam nav publiskās atslēgas.');
    await publish(true);
} let t = task(), data = { id: attempt, task: t.id, name: name.trim(), group: studentGroup.trim(), a: answers.map(a => fields.map(([k]) => a[k] || '')), events }; const packet = await encryptPacket(data); if (lockedUntil > Date.now())
    return; packetLink = packet; qrText = packetLink; qrRender = true; subview = 'sent'; page = 'student'; if (resumedAttempt === attempt) {
    try {
        localStorage.removeItem(lockKey());
    }
    catch { }
    ;
    resumedAttempt = '';
} render(); }
async function importSubmission(value) { if (!privateKey)
    throw Error('Atver instruktora sesiju, kurā izveidots uzdevums.'); let [w, i, c] = extract(value, 'submit').split('.'); let raw = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, privateKey, unb64(w)); let key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); let o = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(i) }, key, unb64(c)))); if (o.task !== publicTask?.id)
    throw Error('Kods neatbilst aktīvajam uzdevumam.'); if (o.kind === 'incident') {
    if (typeof o.incidentId !== 'string' || typeof o.id !== 'string' || typeof o.type !== 'string' || !Number.isFinite(o.until))
        throw Error('Nederīgs incidenta ieraksts.');
    let old = incidents.find(x => x.incidentId === o.incidentId);
    if (!old) {
        incidents.push(o);
        old = o;
    }
    selectedIncident = old;
    unlockToken = '';
    notice = 'Incidenta ziņojums saņemts.';
    page = 'incidents';
    render();
    return;
} if (!Array.isArray(o.a) || o.a.length !== refs.length || !o.a.every(a => Array.isArray(a) && a.length === fields.length && a.every(v => typeof v === 'string')))
    throw Error('Nederīga iesnieguma struktūra.'); if (subs.some(s => s.id === o.id))
    throw Error('Šis iesniegums jau ir saņemts.'); subs.push({ id: o.id, name: String(o.name), group: String(o.group), answers: o.a.map(a => Object.fromEntries(fields.map(([k], i) => [k, a[i]]))), events: Array.isArray(o.events) ? o.events : [] }); active = subs.length - 1; notice = 'Iesniegums atšifrēts, saņemts un pārbaudīts.'; page = 'review'; render(); }
