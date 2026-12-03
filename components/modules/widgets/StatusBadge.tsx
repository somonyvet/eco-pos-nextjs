import {Badge} from "@ui/badge";
import {FC} from "react";
import {StatusEnum} from "@/components/types/enums/status.enum";

interface Props {
    status: boolean | StatusEnum;
}

const StatusBadge: FC<Props> = ({status}) => {
    const statusLabel = typeof status === "boolean" ? (status ? "Active" : "Inactive") : status.toString().toUpperCase();
    const statusVariant = status === StatusEnum.CONFIRMED || status === StatusEnum.AVAILABLE || status === true ? "default" : status === StatusEnum.CANCELLED || status === StatusEnum.OUT_OF_STOCK || !status ? "destructive" : "secondary";

    return <Badge variant={statusVariant}>{statusLabel.replaceAll("_", " " )}</Badge>
}

export default StatusBadge