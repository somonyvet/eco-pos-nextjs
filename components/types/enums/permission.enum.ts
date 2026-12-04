import {RoleEnum} from "@/components/types/enums/role.enum";

export const PermissionEnum = {
    DASHBOARD: {
        OVERVIEW: "dashboard.overview"
    },
    USER: {
        VIEW: 'user.view',
        CREATE: 'user.create',
        UPDATE: 'user.update',
        DELETE: 'user.delete',
    },
    CATEGORY: {
        VIEW: 'category.view',
        CREATE: 'category.create',
        UPDATE: 'category.update',
        DELETE: 'category.delete'
    },
    SUPPLIER: {
        VIEW: 'supplier.view',
        CREATE: 'supplier.create',
        UPDATE: 'supplier.update',
        DELETE: 'supplier.delete'
    },
    UNIT: {
        VIEW: 'unit.view',
        CREATE: 'unit.create',
        UPDATE: 'unit.update',
        DELETE: 'unit.delete'
    },
    PRODUCT: {
        VIEW: 'product.view',
        CREATE: 'product.create',
        UPDATE: 'product.update',
        DELETE: 'product.delete'
    },
    IMPORT: {
        VIEW: 'import.view',
        CREATE: 'import.create',
        UPDATE: 'import.update',
        DELETE: 'import.delete'
    },
    BATCH: {
        VIEW: 'batch.view',
        UPDATE: 'batch.update',
        DELETE: 'batch.delete'
    },
    EXPORT: {
        VIEW: 'export.view',
        CREATE: 'export.create',
        UPDATE: 'export.update'
    },
    // POS
    MENU: {
        VIEW: 'menu.view',
        CREATE: 'menu.create',
        UPDATE: 'menu.update',
        DELETE: 'menu.delete'
    },
    TABLE: {
        VIEW: 'table.view',
        CREATE: 'table.create',
        UPDATE: 'table.update',
        DELETE: 'table.delete'
    },
    ORDER: {
        VIEW: 'order.view',
        CREATE: 'order.create',
        UPDATE: 'order.update',
        CANCEL: 'order.cancel'
    }
}

export const PermissionsOnRole = {
    [RoleEnum.ADMIN]: Object.values(PermissionEnum).flatMap(group => Object.values(group)),
    [RoleEnum.USER]: Object.values(PermissionEnum).flatMap(group => Object.values(group))
}

export type PermissionEnum = (typeof PermissionEnum)[keyof typeof PermissionEnum];
