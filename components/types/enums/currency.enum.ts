export const CurrencyEnum = {
    USD: "usd",
    KHR: "khr"
}

export type CurrencyEnum = (typeof CurrencyEnum)[keyof typeof CurrencyEnum];