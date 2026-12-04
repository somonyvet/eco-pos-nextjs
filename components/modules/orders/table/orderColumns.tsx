import {Row} from "@tanstack/table-core";
import {format} from "date-fns";
import {OrderProps} from "@/components/types/order";
import {OrderTypeEnum, PaymentMethodEnum} from "@/components/types/enums/pos.enum";
import SessionBadge from "@/components/modules/widgets/SessionBadge";
import OrderStatusBadge from "@/components/modules/widgets/OrderStatusBadge";
import ViewBtn from "@/components/modules/widgets/ViewBtn";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";

export const orderColumns = (t: (key: string) => string, viewMethod?: (_id: string) => void) => [
    {
        accessorKey: "no",
        header: t("table.columns.no"),
        type: "no"
    },
    {
        accessorKey: "orderNo",
        header: t("pos.receipt.orderNo"),
        cell: ({row}: {row: Row<OrderProps>}) => <div>
            <p className="font-medium">{row.original.orderNo}</p>
            <p className="text-stone-500 !text-xs">{format(new Date(row.original.createdAt!), "dd/MM HH:mm")}</p>
        </div>
    },
    {
        accessorKey: "type",
        header: t("pos.receipt.type"),
        cell: ({row}: {row: Row<OrderProps>}) => {
            const table = row.original.table;
            return <span>{row.original.type === OrderTypeEnum.DINE_IN ? `🍽️ ${t("pos.table")} ${typeof table === "object" ? table?.name ?? "" : ""}` : `🛍️ ${t("pos.takeaway")}`}</span>
        }
    },
    {
        accessorKey: "session",
        header: t("pos.sellTime"),
        cell: ({row}: {row: Row<OrderProps>}) => <SessionBadge session={row.original.session}/>
    },
    {
        accessorKey: "items",
        header: t("pos.items"),
        cell: ({row}: {row: Row<OrderProps>}) => <span>{row.original.items.reduce((sum, item) => sum + item.qty, 0)}</span>
    },
    {
        accessorKey: "total",
        header: t("pos.total"),
        cell: ({row}: {row: Row<OrderProps>}) => <div>
            <p className="font-semibold">{formatUsd(row.original.total)}</p>
            <p className="text-stone-500 !text-xs">{formatKhr(usdToKhr(row.original.total ?? 0))}</p>
        </div>
    },
    {
        accessorKey: "payment",
        header: t("pos.payment.method"),
        cell: ({row}: {row: Row<OrderProps>}) => {
            const method = row.original.payment?.method;
            return <span>{!method ? "-" : method === PaymentMethodEnum.KHQR ? `📱 ${t("pos.payment.khqr")}` : `💵 ${t("pos.payment.cash")}`}</span>
        }
    },
    {
        accessorKey: "status",
        header: t("table.columns.status"),
        cell: ({row}: {row: Row<OrderProps>}) => <OrderStatusBadge status={row.original.status}/>
    },
    {
        accessorKey: "actions",
        header: t("table.columns.actions"),
        cell: ({row}: {row: Row<OrderProps>}) => <ViewBtn onClick={() => viewMethod && viewMethod(row.original._id!)}/>
    }
]
