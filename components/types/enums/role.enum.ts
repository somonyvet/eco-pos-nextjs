export const RoleEnum = {
    ADMIN: "admin",
    USER: "user"
};

export type RoleEnum = (typeof RoleEnum)[keyof typeof RoleEnum];