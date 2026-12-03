import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {FC} from "react";
import {Button} from "@ui/button";
import {useTranslate} from "@redux/hooks/langHook";
import * as Yup from "yup";
import {useCategory} from "@redux/hooks/categoryHook";
import {useFormik} from "formik";
import InputForm from "@/components/partials/forms/InputForm";
import {InitialCategory} from "@/components/types/category";
import SelectForm from "@/components/partials/forms/SelectForm";
import {Status} from "@constants/options";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
}

const validationSchema = Yup.object().shape({
    name: Yup.string().required("Category name is required")
})

const CategoryForm: FC<Props> = ({open, setOpen}) => {
    const {t} = useTranslate();
    const {categoryObj, createCategory, updateCategory} = useCategory();
    const isUpdated = !!categoryObj._id;

    const form = useFormik({
        initialValues: categoryObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            if (isUpdated)
                updateCategory(values).then(() => setOpen(false));
            else
                createCategory(values).then(() => {
                    resetForm({values: InitialCategory});
                    setOpen(false);
                });
        }
    })

    const onChangeStatus = (value: string) => form.setFieldValue("status", !!Number(value));

    return <Dialog open={open}>
        <DialogContent showCloseButton={false}>
            <form onSubmit={form.handleSubmit}>
                <DialogHeader>
                    <DialogTitle>{t(isUpdated ? "crud.category.updateText" : "crud.category.createText")}</DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>
                <div>
                    <InputForm id="name" title="Name" form={form} name="name" required/>
                    <InputForm id="description" title="Description" form={form} name="description" as="textarea"/>
                    {isUpdated && <SelectForm id="status" name="status" options={Status} form={form} placeholder="table.columns.status" value={String(Number(form.values.status))} title="table.columns.status" onSelectChange={onChangeStatus} required/>}
                </div>
                <DialogFooter>
                    <Button variant="ghost" type="button" onClick={() => setOpen(false)}>{t("crud.cancel")}</Button>
                    <PermissionRenderer permission={isUpdated ? PermissionEnum.CATEGORY.UPDATE : PermissionEnum.CATEGORY.CREATE}>
                        <Button disabled={!form.isValid || (isUpdated && !form.dirty)} type="submit">{t(isUpdated ? "crud.update" : "crud.create")}</Button>
                    </PermissionRenderer>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
}

export default CategoryForm