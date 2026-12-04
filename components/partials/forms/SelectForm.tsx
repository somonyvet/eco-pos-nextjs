import {Label} from "@ui/label";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@ui/select";
import {useTranslate} from "@redux/hooks/langHook";
import {FC} from "react";
import {FormikProps} from "formik";
import {cn} from "@/lib/utils";
import {SelectProps} from "@/components/types/select";

interface Props {
    id: string;
    name: string;
    title?: string;
    required?: boolean;
    className?: string;
    placeholder?: string;
    form?: FormikProps<any>;
    options: SelectProps[];
    value?: string;
    onSelectChange?: (value: string) => void;
    disabled?: boolean;
}

const SelectForm: FC<Props> = ({id, name, title, required = false, className, placeholder, form, options, value, onSelectChange, disabled = false}) => {
    const {t} = useTranslate();

    const handleValueChange = (value: string) => {
        const option = options.find(o => o.value === value);

        if (option?.onAction) {
            option.onAction();
            return;
        }

        if (onSelectChange)
            onSelectChange(value);
        else if (form)
            form.setFieldValue(name, value);
    }

    return <div className="space-y-2 mb-3.5">
        {title && <Label htmlFor={id}>{t(title)} {required && <span className="text-destructive">*</span>}</Label>}
        <Select value={value ?? form?.values[name]} name={name} onValueChange={handleValueChange} disabled={disabled}>
            <SelectTrigger className={cn("h-10 w-full", className)}>
                {/* {placeholder && <SelectValue placeholder={t(placeholder)}/>} */}
                {/* Always render the value, otherwise a select without placeholder shows blank */}
                <SelectValue placeholder={placeholder ? t(placeholder) : undefined}/>
            </SelectTrigger>
            <SelectContent className="z-999" position="popper">
                <SelectGroup>
                    {options.map((option, index) => {
                        return <SelectItem key={index} value={option.value} onClick={option?.onAction}>{option?.icon ?? null} {t(option.label)}</SelectItem>
                    })}
                </SelectGroup>
            </SelectContent>
        </Select>
    </div>
}

export default SelectForm