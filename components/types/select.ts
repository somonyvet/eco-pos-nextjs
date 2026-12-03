import {ReactNode} from "react";

export interface SelectProps {
    icon?: ReactNode;
    label: string;
    value: any;
    onAction?: () => void;
}