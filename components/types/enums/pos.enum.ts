export const SessionEnum = {
    MORNING: "morning",
    AFTERNOON: "afternoon",
    EVENING: "evening"
}

export type SessionEnum = (typeof SessionEnum)[keyof typeof SessionEnum];

export const OrderTypeEnum = {
    TAKEAWAY: "takeaway",
    DINE_IN: "dine_in"
}

export type OrderTypeEnum = (typeof OrderTypeEnum)[keyof typeof OrderTypeEnum];

export const OrderStatusEnum = {
    OPEN: "open",
    PAID: "paid",
    CANCELLED: "cancelled"
}

export type OrderStatusEnum = (typeof OrderStatusEnum)[keyof typeof OrderStatusEnum];

export const PaymentMethodEnum = {
    CASH: "cash",
    KHQR: "khqr"
}

export type PaymentMethodEnum = (typeof PaymentMethodEnum)[keyof typeof PaymentMethodEnum];
