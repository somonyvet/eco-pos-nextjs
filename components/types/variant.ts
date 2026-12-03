import {MongoObject} from "@/components/types/mongo-object";
import {FileProps} from "@/components/types/file";
import {ProductProps} from "@/components/types/product";

export interface UnitProps {
    name: string;
    value: number;
    compareUnit?: string;
}

export const InitialUnit: UnitProps = {
    name: "",
    value: 0,
    compareUnit: ""
}

export interface VariantProps extends MongoObject {
    name: string;
    barcode: string;
    description: string;
    image: string | FileProps | null;
    baseUnit: string;
    lowStockThreshold?: number;
    units: UnitProps[];
    product?: ProductProps;
}

export const InitialVariant: VariantProps = {
    name: "",
    barcode: "",
    description: "",
    image: null,
    baseUnit: "",
    units: [InitialUnit]
}
