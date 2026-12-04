import {MongoObject} from "@/components/types/mongo-object";

export interface TableOrderSummaryProps {
    _id: string;
    orderNo: string;
    total: number;
    itemCount: number;
    createdAt: string;
    qrNew?: number;
}

export interface DiningTableProps extends MongoObject {
    name: string;
    zone: string;
    seats: number;
    status: boolean;
    currentOrder?: TableOrderSummaryProps | null;
}

export const InitialDiningTable: DiningTableProps = {
    name: "",
    zone: "Indoor",
    seats: 4,
    status: true
}
