// Izvēle pieder cilnei. Jaunā cilnē pēc noklusējuma atver pēdējo izvēli šajā pārlūkā.
const WORKSPACE_SELECTION_KEY = 'routecheck:workspace-selection';
const LOCAL_WS_KEY = 'routecheck:v4:workspace';
function googleWorkspaceAccount(value) {
    if (typeof value?.sub !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.sub) || typeof value.email !== 'string' || !value.email.trim()) return null;
    return { sub: value.sub, email: value.email.trim().slice(0, 254) };
}
function readWorkspaceSelection(storage) {
    try {
        const value = JSON.parse(storage.getItem(WORKSPACE_SELECTION_KEY) || 'null');
        if (typeof value?.chosen !== 'boolean') return null;
        const account = googleWorkspaceAccount(value.account);
        return value.account && !account ? null : { chosen: value.chosen, account };
    } catch { return null; }
}
function loadWorkspaceSelection() {
    let selection;
    try { selection = readWorkspaceSelection(sessionStorage); } catch { }
    if (!selection) try { selection = readWorkspaceSelection(localStorage); } catch { }
    selection ||= { chosen: false, account: null };
    try { sessionStorage.setItem(WORKSPACE_SELECTION_KEY, JSON.stringify(selection)); } catch { }
    return selection;
}
const workspaceSelection = loadWorkspaceSelection();
const workspaceAccount = workspaceSelection.account;
function workspaceStorageKey(key, account = workspaceAccount) {
    return account ? key + ':google:' + account.sub : key;
}
function chooseWorkspace(account) {
    const value = JSON.stringify({ chosen: true, account });
    // Pārslēdzot darba vidi, jaunajai lapai jāielasa tieši šīs cilnes izvēle.
    if (account || workspaceAccount) sessionStorage.setItem(WORKSPACE_SELECTION_KEY, value);
    else {
        workspaceSelection.chosen = true;
        try { sessionStorage.setItem(WORKSPACE_SELECTION_KEY, value); } catch { }
    }
    try { localStorage.setItem(WORKSPACE_SELECTION_KEY, value); } catch { }
}
