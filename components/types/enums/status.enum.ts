export const StatusEnum = {
    TRUE: true,
    FALSE: false,
    ACTIVE: "active",
    INACTIVE: "inactive",
    DRAFT: "drafted",
    CONFIRMED: "confirmed",
    CANCELLED: "cancelled",
    REJECTED: "rejected",
    AVAILABLE: "available",
    OUT_OF_STOCK: "out_of_stock"
}

export type StatusEnum = (typeof StatusEnum)[keyof typeof StatusEnum];