export const LocalstorageKeysEnum = {
    LANG: "_lang",
    TOKEN: "_t",
    USER: "_u",
    PERMISSIONS: "_p"
}

export type LocalstorageKeysEnum = (typeof LocalstorageKeysEnum)[keyof typeof LocalstorageKeysEnum]