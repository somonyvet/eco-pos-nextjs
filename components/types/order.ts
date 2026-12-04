import {MongoObject} from "@/components/types/mongo-object";
import {OrderStatusEnum, OrderTypeEnum, PaymentMethodEnum, SessionEnum} from "@/components/types/enums/pos.enum";
import {DiningTableProps} from "@/components/types/dining-table";

export interface OrderItemProps {
    key: string;
    menuItem: string;
    name: string;
    nameKh: string;
    emoji: string;
    size?: string;
    sugar?: string;
    ice?: string;
    note?: string;
    qty: number;
    unitPrice: number;
    // "qr" = ordered by the customer from the table QR code
    source?: string;
    addedAt?: string;
}

export interface PaymentProps {
    method: PaymentMethodEnum;
    receivedUsd: number;
    receivedKhr: number;
    changeUsd: number;
    changeKhr: number;
}

export interface OrderProps extends MongoObject {
    orderNo?: string;
    type: OrderTypeEnum;
    table?: DiningTableProps | string | null;
    session?: SessionEnum;
    items: OrderItemProps[];
    subtotal?: number;
    discount: number;
    total?: number;
    note: string;
    status?: OrderStatusEnum;
    payment?: PaymentProps | null;
    cashier?: string;
    paidAt?: string;
    // Items ordered by QR that staff have not looked at yet
    qrNew?: number;
    // Sent when saving a tab: the version staff started from (see posHook)
    baseUpdatedAt?: string;
}

// A customer order sent from a table QR code (staff alert)
export interface QrEventProps {
    _id: string;
    at: string;
    tableId: string;
    tableName: string;
    orderId: string;
    orderNo: string;
    itemCount: number;
    total: number;
    items: string[];
}

export const InitialOrder: OrderProps = {
    type: OrderTypeEnum.TAKEAWAY,
    table: null,
    items: [],
    discount: 0,
    note: ""
}

export interface SalesSummaryProps {
    date: string;
    totalSales: number;
    orderCount: number;
    averageOrder: number;
    openTables: number;
    openTabsTotal: number;
    bySession: {session: SessionEnum; total: number; count: number}[];
    byPayment: {method: PaymentMethodEnum; total: number; count: number}[];
    bestSellers: {name: string; nameKh: string; emoji: string; qty: number; total: number}[];
    byHour: {hour: number; total: number}[];
}

export const InitialSalesSummary: SalesSummaryProps = {
    date: "",
    totalSales: 0,
    orderCount: 0,
    averageOrder: 0,
    openTables: 0,
    openTabsTotal: 0,
    bySession: [],
    byPayment: [],
    bestSellers: [],
    byHour: []
}
