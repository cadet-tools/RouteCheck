// Tastatūras aizvēršana (6.18.1): godīgas izpildes režīmā telefonā tastatūru aizver, pieskaroties rīka logo augšā.
// Tīmekļa lapa nevar atslēgt telefona tastatūras pogas, tāpēc aizvēršanu ar tastatūras pogu (vai tās joslas ikonām)
// atpazīst pēc tā, ka lauks zaudē fokusu bez pieskāriena lapā un bez Enter, un to ieraksta darba žurnālā.
let kbLastTap = 0, kbLastEnter = 0, kbLogoTap = 0, kbLastLog = 0;
const kbCoarse = () => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } };
const kbField = el => !!el && el.tagName === 'INPUT' && !el.readOnly && !!el.closest?.('.student') && el.matches?.('[data-field-entry],[data-answer],[data-cell],#name,#studentGroup,#studentSchool,#studentIns');
const kbRuleOn = () => typeof guarding === 'function' && guarding() && kbCoarse();
function kbSetOpen(on) { try { document.body.classList.toggle('kb-open', !!on && kbRuleOn()); } catch { } }
function kbCloseByLogo() {
    kbLogoTap = Date.now();
    const el = document.activeElement;
    if (kbField(el)) el.blur();
    kbSetOpen(false);
}
if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('pointerdown', e => {
        kbLastTap = Date.now();
        if (e.target.closest?.('[data-kb-close]')) { e.preventDefault(); kbCloseByLogo(); }
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Tab') kbLastEnter = Date.now(); }, true);
    document.addEventListener('focusin', e => { if (kbField(e.target)) kbSetOpen(true); });
    document.addEventListener('focusout', e => {
        if (!kbField(e.target)) return;
        const moved = kbField(e.relatedTarget);
        if (!moved) kbSetOpen(false);
        if (moved || !kbRuleOn()) return;
        const n = Date.now();
        if (n - kbLogoTap < 800 || n - kbLastTap < 800 || n - kbLastEnter < 800) return;
        // Ja aizgāja arī no lapas, to uzskaita iziešanas pārbaude; šeit tikai tastatūras poga lapas iekšienē.
        setTimeout(() => {
            if (document.hidden || !document.hasFocus?.() || kbField(document.activeElement)) return;
            if (Date.now() - kbLastLog > 10000) {
                kbLastLog = Date.now();
                events.push({ time: dt(), type: 'Tastatūra aizvērta ar tastatūras pogu, nevis ar rīka logo' });
                try { saveDraft(); } catch { }
            }
        }, 250);
    });
}
