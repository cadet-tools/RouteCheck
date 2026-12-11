// Neiestatīts limits atstāj attiecīgo darbību bez ierobežojuma.
const fieldLimit = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
let fieldUsage = {};

function answerLocation(k, j, t) {
    return k === 'pt' ? pointField(j, t) : [k, j];
}
function answerUsageKey(k, j, t) {
    const [field, leg] = answerLocation(k, j, t);
    return isCoordinateField(field)
        ? 'point:' + ptNames(t.n, t.pts)[leg + Number(field === 'to')]
        : field + ':' + leg;
}
const hasFieldLimits = t => fieldLimit(t.revealLimit) !== null || fieldLimit(t.editLimit) !== null;
function limitedAnswer(k, j, t = task()) {
    const [field] = answerLocation(k, j, t);
    return !t.given[field] && hasFieldLimits(t);
}
function answerAllowance(k, j, t = task()) {
    const key = answerUsageKey(k, j, t);
    const { reveals = 0, edits = 0 } = fieldUsage[key] || {};
    const remaining = (limit, used) => fieldLimit(limit) === null ? Infinity : Math.max(0, limit - used);
    const filled = String(cellGet(k, j, t)).trim() !== '';
    return { key, filled, reveals, edits, mayReveal: remaining(t.revealLimit, reveals),
        mayEdit: filled || edits ? remaining(t.editLimit, edits) : Infinity };
}
function adoptFieldUsage(saved) {
    for (const [key, usage] of Object.entries(saved || {})) {
        const previous = fieldUsage[key];
        fieldUsage[key] = {
            reveals: Math.max(fieldLimit(usage?.reveals) ?? 0, previous?.reveals ?? 0),
            edits: Math.max(fieldLimit(usage?.edits) ?? 0, previous?.edits ?? 0)
        };
    }
}
function syncFieldUsage() {
    if (!standalone || previewMode) return;
    try {
        const saved = JSON.parse(localStorage.getItem(draftKey()) || 'null');
        if (saved?.attempt !== attempt) return;
        // Iegūst jaunāko vērtību un skaitītājus arī tad, ja storage notikums vēl nav pienācis.
        if (Array.isArray(saved.answers) && saved.answers.length === task().n) answers = saved.answers;
        adoptFieldUsage(saved.fieldUsage);
    } catch { }
}
function withFieldAction(action) {
    const currentAttempt = attempt, taskId = task().id;
    const run = () => {
        if (attempt !== currentAttempt || page !== 'student' || task().id !== taskId ||
            !['form', 'preview'].includes(subview) || lockedUntil > Date.now() ||
            studentReviewDue() || submitting || (standalone && !previewMode && (readCompletion(taskId) || activeStudentLock(taskId)))) return;
        syncFieldUsage();
        return action();
    };
    return standalone && !previewMode && navigator.locks?.request
        ? navigator.locks.request('routecheck:fields:' + currentAttempt, run)
        : run();
}
function consumeReveal(k, j) {
    const t = task();
    if (!limitedAnswer(k, j, t)) return;
    const { key, filled, reveals, edits, mayReveal } = answerAllowance(k, j, t);
    if (!filled || !mayReveal) return;
    if (Number.isFinite(mayReveal)) {
        fieldUsage[key] = { reveals: reveals + 1, edits };
        refreshResume(true);
    }
    return { value: cellGet(k, j, t), remaining: Number.isFinite(mayReveal) ? mayReveal - 1 : Infinity };
}
function commitLimitedAnswer(k, j, raw) {
    const t = task();
    if (!limitedAnswer(k, j, t) || subview !== 'form' || timeUp()) return;
    const { key, filled, reveals, edits, mayEdit } = answerAllowance(k, j, t);
    if (!mayEdit) return { locked: true };
    const [field] = answerLocation(k, j, t);
    const value = sanitizeField(field, raw);
    if (value === cellGet(k, j, t)) return { saved: true };
    const error = value.trim() ? fieldError(field, value, t) : uiText('Ievadi vērtību.');
    if (error) return { error };
    cellSet(k, j, value);
    if (filled && Number.isFinite(mayEdit)) fieldUsage[key] = { reveals, edits: edits + 1 };
    refreshResume(true);
    return { saved: true };
}
