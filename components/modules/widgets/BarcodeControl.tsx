import InputForm from "@/components/partials/forms/InputForm";
import React, {FC, Ref} from "react";

interface Props {
    title?: string;
    placeholder?: string;
    value: string;
    onChange?: (value: string) => void;
    onScan: (barcode: string) => void;
    ref?: Ref<HTMLInputElement>;
}

const BarcodeControl: FC<Props> = ({title, placeholder, value, onChange, onScan, ref}) => {
    const onKeyDown = (e: any) => {
        if (e.key === "Enter")
            onScan(value);
    }

    return <InputForm id="barcode" name="barcode" title={title} className="grow mb-0" inputProps={{
        value,
        autoComplete: "off",
        placeholder: placeholder || title,
        onChange: e => onChange && onChange(e.target.value),
        onKeyDown
    }} ref={ref} required/>
}

export default BarcodeControl