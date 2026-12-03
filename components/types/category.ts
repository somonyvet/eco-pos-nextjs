import {MongoObject} from "@/components/types/mongo-object";

export interface CategoryProps extends MongoObject {
    name: string;
    description: string;
    status: boolean;
}

export const InitialCategory: CategoryProps = {
    name: "",
    description: "",
    status: true
}