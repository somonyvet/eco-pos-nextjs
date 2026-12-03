import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import {supplierColumns} from "@/components/modules/suppliers/table/supplierColumns";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import {useState} from "react";
import SupplierForm from "@/components/modules/suppliers/components/SupplierForm";
import {useSupplier} from "@redux/hooks/supplierHook";
import {InitialSupplier} from "@/components/types/supplier";
import {useTranslate} from "@redux/hooks/langHook";
import SearchField from "@/components/partials/forms/SearchField";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

const SuppliersPage = () => {
    const [open, setOpen] = useState<boolean>(false);
    const {suppliers, onSetSupplierObj, getAllSuppliers, getSupplierById, deleteSupplier} = useSupplier();
    const {t} = useTranslate();

    const onCreate = () => {
        onSetSupplierObj(InitialSupplier);
        setOpen(true);
    }

    const onGetSupplierById = (_id: string) => getSupplierById(_id).then(() => setOpen(true));

    return <DashboardWrapper
        title="Suppliers"
        subTitle="Manage suppliers"
        action={<div className="flex gap-2 justify-end">
            <SearchField onSearch={getAllSuppliers} placeholder="Search supplier..."/>
            <PermissionRenderer permission={PermissionEnum.SUPPLIER.CREATE}>
                <CreateBtn title="New Supplier" onClick={onCreate}/>
            </PermissionRenderer>
        </div>}>
        <TableContainer columns={supplierColumns(t, onGetSupplierById, deleteSupplier)} data={suppliers.data ?? []} meta={suppliers.meta} fetchMethod={getAllSuppliers}/>
        <SupplierForm open={open} setOpen={setOpen}/>
    </DashboardWrapper>
}

export default SuppliersPage