import {getLocalPermissions} from "@/components/services/auth.service";

export const hasPermission = (permission: string) => {
    const permissions = getLocalPermissions() ?? [];

    return permissions.includes(permission);
}