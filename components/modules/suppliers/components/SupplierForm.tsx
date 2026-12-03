import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {FC} from "react";
import {Button} from "@ui/button";
import {useTranslate} from "@redux/hooks/langHook";
import * as Yup from "yup";
import {useSupplier} from "@redux/hooks/supplierHook";
import {useFormik} from "formik";
import InputForm from "@/components/partials/forms/InputForm";
import {InitialSupplier} from "@/components/types/supplier";
import SelectForm from "@/components/partials/forms/SelectForm";
import {Status} from "@constants/options";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
}

const validationSchema = Yup.object().shape({
    name: Yup.string().required("Supplier name is required"),
    email: Yup.string().email("Invalid email"),
    // phone: Yup.string().matches(/^0[1-9][0-9]{7,8}$/, "Invalid phone number")
    phone: Yup.string()
})

const SupplierForm: FC<Props> = ({open, setOpen}) => {
    const {t} = useTranslate();
    const {supplierObj, createSupplier, updateSupplier} = useSupplier();
    const isUpdated = !!supplierObj._id;

    const form = useFormik({
        initialValues: supplierObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            if (isUpdated)
                updateSupplier(values).then(() => setOpen(false));
            else
                createSupplier(values).then(() => {
                    resetForm({values: InitialSupplier});
                    setOpen(false);
                });
        }
    })

    const onChangeStatus = (value: string) => form.setFieldValue("status", !!Number(value));

    return <Dialog open={open}>
        <DialogContent showCloseButton={false}>
            <form onSubmit={form.handleSubmit}>
                <DialogHeader>
                    <DialogTitle>{t(isUpdated ? "Update supplier" : "Create new supplier")}</DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>
                <div>
                    <InputForm id="name" title="Name" form={form} name="name" required/>
                    <InputForm id="email" title="Email" form={form} name="email" inputProps={{type: "email"}}/>
                    <InputForm id="phone" title="Phone" form={form} name="phone" as="telText"/>
                    <InputForm id="address" title="Address" form={form} name="address" as="textarea"/>
                    {isUpdated && <SelectForm id="status" name="status" options={Status} form={form} placeholder="table.columns.status" value={String(Number(form.values.status))} title="table.columns.status" onSelectChange={onChangeStatus} required/>}
                </div>
                <DialogFooter>
                    <Button variant="ghost" type="button" onClick={() => setOpen(false)}>{t("crud.cancel")}</Button>
                    <PermissionRenderer permission={isUpdated ? PermissionEnum.SUPPLIER.UPDATE : PermissionEnum.SUPPLIER.CREATE}>
                        <Button disabled={!form.isValid || (isUpdated && !form.dirty)} type="submit">{t(isUpdated ? "crud.update" : "crud.create")}</Button>
                    </PermissionRenderer>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
}

export default SupplierForm