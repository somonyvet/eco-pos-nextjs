import {SelectProps} from "@/components/types/select";
import {StatusEnum} from "@/components/types/enums/status.enum";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";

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