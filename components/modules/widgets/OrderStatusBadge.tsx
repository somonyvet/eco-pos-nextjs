import {FC} from "react";
import {cn} from "@/lib/utils";
import {OrderStatusEnum} from "@/components/types/enums/pos.enum";
import {useTranslate} from "@redux/hooks/langHook";

interface Props {
    status?: string;
    className?: string;
}

const StatusClassName: Record<string, string> = {
    [OrderStatusEnum.OPEN]: "bg-amber-50 text-amber-700 border-amber-200",
    [OrderStatusEnum.PAID]: "bg-emerald-50 text-emerald-700 border-emerald-200",
    [OrderStatusEnum.CANCELLED]: "bg-red-50 text-red-600 border-red-200"
}

const OrderStatusBadge: FC<Props> = ({status = OrderStatusEnum.OPEN, className}) => {
    const {t} = useTranslate();

    return <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-medium", StatusClassName[status], className)}>
        {t(`pos.status.${status}`)}
    </span>
}

export default OrderStatusBadge
