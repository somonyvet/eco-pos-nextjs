import {FC} from "react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {CheckCircle2, Printer} from "lucide-react";
import {OrderProps} from "@/components/types/order";
import ReceiptView from "@/components/modules/orders/components/ReceiptView";
import {useTranslate} from "@redux/hooks/langHook";
import {OrderStatusEnum} from "@/components/types/enums/pos.enum";

interface Props {
    order: OrderProps | null;
    onClose: () => void;
}

const ReceiptDialog: FC<Props> = ({order, onClose}) => {
    const {t} = useTranslate();
    const isPaid = order?.status === OrderStatusEnum.PAID;

    return <Dialog open={!!order} onOpenChange={value => !value && onClose()}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    {isPaid && <CheckCircle2 className="text-emerald-600"/>}
                    {t(isPaid ? "pos.receipt.paidTitle" : "pos.receipt.billTitle")}
                </DialogTitle>
                <DialogDescription></DialogDescription>
            </DialogHeader>
            {order && <div className="rounded-lg border bg-stone-50 p-4">
                <ReceiptView order={order}/>
            </div>}
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => window.print()}><Printer/> {t("pos.receipt.print")}</Button>
                <Button type="button" onClick={onClose}>{t(isPaid ? "pos.newOrder" : "crud.close")}</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
}

export default ReceiptDialog
