// Pārkārtošanas dalībnieki un iepriekšējie vērtējumi glabājas nodarbību vadītāja kartītē.
const retakeNameKey = value => String(value || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('lv');
const retakeKey = person => JSON.stringify([retakeNameKey(person.name), retakeNameKey(person.group), retakeNameKey(person.school)]);
function retakeParticipant(retake, person) {
    const key = retakeKey(person);
    return retake.participants.find(p => retakeKey(p) === key)
        || retake.participants.find(p => (!p.group || retakeNameKey(p.group) === retakeNameKey(person.group))
            && (!p.school || retakeNameKey(p.school) === retakeNameKey(person.school))
            && retakeNameKey(p.name) === retakeNameKey(person.name));
}
function retakePerson(name, group, school) {
    name = String(name || '').trim().slice(0, 120);
    group = String(group || '').trim().slice(0, 60);
    if (name.length < 3 || !/\p{L}{2}/u.test(name)) throw Error('Ieraksti izglītojamā vārdu un uzvārdu.');
    if (!group) throw Error('Ieraksti izglītojamā kursu vai grupu.');
    return { name, group, school: String(school || '').trim().slice(0, 100) };
}
async function createRetake(ids, extra) {
    const source = workspace.activeId;
    const participants = subs.filter(s => ids.has(s.id)).map(s => {
        const pct = assess(s).pct;
        return { name: s.name, group: s.group || group, school: s.school || '', previous: { id: s.id, pct, mark: markOf(pct) } };
    });
    for (const person of extra) participants.push(retakePerson(person.name, person.group, person.school));
    if (!participants.length) throw Error('Atzīmē vai pievieno vismaz vienu izglītojamo.');
    const seen = new Set();
    for (const person of participants) {
        const key = retakeKey(person);
        if (seen.has(key)) throw Error('Izvēlies vienu ierakstu izglītojamajam „' + person.name + '” šajā grupā.');
        seen.add(key);
    }
    validateRefs();
    const groups = new Set(participants.map(p => p.group));
    const schools = new Set(participants.map(p => p.school));
    await duplicateTask(source, { title: title.slice(0, 104) + uiText(' (pārkārtošana)'), group: groups.size === 1 ? participants[0].group : '', school: schools.size === 1 ? participants[0].school : '' });
    activeRecord().retake = { source, participants };
    saveWorkspace();
    await publish(true);
}

function checkRetakeSubmission(fresh, index) {
    const retake = activeRecord()?.retake;
    if (!retake) return;
    const participant = retakeParticipant(retake, fresh);
    if (!participant) throw Error('Šis izglītojamais un grupa nav pārkārtošanas sarakstā. Pārbaudi vārdu, grupu, skolu un uzdevuma QR.');
    if (index >= 0 && retakeParticipant(retake, subs[index]) !== participant) {
        throw Error('Šis pārkārtošanas mēģinājums jau ir saņemts citam izglītojamajam.');
    }
    if (subs.some((s, i) => i !== index && retakeParticipant(retake, s) === participant)) {
        throw Error('Šim izglītojamajam jau ir saņemts pārkārtošanas darbs.');
    }
}
