import {FC} from "react";
import {Card} from "@ui/card";
import {Button} from "@ui/button";
import {Input} from "@ui/input";
import {Minus, Plus, ReceiptText, Send, ShoppingBag, Trash2, Utensils, Wallet} from "lucide-react";
import {usePos} from "@redux/hooks/posHook";
import {OrderTypeEnum} from "@/components/types/enums/pos.enum";
import {DiningTableProps} from "@/components/types/dining-table";
// Table select replaced by table buttons
// import SelectForm from "@/components/partials/forms/SelectForm";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";

interface Props {
    tables: DiningTableProps[];
    onCharge: () => void;
    onSaveTab: () => void;
    className?: string;
}

const CartPanel: FC<Props> = ({tables, onCharge, onSaveTab, className}) => {
    const {t} = useTranslate();
    const {cart, totals, onSetQty, onSetCartField, onResetCart} = usePos();
    const isDineIn = cart.type === OrderTypeEnum.DINE_IN;
    const isEditingTab = !!cart.orderId;
    const hasItems = cart.items.length > 0;

    // Free tables, plus the table of the tab being edited (used by the old select)
    // const tableOptions = tables
    //     .filter(table => table.status && (!table.currentOrder || table._id === cart.tableId))
    //     .map(table => ({label: `${table.name} · ${t(`pos.zone.${table.zone}`)} (${table.seats} ${t("pos.seats")})`, value: table._id!}));

    const onChangeType = (type: string) => {
        if (isEditingTab) return;
        onSetCartField({type, tableId: type === OrderTypeEnum.TAKEAWAY ? "" : cart.tableId});
    }

    // Old cart layout
    // return <Card className={cn("flex flex-col gap-0 py-0 overflow-hidden", className)}>
    //     {/* Header */}
    //     <div className="p-4 border-b space-y-3">
    //         <div className="flex items-center justify-between">
    //             <div>
    //                 <p className="font-semibold !text-lg leading-tight">{t(isEditingTab ? "pos.editingTab" : "pos.currentOrder")}</p>
    //                 {isEditingTab && <p className="text-stone-500 !text-xs">{cart.orderNo}</p>}
    //             </div>
    //             {(hasItems || isEditingTab) && <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => onResetCart()}>
    //                 <Trash2/> {t(isEditingTab ? "pos.leaveTab" : "pos.clear")}
    //             </Button>}
    //         </div>
    //         <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
    //             {[
    //                 {key: OrderTypeEnum.TAKEAWAY, label: "pos.takeaway", icon: <ShoppingBag/>},
    //                 {key: OrderTypeEnum.DINE_IN, label: "pos.dineIn", icon: <Utensils/>}
    //             ].map(item => (
    //                 <Button key={item.key} type="button" variant={cart.type === item.key ? "default" : "ghost"} className="h-10" disabled={isEditingTab && cart.type !== item.key} onClick={() => onChangeType(item.key)}>
    //                     {item.icon} {t(item.label)}
    //                 </Button>
    //             ))}
    //         </div>
    //         {isDineIn && <SelectForm
    //             id="tableId"
    //             name="tableId"
    //             options={tableOptions}
    //             value={cart.tableId || undefined}
    //             placeholder="pos.selectTable"
    //             disabled={isEditingTab}
    //             onSelectChange={value => onSetCartField({tableId: value})}
    //         />}
    //     </div>
    // 
    //     {/* Items */}
    //     <div className="grow overflow-y-auto p-2">
    //         {!hasItems ? <div className="h-full min-h-40 flex flex-col items-center justify-center text-stone-400 gap-2 text-center p-6">
    //             <span className="!text-5xl">🧾</span>
    //             <p>{t("pos.emptyCart")}</p>
    //         </div> : <ul className="divide-y">
    //             {cart.items.map(item => {
    //                 const options = [item.size, item.sugar && `${t("pos.sugar")} ${item.sugar}`, item.ice && t(`pos.iceLevel.${item.ice}`), item.note].filter(Boolean).join(" · ");
    //                 return <li key={item.key} className="flex items-center gap-2 px-2 py-2.5">
    //                     <span className="!text-2xl w-8 text-center">{item.emoji}</span>
    //                     <div className="grow min-w-0">
    //                         <p className="font-medium leading-tight truncate">{item.name}</p>
    //                         {options && <p className="text-stone-500 !text-xs leading-tight truncate">{options}</p>}
    //                         <p className="text-stone-500 !text-xs">{formatUsd(item.unitPrice)}</p>
    //                     </div>
    //                     <div className="flex items-center gap-1">
    //                         <Button type="button" size="icon-sm" variant="outline" onClick={() => onSetQty(item.key, item.qty - 1)}><Minus/></Button>
    //                         <span className="w-6 text-center font-semibold">{item.qty}</span>
    //                         <Button type="button" size="icon-sm" variant="outline" onClick={() => onSetQty(item.key, item.qty + 1)}><Plus/></Button>
    //                     </div>
    //                     <span className="w-16 text-right font-semibold">{formatUsd(item.unitPrice * item.qty)}</span>
    //                 </li>
    //             })}
    //         </ul>}
    //     </div>
    // 
    //     {/* Totals + actions */}
    //     <div className="border-t p-4 space-y-3 bg-stone-50/60">
    //         <div className="grid grid-cols-2 gap-2">
    //             <Input type="number" min={0} inputMode="decimal" placeholder={t("pos.discountPlaceholder")} value={cart.discount || ""} onChange={e => onSetCartField({discount: Number(e.target.value)})} className="h-9 bg-white"/>
    //             <Input placeholder={t("pos.orderNote")} value={cart.note} onChange={e => onSetCartField({note: e.target.value})} className="h-9 bg-white"/>
    //         </div>
    //         <div className="space-y-1">
    //             <div className="flex justify-between text-stone-600"><span>{t("pos.subtotal")} ({totals.itemCount})</span><span>{formatUsd(totals.subtotal)}</span></div>
    //             {!!cart.discount && <div className="flex justify-between text-stone-600"><span>{t("pos.discount")}</span><span>-{formatUsd(cart.discount)}</span></div>}
    //             <div className="flex justify-between items-end">
    //                 <span className="font-semibold">{t("pos.total")}</span>
    //                 <span className="text-right">
    //                     <span className="block font-bold !text-2xl leading-tight">{formatUsd(totals.total)}</span>
    //                     <span className="text-stone-500">{formatKhr(usdToKhr(totals.total))}</span>
    //                 </span>
    //             </div>
    //         </div>
    //         {isDineIn ? <div className="grid grid-cols-2 gap-2">
    //             <Button type="button" variant="outline" className="h-12" disabled={!hasItems || !cart.tableId} onClick={onSaveTab}>
    //                 {t(isEditingTab ? "pos.updateTab" : "pos.sendToTable")}
    //             </Button>
    //             <Button type="button" className="h-12" disabled={!hasItems || !cart.tableId} onClick={onCharge}>
    //                 {t("pos.pay")} {formatUsd(totals.total)}
    //             </Button>
    //         </div> : <Button type="button" className="w-full h-12 !text-base" disabled={!hasItems} onClick={onCharge}>
    //             {t("pos.charge")} {formatUsd(totals.total)}
    //         </Button>}
    //     </div>
    // </Card>

    const typeOptions = [
        {key: OrderTypeEnum.TAKEAWAY, label: "pos.takeaway", icon: <ShoppingBag/>},
        {key: OrderTypeEnum.DINE_IN, label: "pos.dineIn", icon: <Utensils/>}
    ];
    // All open tables; busy ones are shown but cannot be picked
    const pickTables = tables.filter(table => table.status);

    return <Card className={cn("flex flex-col gap-0 py-0 overflow-hidden", className)}>
        {/* Header */}
        <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className="size-10 rounded-xl bg-primary/8 text-primary flex items-center justify-center shrink-0"><ReceiptText className="size-5"/></span>
                    <div className="min-w-0">
                        <p className="font-semibold !text-base leading-tight">{t(isEditingTab ? "pos.editingTab" : "pos.currentOrder")}</p>
                        <p className="text-muted-foreground !text-xs truncate">{isEditingTab ? cart.orderNo : `${totals.itemCount} ${t("pos.items")}`}</p>
                    </div>
                </div>
                {(hasItems || isEditingTab) && <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive rounded-full" onClick={() => onResetCart()}>
                    <Trash2/> {t(isEditingTab ? "pos.leaveTab" : "pos.clear")}
                </Button>}
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {typeOptions.map(item => (
                    <button key={item.key} type="button" disabled={isEditingTab && cart.type !== item.key} onClick={() => onChangeType(item.key)}
                            className={cn("h-10 rounded-lg flex items-center justify-center gap-2 font-medium transition-all [&>svg]:size-4 disabled:opacity-40",
                                cart.type === item.key ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                        {item.icon} {t(item.label)}
                    </button>
                ))}
            </div>
            {isDineIn && <div>
                <p className="text-muted-foreground !text-xs mb-1.5">{t("pos.selectTable")}</p>
                {pickTables.length ? <div className="grid grid-cols-5 gap-1.5">
                    {pickTables.map(table => {
                        const isSelected = cart.tableId === table._id;
                        const isBusy = !!table.currentOrder && !isSelected;
                        return <button key={table._id} type="button" disabled={isBusy || isEditingTab}
                                       title={`${table.name} · ${t(`pos.zone.${table.zone}`)} · ${table.seats} ${t("pos.seats")}`}
                                       onClick={() => onSetCartField({tableId: table._id})}
                                       className={cn("relative h-12 rounded-xl border flex flex-col items-center justify-center leading-none transition-all",
                                           isSelected ? "bg-primary border-primary text-white shadow-md shadow-primary/25" :
                                               isBusy ? "bg-amber-50 border-amber-200 text-amber-700/70 cursor-not-allowed" :
                                                   "bg-white hover:border-primary/50 hover:bg-primary/5",
                                           isEditingTab && !isSelected && "opacity-40")}>
                            <span className="font-bold">{table.name}</span>
                            <span className={cn("!text-[10px] mt-1", isSelected ? "text-white/70" : "text-muted-foreground")}>{isBusy ? t("pos.tableStatus.busy") : `${table.seats} ${t("pos.seats")}`}</span>
                        </button>
                    })}
                </div> : <p className="text-muted-foreground !text-sm">{t("pos.noFreeTable")}</p>}
            </div>}
        </div>

        {/* Items */}
        <div className="grow overflow-y-auto px-3 pb-2 thin-scroll border-t border-dashed">
            {!hasItems ? <div className="h-full min-h-40 flex flex-col items-center justify-center text-muted-foreground gap-3 text-center p-6">
                <span className="!text-4xl size-18 rounded-full bg-muted flex items-center justify-center">🧾</span>
                <p className="max-w-56">{t("pos.emptyCart")}</p>
            </div> : <ul className="space-y-1.5 pt-3">
                {cart.items.map(item => {
                    const options = [item.size, item.sugar && `${t("pos.sugar")} ${item.sugar}`, item.ice && t(`pos.iceLevel.${item.ice}`), item.note].filter(Boolean).join(" · ");
                    return <li key={item.key} className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-muted/60 transition-colors">
                        <span className="!text-2xl size-11 shrink-0 rounded-xl bg-muted flex items-center justify-center">{item.emoji}</span>
                        <div className="grow min-w-0">
                            <p className="font-medium leading-tight truncate">
                                {item.source === "qr" && <span className="mr-1 rounded bg-rose-100 text-rose-700 px-1 !text-[10px] font-semibold align-middle" title={t("qr.staff.fromQr")}>📱 QR</span>}
                                {item.name}
                            </p>
                            {options && <p className="text-muted-foreground !text-xs leading-tight truncate mt-0.5">{options}</p>}
                            <p className="font-semibold !text-sm mt-0.5">{formatUsd(item.unitPrice * item.qty)}
                                {item.qty > 1 && <span className="text-muted-foreground font-normal !text-xs"> · {formatUsd(item.unitPrice)} {t("pos.each")}</span>}
                            </p>
                        </div>
                        <div className="flex items-center rounded-full bg-white ring-1 ring-black/[0.08] p-0.5">
                            <button type="button" className="size-7 rounded-full flex items-center justify-center hover:bg-muted" onClick={() => onSetQty(item.key, item.qty - 1)}>
                                {item.qty === 1 ? <Trash2 className="size-3.5 text-destructive"/> : <Minus className="size-3.5"/>}
                            </button>
                            <span className="w-7 text-center font-semibold tabular-nums">{item.qty}</span>
                            <button type="button" className="size-7 rounded-full flex items-center justify-center bg-primary text-white hover:bg-primary/90" onClick={() => onSetQty(item.key, item.qty + 1)}>
                                <Plus className="size-3.5"/>
                            </button>
                        </div>
                    </li>
                })}
            </ul>}
        </div>

        {/* Totals + actions */}
        <div className="p-4 space-y-3 bg-muted/50 border-t">
            <div className="grid grid-cols-2 gap-2">
                <Input type="number" min={0} inputMode="decimal" placeholder={t("pos.discountPlaceholder")} value={cart.discount || ""} onChange={e => onSetCartField({discount: Number(e.target.value)})} className="h-9 bg-white rounded-lg"/>
                <Input placeholder={t("pos.orderNote")} value={cart.note} onChange={e => onSetCartField({note: e.target.value})} className="h-9 bg-white rounded-lg"/>
            </div>
            <div className="space-y-1 !text-sm">
                <div className="flex justify-between text-muted-foreground"><span>{t("pos.subtotal")} ({totals.itemCount})</span><span>{formatUsd(totals.subtotal)}</span></div>
                {!!cart.discount && <div className="flex justify-between text-emerald-700"><span>{t("pos.discount")}</span><span>-{formatUsd(cart.discount)}</span></div>}
            </div>
            <div className="flex justify-between items-end border-t border-dashed pt-3">
                <span className="font-semibold">{t("pos.total")}</span>
                <span className="text-right">
                    <span className="block font-bold !text-3xl leading-none tabular-nums">{formatUsd(totals.total)}</span>
                    <span className="text-muted-foreground !text-sm">{formatKhr(usdToKhr(totals.total))}</span>
                </span>
            </div>
            {isDineIn ? <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" className="h-12 rounded-xl bg-white" disabled={!hasItems || !cart.tableId} onClick={onSaveTab}>
                    <Send/> {t(isEditingTab ? "pos.updateTab" : "pos.sendToTable")}
                </Button>
                <Button type="button" className="h-12 rounded-xl shadow-lg shadow-primary/25" disabled={!hasItems || !cart.tableId} onClick={onCharge}>
                    <Wallet/> {t("pos.pay")}
                </Button>
            </div> : <Button type="button" className="w-full h-13 rounded-xl !text-base shadow-lg shadow-primary/25 justify-between px-5" disabled={!hasItems} onClick={onCharge}>
                <span className="flex items-center gap-2"><Wallet/> {t("pos.charge")}</span>
                <span className="font-bold tabular-nums">{formatUsd(totals.total)}</span>
            </Button>}
        </div>
    </Card>
}

export default CartPanel
