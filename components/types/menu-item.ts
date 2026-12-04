import {MongoObject} from "@/components/types/mongo-object";
import {CategoryProps} from "@/components/types/category";
import {SessionEnum} from "@/components/types/enums/pos.enum";

export interface MenuSizeProps {
    name: string;
    price: number;
}

export interface MenuItemProps extends MongoObject {
    name: string;
    nameKh: string;
    categoryId?: string;
    category?: CategoryProps | string;
    emoji: string;
    image: string;
    price: number;
    sizes: MenuSizeProps[];
    sessions: SessionEnum[];
    hasDrinkOptions: boolean;
    status: boolean;
}

export const InitialMenuItem: MenuItemProps = {
    name: "",
    nameKh: "",
    categoryId: "",
    emoji: "☕",
    image: "",
    price: 0,
    sizes: [],
    sessions: [],
    hasDrinkOptions: false,
    status: true
}
