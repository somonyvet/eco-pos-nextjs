import {MongoObject} from "@/components/types/mongo-object";

export interface UnitProps extends MongoObject {
    name: string;
}

export const InitialUnit: UnitProps = {
    name: ""
}
