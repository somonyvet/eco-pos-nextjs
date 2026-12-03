import {Checkbox} from "@ui/checkbox";
import {Label} from "@ui/label";
import {Field} from "@ui/field";
import {FC} from "react";

interface Props {
    id: string;
    label: string;
}

const CheckboxForm: FC<Props> = ({id, label}) => {
    return <Field orientation="horizontal">
        <Checkbox id={id}/>
        <Label htmlFor={id}>{label}</Label>
    </Field>
}

export default CheckboxForm