function tutorial() {
    const t = task(), strict = t.strict;
    let content = '';
    const steps = ['Darba sākšana', 'Koordinātes', 'Leņķis un attālums', 'Pārbaude un iesniegšana', 'Godīga izpilde'];
    if (tutorialStep === 0)
        content = `<h2>Kā aizpildīt maršruta kartīti?</h2><p class="lead">Īsa praktiska pamācība pirms darba. Piemēri nav pārbaudes darba atbildes.</p><div class="tutorial-example"><strong>1. Sākumā norādi savu vārdu, uzvārdu un grupu.</strong><p class="mt">2. Aizpildi katru maršruta posmu secīgi: S → KP1 → … → F.</p><p class="mt">3. Laukus, kurus instruktors ir devis, nemaini.</p></div><p class="muted">Uzdevumā ir ${t.n} posmi. Vērtējamie lauki: ${E(fields.filter(([k]) => t.graded[k] && !t.given[k]).map(([, l]) => l).join(', ') || 'Instruktora norādītie lauki')}.</p>`;
    if (tutorialStep === 1)
        content = `<h2>Koordinātes — 8 cipari</h2><p class="lead">Kartē nolasi divus četrciparu skaitļus: vispirms <b>X</b> (pa labi), tad <b>Y</b> (uz augšu). Ieraksti tos vienā laukā bez atstarpēm. Nulles sākumā saglabā.</p><div class="tutorial-example"><p>Tavs vingrinājums — kartē nolasīts:</p><div class="coord-parts mt-s"><div><span class="muted small">X</span><b class="mono">${tutorialEx.x}</b></div><div><span class="muted small">Y</span><b class="mono">${tutorialEx.y}</b></div></div></div><label for="tCoord">Ieraksti šo koordināti vienā laukā</label><input id="tCoord" class="mono" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="8 cipari" value="${E(tutorialCoord)}">`;
    if (tutorialStep === 2)
        content = `<h2>Direkcijas leņķis un attālums</h2><p class="lead">Direkcijas leņķi ievadi grādos, attālumu metros. Neievadi mērvienību simbolus.</p><div class="tutorial-example"><strong>Praktiskais piemērs</strong><p class="mt">Kartē izmērīts 126° un 350 m. Aizpildi abus laukus.</p></div><div class="grid2"><div><label for="tAngle">Direkcijas leņķis (°)</label><input id="tAngle" inputmode="decimal" value="${E(tutorialAngle)}" placeholder="Grādi"></div><div><label for="tDistance">Attālums (m)</label><input id="tDistance" inputmode="decimal" value="${E(tutorialDistance)}" placeholder="Metri"></div></div><p class="muted mt">Leģendā apraksti objekta pazīmes, piezīmēs — nepieciešamo informāciju, marķējumā — punktā atrasto kodu, ja instruktors to prasa.</p>`;
    if (tutorialStep === 3)
        content = `<h2>Pārskati un iesniedz</h2><p class="lead">Kad visi prasītie lauki aizpildīti, atver kartītes priekšskatījumu. Ja pamani kļūdu, atgriezies un izlabo.</p><h3 class="mt">Ko dari pēc darba iesniegšanas?</h3>${[['save', 'Saglabāju ekrānuzņēmumu un aizveru lapu'], ['qr', 'Parādu iesnieguma QR kodu instruktoram'], ['leave', 'Aizveru lapu bez iesniegšanas']].map(([v, l]) => btn(l, 'tutorialChoice', v, 'choice ' + (tutorialChoice === v ? 'picked' : ''))).join('')}<p class="muted mt">Sagaidi instruktora apstiprinājumu, ka darbs ir saņemts.</p>`;
    if (tutorialStep === 4)
        content = `<h2>Godīga darba izpilde</h2><p class="lead">Pirms darba uzsākšanas iepazīsties ar noteikumiem.</p><div class="tutorial-example"><strong>Darba izpildes noteikumi</strong><p class="mt">Darbu izpildi patstāvīgi. Pārkāpumu gadījumā rīks reģistrē darbību un bloķē iespēju turpināt darba aizpildīšanu. Vērsies pie instruktora.</p>${t.leaves ? `<p class="mt-s"><b>Neizej no darba lapas</b>: neatver citas lietotnes, cilnes vai sākuma ekrānu. Pēc ${t.leaves}. iziešanas darbs tiks apturēts.</p>` : ''}${t.limit ? `<p class="mt-s"><b>Darba laiks: ${t.limit} min.</b> Laiks sākas, kad nospied „Sākt darbu”. Kad laiks beidzas, atbildes vairs nevar mainīt.</p>` : ''}</div>${!tutorialHelp ? `<label class="agree mt"><input type="checkbox" id="tAgree" ${tutorialAgree ? 'checked' : ''}><span>Esmu iepazinies ar pamācību un saprotu darba izpildes noteikumus.</span></label>` : ''}`;
    return `<div class="tutorial"><div class="card"><div class="row between"><span class="tutorial-num">${E(t.title)}</span><span class="chip">${tutorialStep + 1}. solis no ${steps.length}</span></div><div class="tutorial-dots">${steps.map((_, i) => `<span class="${i <= tutorialStep ? 'on' : ''}"></span>`).join('')}</div>${content}${tutorialError ? `<div class="tutorial-error" role="alert">${E(tutorialError)}</div>` : ''}<div class="tutorial-nav">${tutorialStep ? btn('Atpakaļ', 'tutorialPrev') : tutorialHelp ? btn('Aizvērt', 'tutorialClose') : ''}${btn(tutorialStep === 4 ? (tutorialHelp ? 'Atgriezties darbā' : 'Sākt darbu') : 'Turpināt', 'tutorialNext', '', 'primary')}</div>${tutorialHelp && tutorialStep > 0 ? `<div class="mt">${btn('Atgriezties darbā', 'tutorialClose')}</div>` : ''}</div><p class="muted center small mt">Pamācība pirms darba: ${E(steps[tutorialStep])}</p></div>`;
}
function startTutorial(help = false) { tutorialHelp = help; tutorialReturn = subview === 'tutorial' ? 'form' : subview; tutorialStep = 0; tutorialCoord = ''; tutorialAngle = ''; tutorialDistance = ''; tutorialChoice = ''; tutorialAgree = false; tutorialError = ''; subview = 'tutorial'; tutorialEx = newTutorialEx(); }
// Katram skolēnam savs vingrinājums: X bieži ar nullēm sākumā, lai iemācītos tās saglabāt.
function newTutorialEx() { const r = n => String(Math.floor(Math.random() * n)); return { x: '0' + r(10) + r(10) + r(10), y: String(1000 + Math.floor(Math.random() * 9000)) }; }
let tutorialEx = newTutorialEx();
function tutorialNext() { tutorialError = ''; if (!tutorialHelp) {
    if (tutorialStep === 1 && tutorialCoord !== tutorialEx.x + tutorialEx.y) {
        tutorialError = tutorialCoord === tutorialEx.y + tutorialEx.x ? 'Secība nav pareiza: vispirms X, tad Y.' : tutorialCoord.length !== 8 ? `Vajag tieši 8 ciparus (tagad ${tutorialCoord.length}). Saglabā nulles sākumā.` : 'Pārbaudi ciparus: vispirms X, tad Y, viss vienā laukā.';
        return;
    }
    if (tutorialStep === 2 && (Number(tutorialAngle) !== 126 || Number(tutorialDistance) !== 350)) {
        tutorialError = 'Pārbaudi piemēru: ievadi leņķi un attālumu bez mērvienību simboliem.';
        return;
    }
    if (tutorialStep === 3 && tutorialChoice !== 'qr') {
        tutorialError = 'Izvēlies, kā instruktors saņem darbu. Mēģini vēlreiz.';
        return;
    }
    if (tutorialStep === 4 && !tutorialAgree) {
        tutorialError = 'Pirms darba uzsākšanas apstiprini, ka esi iepazinies ar noteikumiem.';
        return;
    }
} if (tutorialStep < 4) {
    tutorialStep++;
    return;
} if (tutorialHelp) {
    subview = tutorialReturn;
    tutorialHelp = false;
    return;
} tutorialDone = true; subview = 'form'; events.push({ time: dt(), type: 'Pamācība izpildīta; noteikumi apstiprināti' });
if (!startedAt) startedAt = Math.max(now(), windowOf(task())?.start || 0);
// Godīgas izpildes režīmā Android/datorā atver pilnekrānu (iPhone to neatbalsta — tad turpina parasti).
if (standalone && task().strict) { try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch?.(() => { }); } catch { } } }
