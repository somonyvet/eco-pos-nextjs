import {FC, useEffect, useState} from "react";
import {useRouter} from "next/router";
import {Ban, Plus, Printer, Wallet} from "lucide-react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {useTranslate} from "@redux/hooks/langHook";
import {useOrder} from "@redux/hooks/orderHook";
import {OrderProps, PaymentProps} from "@/components/types/order";
import ReceiptView from "@/components/modules/orders/components/ReceiptView";
import PaymentDialog from "@/components/modules/pos/components/PaymentDialog";
import ReceiptDialog from "@/components/modules/pos/components/ReceiptDialog";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@ui/alert-dialog";

interface Props {
    orderId: string | null;
    onClose: () => void;
    onChanged: () => void;
}

// An open pub tab on a table: add more items, print the bill, pay or cancel
const TabDialog: FC<Props> = ({orderId, onClose, onChanged}) => {
    const {t} = useTranslate();
    const router = useRouter();
    const {getOrderById, payOrder, cancelOrder, markOrderSeen} = useOrder();
    const [qrNew, setQrNew] = useState<number>(0);
    const [order, setOrder] = useState<OrderProps | null>(null);
    const [payOpen, setPayOpen] = useState<boolean>(false);
    const [receipt, setReceipt] = useState<OrderProps | null>(null);

    useEffect(() => {
        setOrder(null);
        if (orderId)
            getOrderById(orderId).then(res => {
                setOrder(res);
                // Staff has now seen the items customers ordered by QR
                setQrNew(res.qrNew ?? 0);
                if (res.qrNew) markOrderSeen(orderId).then(() => onChanged());
            }).catch(onClose);
        // eslint-disable-next-line
    }, [orderId]);

    // expectedTotal: refused if a customer ordered more by QR meanwhile, then we reload the bill
    const onPay = (payment: PaymentProps) => payOrder(order!._id!, payment, order!.total).then(paid => {
        onClose();
        onChanged();
        setReceipt(paid);
    }).catch(err => {
        setPayOpen(false);
        getOrderById(order!._id!).then(setOrder).catch(() => null);
        onChanged();
        return Promise.reject(err);
    });

    const onCancel = () => cancelOrder(order!._id!).then(() => {
        onClose();
        onChanged();
    }).catch(() => null);

    return <>
        <Dialog open={!!orderId && !!order} onOpenChange={value => !value && onClose()}>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t("pos.table")} {typeof order?.table === "object" ? order?.table?.name : ""} · {t("pos.openTab")}</DialogTitle>
                    <DialogDescription>{order?.orderNo}</DialogDescription>
                </DialogHeader>
                {qrNew > 0 && <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 flex items-center gap-2">
                    <span>📱</span><span className="!text-sm font-medium">{t("qr.staff.newItemsLong", {count: qrNew})}</span>
                </div>}
                {order && <div className="rounded-lg border bg-stone-50 p-4">
                    <ReceiptView order={order}/>
                </div>}
                <DialogFooter className="flex-col sm:flex-col gap-2">
                    <div className="grid grid-cols-2 gap-2">
                        <Button type="button" variant="outline" className="h-11" onClick={() => router.push(`/pos?order=${order?._id}`)}><Plus/> {t("pos.addItems")}</Button>
                        <Button type="button" variant="outline" className="h-11" onClick={() => window.print()}><Printer/> {t("pos.printBill")}</Button>
                    </div>
                    <Button type="button" className="h-12 w-full" onClick={() => setPayOpen(true)}><Wallet/> {t("pos.closeAndPay")}</Button>
                    <PermissionRenderer permission={PermissionEnum.ORDER.CANCEL}>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button type="button" variant="ghost" className="text-destructive hover:text-destructive"><Ban/> {t("pos.cancelTab")}</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>{t("pos.cancelTabTitle")}</AlertDialogTitle>
                                    <AlertDialogDescription>{t("pos.cancelTabText")}</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>{t("crud.close")}</AlertDialogCancel>
                                    <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={onCancel}>{t("pos.cancelTab")}</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </PermissionRenderer>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        <PaymentDialog open={payOpen} setOpen={setPayOpen} total={order?.total ?? 0} onConfirm={onPay}/>
        <ReceiptDialog order={receipt} onClose={() => setReceipt(null)}/>
    </>
}

export default TabDialog
