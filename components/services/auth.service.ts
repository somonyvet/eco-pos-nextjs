import {deleteLocalItem, getLocalItem, setLocalItem} from "@utils/storageHelper";
import {LocalstorageKeysEnum} from "@/components/types/enums/localstorage-keys.enum";

export const getAuthToken = () => {
    if (typeof window === "undefined")
        return;

    return getLocalItem(LocalstorageKeysEnum.TOKEN);
}

export const setAuthToken = (token?: string) => {
    if (typeof window === "undefined")
        return;

    if (!token) {
        deleteLocalItem(LocalstorageKeysEnum.TOKEN);
        return;
    }

    setLocalItem(LocalstorageKeysEnum.TOKEN, token);
}

export const getLocalPermissions = () => {
    if (typeof window === "undefined")
        return;

    return getLocalItem(LocalstorageKeysEnum.PERMISSIONS);
}

export const setLocalPermissions = (permissions: string[] = []) => {
    if (typeof window === "undefined")
        return;

    if (!permissions.length) {
        deleteLocalItem(LocalstorageKeysEnum.PERMISSIONS);
        return;
    }

    setLocalItem(LocalstorageKeysEnum.PERMISSIONS, JSON.stringify(permissions));
}