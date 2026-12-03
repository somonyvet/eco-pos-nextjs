import React, {FC} from "react";
import {ScanText} from "lucide-react";
import {Button} from "@ui/button";

interface Props {
    onClick?: () => void;
    label: string;
    size?: "default" | "sm";
}

const ScanBtn: FC<Props> = ({onClick, label, size = "default"}) => {
    return <Button type="button" size={size} variant="ghost" className="rounded-[99rem]" onClick={onClick}><ScanText/> {label}</Button>
}

export default ScanBtn