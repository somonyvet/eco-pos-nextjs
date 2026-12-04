import {FC} from "react";
import {format} from "date-fns";
import {OrderProps} from "@/components/types/order";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import {StoreInfo} from "@constants/site-configs";
import {OrderStatusEnum, OrderTypeEnum, PaymentMethodEnum} from "@/components/types/enums/pos.enum";
import {cn} from "@/lib/utils";
import {useTranslate} from "@redux/hooks/langHook";

interface Props {
    order: OrderProps;
    className?: string;
}

const Row: FC<{label: string; value: string; bold?: boolean}> = ({label, value, bold}) => (
    <div className={cn("flex justify-between gap-2", bold && "font-semibold")}>
        <span>{label}</span>
        <span>{value}</span>
    </div>
)

// 80mm thermal-receipt style. The ".print-area" class is what gets printed.
const ReceiptView: FC<Props> = ({order, className}) => {
    const {t} = useTranslate();
    const table = typeof order.table === "object" ? order.table : null;
    const payment = order.payment;
    const isPaid = order.status === OrderStatusEnum.PAID;

    return <div className={cn("print-area mx-auto w-full max-w-[320px] bg-white font-mono [&_*]:!text-[13px] text-stone-800 space-y-2", className)}>
        <div className="text-center">
            <p className="font-bold !text-base">{StoreInfo.name}</p>
            <p>{StoreInfo.address}</p>
            <p>Tel: {StoreInfo.phone}</p>
        </div>
        <div className="border-t border-dashed border-stone-400 pt-2">
            <Row label={t("pos.receipt.orderNo")} value={order.orderNo ?? "-"}/>
            <Row label={t("pos.receipt.date")} value={format(new Date(order.paidAt ?? order.createdAt ?? Date.now()), "dd/MM/yyyy HH:mm")}/>
            <Row label={t("pos.receipt.type")} value={order.type === OrderTypeEnum.DINE_IN ? `${t("pos.table")} ${table?.name ?? ""}` : t("pos.takeaway")}/>
            {order.cashier && <Row label={t("pos.receipt.cashier")} value={order.cashier}/>}
        </div>
        <div className="border-t border-dashed border-stone-400 pt-2 space-y-1.5">
            {order.items.map(item => {
                const options = [item.size, item.sugar && `${t("pos.sugar")} ${item.sugar}`, item.ice, item.note].filter(Boolean).join(", ");
                return <div key={item.key}>
                    <Row label={`${item.qty} x ${item.name}`} value={formatUsd(item.unitPrice * item.qty)}/>
                    {options && <p className="pl-4 text-stone-500">{options}</p>}
                </div>
            })}
        </div>
        <div className="border-t border-dashed border-stone-400 pt-2 space-y-0.5">
            <Row label={t("pos.subtotal")} value={formatUsd(order.subtotal)}/>
            {!!order.discount && <Row label={t("pos.discount")} value={`-${formatUsd(order.discount)}`}/>}
            <Row label={t("pos.total")} value={formatUsd(order.total)} bold/>
            <Row label={t("pos.totalRiel")} value={formatKhr(usdToKhr(order.total ?? 0))} bold/>
        </div>
        {isPaid && payment && <div className="border-t border-dashed border-stone-400 pt-2 space-y-0.5">
            <Row label={t("pos.receipt.paidBy")} value={t(payment.method === PaymentMethodEnum.KHQR ? "pos.payment.khqr" : "pos.payment.cash")}/>
            {payment.method === PaymentMethodEnum.CASH && <>
                {!!payment.receivedUsd && <Row label={t("pos.payment.receivedUsd")} value={formatUsd(payment.receivedUsd)}/>}
                {!!payment.receivedKhr && <Row label={t("pos.payment.receivedKhr")} value={formatKhr(payment.receivedKhr)}/>}
                <Row label={t("pos.payment.change")} value={formatKhr(payment.changeKhr)} bold/>
            </>}
        </div>}
        <div className="border-t border-dashed border-stone-400 pt-2 text-center">
            {!isPaid && <p className="font-bold">*** {t(order.status === OrderStatusEnum.CANCELLED ? "pos.status.cancelled" : "pos.receipt.unpaidBill")} ***</p>}
            <p>{StoreInfo.thanks}</p>
            <p className="text-stone-500">Wi-Fi: {StoreInfo.wifi}</p>
        </div>
    </div>
}

export default ReceiptView
