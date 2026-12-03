import {MongoObject} from "@/components/types/mongo-object";
import {VariantProps} from "@/components/types/variant";
import {SupplierProps} from "@/components/types/supplier";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {SellingPriceProps} from "@/components/types/import";
import {USD_TO_KHR_RATE} from "@utils/currencyHelper";

export interface BatchProps extends MongoObject {
    importNo: string;
    importDate: string;
    variant?: VariantProps;
    supplier?: SupplierProps;
    batchNumber: string;
    expiryDate: string;
    exchangeRate: number;
    baseUnit: {
        name: string;
        value: number;
    }
    qtyBase: number;
    baseUnitCurrency: CurrencyEnum;
    costPerBaseUnit: number;
    sellingPrices: SellingPriceProps[];
    status: boolean;
}

export const InitialBatch: BatchProps = {
    importNo: "",
    importDate: "",
    batchNumber: "",
    expiryDate: "",
    exchangeRate: USD_TO_KHR_RATE,
    baseUnit: {
        name: "",
        value: 1
    },
    qtyBase: 0,
    baseUnitCurrency: CurrencyEnum.USD,
    costPerBaseUnit: 0,
    sellingPrices: [],
    status: true
}
