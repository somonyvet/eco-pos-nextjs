import {MongoObject} from "@/components/types/mongo-object";
import {SupplierProps} from "@/components/types/supplier";
import {StatusEnum} from "@/components/types/enums/status.enum";
import {VariantProps} from "@/components/types/variant";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {USD_TO_KHR_RATE} from "@utils/currencyHelper";

export interface SellingPriceProps {
    unitName: string;
    price: number;
    currency: CurrencyEnum;
}

export interface ImportItemProps {
    variantId?: string;
    variant?: VariantProps | string;
    batchNumber: string;
    expiryDate: string;
    importUnit: string;
    importQty: string | number;
    baseUnit: {
        name: string;
        value: number;
    };
    importUnitCurrency: CurrencyEnum;
    costPerImportUnit: string | number;
    baseUnitCurrency: CurrencyEnum;
    costPerBaseUnit: string | number;
    sellingPrices: SellingPriceProps[];
    batchId?: string;
    totalCost?: {
        total: number;
        currency: CurrencyEnum;
    }
}

export interface ImportProps extends MongoObject {
    supplierId?: string;
    supplier?: SupplierProps | string;
    importDate: Date | string;
    exchangeRate: number;
    note: string;
    status: StatusEnum;
    items: ImportItemProps[];
    totalAmount?: {
        usd: number;
        khr: number;
    }
}

export const InitialImportItem: ImportItemProps = {
    batchNumber: "",
    expiryDate: "",
    importUnit: "",
    importQty: "",
    baseUnit: {
        name: "",
        value: 0
    },
    importUnitCurrency: CurrencyEnum.USD,
    costPerImportUnit: "",
    baseUnitCurrency: CurrencyEnum.USD,
    costPerBaseUnit: "",
    sellingPrices: []
}

export const InitialImport: ImportProps = {
    supplierId: "",
    importDate: "",
    exchangeRate: USD_TO_KHR_RATE,
    note: "",
    status: StatusEnum.DRAFT,
    items: []
}
