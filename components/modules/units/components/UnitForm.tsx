import {FC} from "react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {useTranslate} from "@redux/hooks/langHook";
import * as Yup from "yup";
import {useFormik} from "formik";
import InputForm from "@/components/partials/forms/InputForm";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {InitialUnit, UnitProps} from "@/components/types/unit";
import {useUnit} from "@redux/hooks/unitHook";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
    onSuccess?: (unit: UnitProps) => void;
}

const validationSchema = Yup.object().shape({
    name: Yup.string().required("Unit name is required")
})

const UnitForm: FC<Props> = ({open, setOpen, onSuccess}) => {
    const {t} = useTranslate();
    const {unitObj, createUnit, updateUnit} = useUnit();
    const isUpdated = !!unitObj._id;

    const form = useFormik({
        initialValues: unitObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            if (isUpdated)
                updateUnit(values).then((data) => {
                    if (data)
                        onSuccess?.(data);
                    setOpen(false);
                });
            else
                createUnit(values).then((data) => {
                    if (data)
                        onSuccess?.(data);
                    resetForm({values: InitialUnit});
                    setOpen(false);
                });
        }
    })

    return <Dialog open={open}>
        <DialogContent showCloseButton={false}>
            <form onSubmit={form.handleSubmit}>
                <DialogHeader>
                    <DialogTitle>{t(isUpdated ? "crud.unit.updateText" : "crud.unit.createText")}</DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>
                <div>
                    <InputForm id="name" title="Name" form={form} name="name" required/>
                </div>
                <DialogFooter>
                    <Button variant="ghost" type="button" onClick={() => setOpen(false)}>{t("crud.cancel")}</Button>
                    <PermissionRenderer permission={isUpdated ? PermissionEnum.UNIT.UPDATE : PermissionEnum.UNIT.CREATE}>
                        <Button disabled={!form.isValid || (isUpdated && !form.dirty)} type="submit">{t(isUpdated ? "crud.update" : "crud.create")}</Button>
                    </PermissionRenderer>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
}

export default UnitForm
