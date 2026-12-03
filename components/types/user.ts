import {MongoObject} from "@/components/types/mongo-object";
import {RoleEnum} from "@/components/types/enums/role.enum";

export interface UserProps extends MongoObject {
    name: string;
    username: string;
    email: string;
    phone: string;
    role: RoleEnum;
    active: boolean;
    avatar?: string;
}