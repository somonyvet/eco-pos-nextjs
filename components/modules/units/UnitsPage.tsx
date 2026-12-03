import {useState} from "react";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import SearchField from "@/components/partials/forms/SearchField";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import UnitForm from "@/components/modules/units/components/UnitForm";
import {useUnit} from "@redux/hooks/unitHook";
import {InitialUnit} from "@/components/types/unit";
import {useTranslate} from "@redux/hooks/langHook";
import {unitColumns} from "@/components/modules/units/table/unitColumns";

const UnitsPage = () => {
    const [open, setOpen] = useState<boolean>(false);
    const {units, onSetUnitObj, getAllUnits, getUnitById, deleteUnit} = useUnit();
    const {t} = useTranslate();

    const onCreate = () => {
        onSetUnitObj(InitialUnit);
        setOpen(true);
    }

    const onGetUnitById = (_id: string) => getUnitById(_id).then(() => setOpen(true));

    return <DashboardWrapper
        title="menus.units"
        subTitle="manageUnits"
        action={<div className="flex gap-2 justify-end">
            <SearchField onSearch={getAllUnits} placeholder="crud.unit.searchText"/>
            <PermissionRenderer permission={PermissionEnum.UNIT.CREATE}>
                <CreateBtn title="New Unit" onClick={onCreate}/>
            </PermissionRenderer>
        </div>}>
        <TableContainer columns={unitColumns(t, onGetUnitById, deleteUnit)} data={units.data ?? []} meta={units.meta} fetchMethod={getAllUnits}/>
        <UnitForm open={open} setOpen={setOpen}/>
    </DashboardWrapper>
}

export default UnitsPage
