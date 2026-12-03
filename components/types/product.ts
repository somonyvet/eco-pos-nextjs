import {MongoObject} from "@/components/types/mongo-object";
import {CategoryProps} from "@/components/types/category";

export interface ProductProps extends MongoObject {
    name: string;
    barcode: string;
    categoryId: string;
    category?: CategoryProps;
    manufacturer: string;
    image: string | null;
    status: boolean;
}

export const InitialProduct: ProductProps = {
    name: "",
    barcode: "",
    categoryId: "",
    manufacturer: "",
    image: null,
    status: true
}