import {FC, useEffect, useState} from "react";
import {useRouter} from "next/router";
import {Printer, ShoppingCart} from "lucide-react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {useTranslate} from "@redux/hooks/langHook";
import {useOrder} from "@redux/hooks/orderHook";
import {OrderProps} from "@/components/types/order";
import {OrderStatusEnum} from "@/components/types/enums/pos.enum";
import ReceiptView from "@/components/modules/orders/components/ReceiptView";
import OrderStatusBadge from "@/components/modules/widgets/OrderStatusBadge";

interface Props {
    orderId: string | null;
    onClose: () => void;
}

const OrderDetailDialog: FC<Props> = ({orderId, onClose}) => {
    const {t} = useTranslate();
    const router = useRouter();
    const {getOrderById} = useOrder();
    const [order, setOrder] = useState<OrderProps | null>(null);

    useEffect(() => {
        setOrder(null);
        if (orderId)
            getOrderById(orderId).then(setOrder).catch(onClose);
        // eslint-disable-next-line
    }, [orderId]);

    return <Dialog open={!!orderId && !!order} onOpenChange={value => !value && onClose()}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">{order?.orderNo} <OrderStatusBadge status={order?.status}/></DialogTitle>
                <DialogDescription></DialogDescription>
            </DialogHeader>
            {order && <div className="rounded-lg border bg-stone-50 p-4">
                <ReceiptView order={order}/>
            </div>}
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => window.print()}><Printer/> {t("pos.receipt.print")}</Button>
                {order?.status === OrderStatusEnum.OPEN && <Button type="button" onClick={() => router.push(`/pos?order=${order._id}`)}><ShoppingCart/> {t("pos.openInPos")}</Button>}
            </DialogFooter>
        </DialogContent>
    </Dialog>
}

export default OrderDetailDialog
