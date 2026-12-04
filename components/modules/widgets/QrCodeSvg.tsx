import {FC, useMemo} from "react";
import {getQrMatrix, getQrPath} from "@utils/qrCodeHelper";
import {cn} from "@/lib/utils";

interface Props {
    value: string;
    color?: string;
    className?: string;
}

const QrCodeSvg: FC<Props> = ({value, color = "#0f2d40", className}) => {
    const {path, size} = useMemo(() => getQrPath(getQrMatrix(value)), [value]);

    if (!value) return null;

    return <svg viewBox={`0 0 ${size} ${size}`} className={cn("block", className)} shapeRendering="crispEdges" role="img" aria-label={value}>
        <rect width={size} height={size} fill="#fff"/>
        <path d={path} fill={color}/>
    </svg>
}

export default QrCodeSvg
