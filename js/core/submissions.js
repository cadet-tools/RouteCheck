function isNum(v, max = Infinity) { v = String(v ?? '').trim(); if (!/^\d+(?:[.,]\d+)?$/.test(v)) return false; const n = Number(v.replace(',', '.')); return Number.isFinite(n) && n >= 0 && n <= max; }
// Pārbauda instruktora pareizās atbildes pirms publicēšanas.
function validateRefs() {
    refs.forEach((r, i) => {
        const row = `${i + 1}. posms (${seg(i)}): `;
        for (const k of ['from', 'to']) if ((graded[k] || given[k]) && !/^\d{8}$/.test(r[k])) throw Error(row + 'koordinātēm jābūt tieši 8 cipariem.');
        if ((graded.angle || given.angle) && !isNum(r.angle, 360)) throw Error(row + 'direkcijas leņķim jābūt skaitlim 0–360.');
        if ((graded.distance || given.distance) && !isNum(r.distance)) throw Error(row + 'attālumam jābūt skaitlim metros.');
        for (const k of ['legend', 'notes', 'mark']) if (graded[k] && !String(r[k] || '').trim()) throw Error(row + `lauks "${fields.find(f => f[0] === k)[1]}" ir vērtējams, bet pareizā atbilde nav ievadīta.`);
    });
}
// Publicē aktīvo uzdevumu. Atkārtoti izsaucot, izmanto to pašu uzdevuma ID un atslēgas (jau izdalītie QR paliek derīgi).
async function publish(silent = false) {
    if (!crypto.subtle) throw Error('Šifrēšanai nepieciešams HTTPS savienojums.');
    if (!publicTask) {
        validateRefs();
        if (!activeKeys) { activeKeys = await newTaskKeys(); keyCache.delete(workspace.activeId); }
        const k = await importTaskKeys(activeKeys); encPrivate = k.enc; signPrivate = k.sign;
        publicTask = { ...draftTask(), id: id(), ek: activeKeys.encPub, vk: activeKeys.signPub, published: Date.now() };
    }
    assignmentLink = link('task', await packObj(publicTask)); qrRender = true;
    saveWorkspace();
    if (!silent) { page = 'qr'; render(); }
}
async function submit() {
    if (!name.trim() || !studentGroup.trim()) throw Error('Norādi vārdu, uzvārdu un grupu.');
    if (!task().ek) { if (standalone) throw Error('Uzdevumam nav publiskās atslēgas.'); await publish(true); }
    let t = task(), data = { id: attempt, task: t.id, name: name.trim().slice(0, 120), group: studentGroup.trim().slice(0, 60), sent: dt(), a: answers.map(a => fields.map(([k]) => String(a[k] || '').slice(0, 200))), events };
    const packet = await encryptPacket(data);
    if (lockedUntil > Date.now()) return;
    packetLink = packet; qrText = packetLink; qrRender = true; subview = 'sent'; page = 'student';
    if (resumedAttempt === attempt) { try { localStorage.removeItem(lockKey()); } catch { } resumedAttempt = ''; }
    saveDraft(); render();
}
const cleanEvents = ev => (Array.isArray(ev) ? ev : []).slice(0, 200).map(e => ({ time: String(e?.time ?? '').slice(0, 40), type: String(e?.type ?? '').slice(0, 160) }));
// Importē iesniegumu vai incidentu. quiet=true: nepārslēdz lapu (sērijveida skenēšanai), atgriež rezultātu.
async function importSubmission(value, { quiet = false } = {}) {
    const token = extract(value, 'submit');
    const hit = await findPacketTask(token);
    if (!hit) throw Error('Šo kodu nevar atšifrēt nevienā šīs ierīces uzdevumā. Atver ierīci, kurā uzdevums izveidots, vai ielādē rezerves kopiju.');
    if (hit.id !== workspace.activeId) await activate(hit.id);
    const o = hit.o;
    if (o.kind === 'incident') {
        if (typeof o.incidentId !== 'string' || typeof o.id !== 'string' || typeof o.type !== 'string' || !Number.isFinite(o.until)) throw Error('Nederīgs incidenta ieraksts.');
        let old = incidents.find(x => x.incidentId === o.incidentId);
        if (!old) { incidents.push({ ...o, received: dt() }); old = incidents.at(-1); }
        selectedIncident = old; unlockToken = ''; saveWorkspace();
        if (quiet) return { kind: 'incident', name: String(o.name || '—') };
        notice = 'Incidenta ziņojums saņemts.'; page = 'incidents'; render(); return;
    }
    if (!Array.isArray(o.a) || o.a.length !== refs.length || !o.a.every(a => Array.isArray(a) && a.length === fields.length && a.every(v => typeof v === 'string'))) throw Error('Nederīga iesnieguma struktūra.');
    if (subs.some(s => s.id === o.id)) { if (quiet) return { kind: 'dup', name: String(o.name) }; throw Error('Šis iesniegums jau ir saņemts.'); }
    subs.push({ id: String(o.id), name: String(o.name).slice(0, 120), group: String(o.group).slice(0, 60), sent: String(o.sent || ''), received: dt(), answers: o.a.map(a => Object.fromEntries(fields.map(([k], i) => [k, a[i]]))), events: cleanEvents(o.events) });
    active = subs.length - 1; saveWorkspace();
    if (quiet) return { kind: 'submission', name: subs.at(-1).name, pct: assess(subs.at(-1)).pct };
    notice = 'Iesniegums atšifrēts, saņemts un pārbaudīts.'; page = 'review'; render();
}
