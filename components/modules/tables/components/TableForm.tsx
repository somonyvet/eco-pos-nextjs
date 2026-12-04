import {FC} from "react";
import * as Yup from "yup";
import {useFormik} from "formik";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {useTranslate} from "@redux/hooks/langHook";
import InputForm from "@/components/partials/forms/InputForm";
import SelectForm from "@/components/partials/forms/SelectForm";
import {Status, TableZones} from "@constants/options";
import {useDiningTable} from "@redux/hooks/tableHook";
import {InitialDiningTable} from "@/components/types/dining-table";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
}

const validationSchema = Yup.object().shape({
    name: Yup.string().required("Table name is required"),
    zone: Yup.string().required("Zone is required"),
    seats: Yup.number().min(1).required("Seats is required")
})

const TableForm: FC<Props> = ({open, setOpen}) => {
    const {t} = useTranslate();
    const {tableObj, createTable, updateTable, deleteTable} = useDiningTable();
    const isUpdated = !!tableObj._id;

    const form = useFormik({
        initialValues: tableObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            if (isUpdated)
                updateTable(values).then(() => setOpen(false));
            else
                createTable(values).then(() => {
                    resetForm({values: InitialDiningTable});
                    setOpen(false);
                });
        }
    })

    const onDelete = () => deleteTable(tableObj._id!).then(() => setOpen(false)).catch(() => null);

    return <Dialog open={open}>
        <DialogContent showCloseButton={false}>
            <form onSubmit={form.handleSubmit}>
                <DialogHeader>
                    <DialogTitle>{t(isUpdated ? "pos.tableForm.updateText" : "pos.tableForm.createText")}</DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-x-3">
                    <InputForm id="name" title="Name" form={form} name="name" required inputProps={{placeholder: "T1"}}/>
                    <InputForm id="seats" title="pos.seats" form={form} name="seats" inputProps={{type: "number", min: 1}} isInteger required/>
                    <SelectForm id="zone" name="zone" title="pos.zoneLabel" options={TableZones.map(zone => ({...zone, label: `pos.zone.${zone.value}`}))} form={form} placeholder="pos.zoneLabel" required/>
                    {isUpdated && <SelectForm id="status" name="status" options={Status} form={form} placeholder="table.columns.status" value={String(Number(form.values.status))} title="table.columns.status" onSelectChange={value => form.setFieldValue("status", !!Number(value))} required/>}
                </div>
                <DialogFooter className="sm:justify-between">
                    <div>
                        {isUpdated && !tableObj.currentOrder && <PermissionRenderer permission={PermissionEnum.TABLE.DELETE}>
                            <DeleteBtn onDelete={onDelete}/>
                        </PermissionRenderer>}
                    </div>
                    <div className="flex gap-2">
                        <Button variant="ghost" type="button" onClick={() => setOpen(false)}>{t("crud.cancel")}</Button>
                        <Button disabled={!form.isValid || (isUpdated && !form.dirty)} type="submit">{t(isUpdated ? "crud.update" : "crud.create")}</Button>
                    </div>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
}

export default TableForm
