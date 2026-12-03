import {Label} from "@ui/label";
import {Input} from "@ui/input";
import React, {ChangeEvent, FC, InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes} from "react";
import {FormikProps} from "formik";
import {Textarea} from "@ui/textarea";
import {cn} from "@/lib/utils";
import {useTranslate} from "@redux/hooks/langHook";

interface Props {
    id: string;
    name: string;
    title?: string;
    required?: boolean;
    inputProps?: InputHTMLAttributes<HTMLInputElement>;
    textareaProps?: TextareaHTMLAttributes<HTMLTextAreaElement>;
    className?: string;
    controlClassName?: string;
    as?: "input" | "textarea" | "telText";
    form?: FormikProps<any>;
    suffixIcon?: ReactNode;
    suffixLabel?: ReactNode;
    isInteger?: boolean;
    onSelectDate?: (date: string | undefined) => void;
    ref?: Ref<HTMLInputElement>;
}

const InputForm: FC<Props> = ({id, name, title, required, inputProps, textareaProps, className, controlClassName, as = "input", form, suffixIcon, suffixLabel, isInteger = false, onSelectDate, ref}) => {
    const {t} = useTranslate();
    const inputValue = inputProps?.value ?? (form ? form?.values[name] : "");

    const preventInvalidPhoneKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const validKeys = ["+", " ", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "Backspace"];

        if (!validKeys.includes(e.key))
            e.preventDefault();
    }

    const preventInvalidKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const invalidKeys = ["+", "-", "e"];

        if (isInteger)
            invalidKeys.push(".");

        if (invalidKeys.includes(e.key))
            e.preventDefault();
    }

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
       const {name, value} = e.target;
        if (e.target instanceof HTMLInputElement && e.target.type === "date" && onSelectDate)
            onSelectDate(value || undefined);
        form?.setFieldValue(name, value);
    }

    return <div className={cn("space-y-2 mb-3.5", className)}>
        <div className="flex gap-2 justify-between items-end">
            {title && <Label htmlFor={id}>{t(title)} {required && <span className="text-destructive">*</span>}</Label>}
            {suffixLabel}
        </div>
        {as === "textarea" ? (
            <Textarea id={id} name={name} className={cn("min-h-30", controlClassName)} {...textareaProps} onChange={textareaProps?.onChange ?? handleChange} placeholder={t(String(textareaProps?.placeholder ?? title))} value={textareaProps?.value ?? (form ? form?.values[name] : "")}/>
        ) : (
            <div className="relative">
                <Input ref={ref} id={id} className={cn(controlClassName)} {...inputProps} name={name} onChange={inputProps?.onChange ?? handleChange} placeholder={t(String(inputProps?.placeholder ?? title ?? ""))} value={inputValue} onKeyDown={inputProps?.type === "number" ? preventInvalidKeys : as === "telText" ? preventInvalidPhoneKeys : inputProps?.onKeyDown}/>
                {suffixIcon && <div className="absolute top-1/2 -translate-y-1/2 right-0">{suffixIcon}</div>}
            </div>
        )}
    </div>
}

export default InputForm
