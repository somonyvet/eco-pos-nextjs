import {MongoObject} from "@/components/types/mongo-object";
import {VariantProps} from "@/components/types/variant";
import {SellingPriceProps} from "@/components/types/import";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {StatusEnum} from "@/components/types/enums/status.enum";

export interface ExportItemProps {
    variant?: VariantProps;
    exportUnit: {
        name: string;
        value: number;
    };
    exportQty: number;
    baseQty: number;
    sellingPrice: SellingPriceProps;
    totalPrice: {
        currency: CurrencyEnum;
        price: number;
    };
    allocations: {
        batch: string;
        deductedQty: number;
    }[];
    qtyBase?: number;
    baseUnit?: {
        name: string;
        value: number;
    };
    batchNumber?: string
    expiryDate?: string;
}

export interface ExportProps extends MongoObject {
    exportNo?: string;
    exportDate?: string;
    totalAmount?: {
        usd: number;
        khr: number;
    };
    items: ExportItemProps[];
    customer?: string;
    note?: string;
    status?: StatusEnum;
}

export const InitialExport: ExportProps = {
    items: [],
    customer: "",
    note: "",
    status: StatusEnum.CONFIRMED
}