import {InitialMeta, PaginationProps} from "@/components/types/pagination";

export interface ObjectList<T> {
    data: T[];
    meta: PaginationProps;
}

export const InitialObjectList: ObjectList<any> = {
    data: [],
    meta: InitialMeta
}