function b64(bytes) { let s = ''; for (const b of new Uint8Array(bytes))
    s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64(s) { let b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
const enc = new TextEncoder(), dec = new TextDecoder();
const encodeObj = o => b64(enc.encode(JSON.stringify(o))), decodeObj = s => JSON.parse(dec.decode(unb64(s)));
async function keys() { if (privateKey)
    return; let p = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']); privateKey = p.privateKey; publicKey = p.publicKey; const sig = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); signPrivate = sig.privateKey; signPublic = sig.publicKey; }
function link(kind, token) { return base ? base + '#' + kind + '=' + token : kind + '=' + token; }
function extract(value, kind) { let s = value.trim(), p = s.indexOf(kind + '='); if (p < 0)
    throw Error('Nepareizs ' + kind + ' kods.'); return s.slice(p + kind.length + 1).split(/[&\s]/)[0]; }
async function encryptPacket(data) { const t = task(), pk = await crypto.subtle.importKey('jwk', t.key, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']); const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']), iv = crypto.getRandomValues(new Uint8Array(12)); const wrapped = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pk, await crypto.subtle.exportKey('raw', key)); const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data))); return link('submit', b64(wrapped) + '.' + b64(iv) + '.' + b64(cipher)); }
async function makeUnlock() { if (!selectedIncident || !signPrivate)
    throw Error('Vispirms importē incidentu uzdevuma sākotnējā instruktora sesijā.'); const o = selectedIncident; const payload = encodeObj({ task: o.task, id: o.id, incidentId: o.incidentId, expires: Date.now() + 15 * 60000 }); const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, signPrivate, enc.encode(payload)); unlockToken = payload + '.' + b64(sig); unlockCode = unlockToken; }
async function verifyUnlock(code, { persist = true } = {}) { if (!incident || lockedUntil <= Date.now() || !task().verifyKey)
    throw Error('Nav aktīva incidenta.'); const raw = String(code).includes('unlock=') ? extract(code, 'unlock') : String(code).trim(); const [p, sig] = raw.split('.'); if (!p || !sig)
    throw Error('Nederīgs kods.'); const o = decodeObj(p); const key = await crypto.subtle.importKey('jwk', task().verifyKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64(sig), enc.encode(p)) || o.task !== task().id || o.id !== attempt || o.incidentId !== incident.incidentId || o.expires < Date.now())
    throw Error('Nederīgs vai beidzies atbloķēšanas kods.'); lockedUntil = 0; violationCount = 0; events.push({ time: dt(), type: 'Instruktors atbloķēja darbu' }); incident = null; incidentLink = ''; unlockCode = ''; resumedAttempt = attempt; stopUnlockCamera(); if (persist && standalone)
    persistResume(raw);
else if (persist) {
    try {
        localStorage.removeItem(lockKey());
    }
    catch { }
} notice = 'Darbs atbloķēts. Atbildes saglabātas.'; }
