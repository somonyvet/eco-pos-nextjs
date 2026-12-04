import {FC} from "react";
import {differenceInMinutes} from "date-fns";
import {Clock, Pencil, Plus, Users} from "lucide-react";
import {DiningTableProps} from "@/components/types/dining-table";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

interface Props {
    table: DiningTableProps;
    onOpen: (table: DiningTableProps) => void;
    onEdit: (table: DiningTableProps) => void;
}

const elapsed = (date: string) => {
    const minutes = Math.max(0, differenceInMinutes(new Date(), new Date(date)));
    return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
}

const TableCard: FC<Props> = ({table, onOpen, onEdit}) => {
    const {t} = useTranslate();
    const order = table.currentOrder;
    const isBusy = !!order;
    const qrNew = order?.qrNew ?? 0;

    // Old card
    // return <div className={cn(
    //     "relative rounded-2xl border-2 p-4 min-h-36 flex flex-col justify-between transition-all duration-200",
    //     !table.status ? "border-stone-200 bg-stone-100 opacity-60" :
    //         isBusy ? "border-amber-300 bg-amber-50 hover:shadow-[0px_8px_24px_rgba(245,158,11,0.25)] cursor-pointer" :
    //             "border-dashed border-emerald-300 bg-white hover:border-emerald-500 hover:shadow-[0px_8px_24px_rgba(16,185,129,0.18)] cursor-pointer"
    // )} onClick={() => table.status && onOpen(table)}>
    //     <div className="flex items-start justify-between gap-2">
    //         <div>
    //             <p className="font-bold !text-2xl leading-none">{table.name}</p>
    //             <p className="text-stone-500 !text-xs mt-1 flex items-center gap-1"><Users className="size-3.5"/> {table.seats} {t("pos.seats")}</p>
    //         </div>
    //         <div className="flex items-center gap-1">
    //             <span className={cn("rounded-full px-2 py-0.5 !text-xs font-medium",
    //                 !table.status ? "bg-stone-200 text-stone-600" : isBusy ? "bg-amber-200 text-amber-800" : "bg-emerald-100 text-emerald-700")}>
    //                 {t(!table.status ? "pos.tableStatus.closed" : isBusy ? "pos.tableStatus.busy" : "pos.tableStatus.free")}
    //             </span>
    //             <PermissionRenderer permission={PermissionEnum.TABLE.UPDATE}>
    //                 <button type="button" className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-white" onClick={e => {e.stopPropagation(); onEdit(table);}}>
    //                     <Pencil className="size-4"/>
    //                 </button>
    //             </PermissionRenderer>
    //         </div>
    //     </div>
    //     {isBusy ? <div className="mt-3">
    //         <div className="flex justify-between text-amber-800 !text-xs"><span>{order.orderNo}</span><span>⏱ {elapsed(order.createdAt)}</span></div>
    //         <div className="flex justify-between items-end mt-1">
    //             <span className="text-stone-600">{order.itemCount} {t("pos.items")}</span>
    //             <span className="text-right leading-tight">
    //                 <span className="block font-bold !text-lg">{formatUsd(order.total)}</span>
    //                 <span className="text-stone-500 !text-xs">{formatKhr(usdToKhr(order.total))}</span>
    //             </span>
    //         </div>
    //     </div> : table.status && <p className="mt-3 text-emerald-700 font-medium">+ {t("pos.newTab")}</p>}
    // </div>

    return <div className={cn(
        "group relative rounded-2xl p-4 min-h-40 flex flex-col justify-between transition-all duration-200 ring-1",
        !table.status ? "ring-black/[0.05] bg-muted opacity-60" :
            isBusy ? "ring-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 hover:shadow-[0_12px_28px_-10px_rgba(245,158,11,0.45)] hover:-translate-y-0.5 cursor-pointer" :
                "ring-black/[0.06] bg-white hover:ring-emerald-400 hover:shadow-[0_12px_28px_-10px_rgba(16,185,129,0.35)] hover:-translate-y-0.5 cursor-pointer"
    )} onClick={() => table.status && onOpen(table)}>
        {qrNew > 0 && <span className="absolute -top-2.5 right-3 z-10 flex items-center gap-1 rounded-full bg-rose-500 text-white px-2.5 py-1 shadow-lg shadow-rose-500/40 animate-bounce">
            <span className="!text-xs">📱</span><span className="!text-xs font-bold whitespace-nowrap">{t("qr.staff.newItems", {count: qrNew})}</span>
        </span>}
        <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
                <span className={cn("size-12 rounded-xl flex items-center justify-center font-bold !text-lg",
                    !table.status ? "bg-white text-muted-foreground" : isBusy ? "bg-amber-400 text-white shadow-md shadow-amber-400/40" : "bg-emerald-50 text-emerald-700")}>
                    {table.name}
                </span>
                <div className="leading-tight">
                    <p className="flex items-center gap-1.5 !text-xs font-medium">
                        <span className={cn("size-2 rounded-full", !table.status ? "bg-stone-400" : isBusy ? "bg-amber-500 animate-pulse" : "bg-emerald-500")}/>
                        {t(!table.status ? "pos.tableStatus.closed" : isBusy ? "pos.tableStatus.busy" : "pos.tableStatus.free")}
                    </p>
                    <p className="text-muted-foreground mt-1 flex items-center gap-1"><Users className="size-3.5"/> <span className="!text-xs whitespace-nowrap">{`${table.seats} ${t("pos.seats")}`}</span></p>
                </div>
            </div>
            <PermissionRenderer permission={PermissionEnum.TABLE.UPDATE}>
                <button type="button" className="p-1.5 rounded-lg text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground hover:bg-white transition-opacity" onClick={e => {e.stopPropagation(); onEdit(table);}}>
                    <Pencil className="size-4"/>
                </button>
            </PermissionRenderer>
        </div>
        {isBusy ? <div className="mt-4 rounded-xl bg-white/70 p-2.5">
            <div className="flex justify-between items-center gap-2 text-muted-foreground">
                <span className="!text-xs whitespace-nowrap">#{order.orderNo}</span>
                <span className="flex items-center gap-1 font-medium text-amber-700 whitespace-nowrap"><Clock className="size-3"/> <span className="!text-xs">{elapsed(order.createdAt)}</span></span>
            </div>
            <div className="flex justify-between items-end mt-1">
                <span className="text-muted-foreground !text-sm">{order.itemCount} {t("pos.items")}</span>
                <span className="text-right leading-tight">
                    <span className="block font-bold !text-lg tabular-nums">{formatUsd(order.total)}</span>
                    <span className="text-muted-foreground !text-[11px]">{formatKhr(usdToKhr(order.total))}</span>
                </span>
            </div>
        </div> : table.status && <p className="mt-4 h-10 rounded-xl border border-dashed border-emerald-300 text-emerald-700 font-medium flex items-center justify-center gap-1 transition-colors group-hover:bg-emerald-50">
            <Plus className="size-4"/> {t("pos.newTab")}
        </p>}
    </div>
}

export default TableCard
