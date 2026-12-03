import {MongoObject} from "@/components/types/mongo-object";

export interface SupplierProps extends MongoObject {
    name: string;
    email: string;
    phone: string;
    address: string;
    status: boolean;
}

export const InitialSupplier: SupplierProps = {
    name: "",
    email: "",
    phone: "",
    address: "",
    status: true
}