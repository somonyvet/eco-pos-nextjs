import {SelectProps} from "@/components/types/select";
import {StatusEnum} from "@/components/types/enums/status.enum";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {OrderStatusEnum, OrderTypeEnum, PaymentMethodEnum} from "@/components/types/enums/pos.enum";
import {Sessions} from "@constants/sessions";

export const Status: SelectProps[] = [
    {
        label: "Active",
        value: "1"
    },
    {
        label: "Inactive",
        value: "0"
    }
]

export const ImportStatus: SelectProps[] = [
    {
        label: "Drafted",
        value: StatusEnum.DRAFT
    },
    {
        label: "Confirmed",
        value: StatusEnum.CONFIRMED
    },
    {
        label: "Cancelled",
        value: StatusEnum.CANCELLED
    }
]

export const CurrencyOptions: SelectProps[] = Object.entries(CurrencyEnum).map(item => ({label: item[0], value: item[1]}));

// ---------- POS ----------
export const SugarLevels = ["0%", "25%", "50%", "75%", "100%"];
export const IceLevels = ["No ice", "Less ice", "Normal ice", "Extra ice"];

export const TableZones: SelectProps[] = [
    {label: "Indoor", value: "Indoor"},
    {label: "Outdoor", value: "Outdoor"},
    {label: "Bar", value: "Bar"}
]

export const SessionOptions: SelectProps[] = Sessions.map(item => ({label: item.label, value: item.key}));

export const OrderStatusOptions: SelectProps[] = [
    {label: "pos.status.open", value: OrderStatusEnum.OPEN},
    {label: "pos.status.paid", value: OrderStatusEnum.PAID},
    {label: "pos.status.cancelled", value: OrderStatusEnum.CANCELLED}
]

export const OrderTypeOptions: SelectProps[] = [
    {label: "pos.takeaway", value: OrderTypeEnum.TAKEAWAY},
    {label: "pos.dineIn", value: OrderTypeEnum.DINE_IN}
]

export const PaymentMethodOptions: SelectProps[] = [
    {label: "pos.payment.cash", value: PaymentMethodEnum.CASH},
    {label: "pos.payment.khqr", value: PaymentMethodEnum.KHQR}
]
