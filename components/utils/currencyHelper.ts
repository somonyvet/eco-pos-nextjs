import {CurrencyEnum} from "@/components/types/enums/currency.enum";

export const USD_TO_KHR_RATE = 4000;

const getNormalizedRate = (rate?: number) => {
    if (!rate || !Number.isFinite(rate) || rate <= 0)
        return USD_TO_KHR_RATE;

    return rate;
}

const roundByCurrency = (value: number, currency: CurrencyEnum) => {
    if (!Number.isFinite(value))
        return 0;

    return currency === CurrencyEnum.USD ? Number(value.toFixed(2)) : Math.round(value);
}

export const convertCurrencyValue = (value: number, fromCurrency: CurrencyEnum, toCurrency: CurrencyEnum, rate?: number) => {
    if (!Number.isFinite(value))
        return 0;

    if (fromCurrency === toCurrency)
        return roundByCurrency(value, toCurrency);

    const exchangeRate = getNormalizedRate(rate);

    if (fromCurrency === CurrencyEnum.USD && toCurrency === CurrencyEnum.KHR)
        return roundByCurrency(value * exchangeRate, toCurrency);

    return roundByCurrency(value / exchangeRate, toCurrency);
}

export const getPriceByCurrency = (
    price: number | string,
    currency: CurrencyEnum,
    targetCurrency: CurrencyEnum,
    rate?: number
) => {
    if (price === "" || price === null || price === undefined)
        return "";

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice))
        return "";

    return convertCurrencyValue(numericPrice, currency, targetCurrency, rate);
}


// ---------- POS money helpers ----------
// Riel has no coins, so riel amounts are rounded to the nearest 100.
export const roundKhr = (value: number) => Math.round(value / 100) * 100;

export const usdToKhr = (value: number, rate: number = USD_TO_KHR_RATE) => roundKhr(value * getNormalizedRate(rate));

export const formatUsd = (value: number = 0) => `$${Number(value || 0).toFixed(2)}`;

export const formatKhr = (value: number = 0) => `${Math.round(value || 0).toLocaleString("en-US")}៛`;

export const formatUsdKhr = (value: number = 0) => `${formatUsd(value)} / ${formatKhr(usdToKhr(value))}`;
