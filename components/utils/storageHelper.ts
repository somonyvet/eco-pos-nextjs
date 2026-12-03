// Local Storage
const getLocalItem = (key: string) => {
    if (typeof window === "undefined") return;

    const item = localStorage.getItem(key);

    if (!item) return null;

    try {
        return JSON.parse(btoa(item));
    } catch {
        return atob(item);
    }
}
const setLocalItem = (key: string, value: string) => {
    if (typeof window === "undefined") return;

    localStorage.setItem(key, btoa(value));
}
const deleteLocalItem = (key: string) => {
    if (typeof window === "undefined") return;

    localStorage.removeItem(key);
}
const clearLocalItems = () => {
    if (typeof window === "undefined") return;

    localStorage.clear();
}

// Session Storage
const getSessionItem = (key: string) => {
    if (typeof window === "undefined") return;

    const item = sessionStorage.getItem(key);

    if (!item) return null;

    try {
        return atob(JSON.parse(item))
    } catch {
        return atob(item);
    }
}
const setSessionItem = (key: string, value: string) => {
    if (typeof window === "undefined") return;

    sessionStorage.setItem(key, btoa(value));
}
const removeSessionItem = (key: string) => {
    if (typeof window === "undefined") return;

    sessionStorage.removeItem(key);
}
const clearSessionItems = () => {
    if (typeof window === "undefined") return;

    sessionStorage.clear();
}

export {
    getLocalItem,
    setLocalItem,
    deleteLocalItem,
    clearLocalItems,
    getSessionItem,
    setSessionItem,
    removeSessionItem,
    clearSessionItems
}