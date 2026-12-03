import {Row} from "@tanstack/table-core";
import EditBtn from "@/components/modules/widgets/EditBtn";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {hasPermission} from "@utils/permissionHelper";
import {UnitProps} from "@/components/types/unit";

export const unitColumns = (t: (key: string) => string, updateMethod?: (_id: string) => void, deleteMethod?: (_id: string) => void) => [
    {
        accessorKey: "no",
        header: t("table.columns.no"),
        type: "no"
    },
    {
        accessorKey: "name",
        header: t("Name")
    },
    {
        accessorKey: "createdAt",
        header: t("table.columns.createdAt"),
        type: "date"
    },
    {
        accessorKey: "actions",
        header: t("table.columns.actions"),
        cell: ({row}: {row: Row<UnitProps>}) => {
            const _id = row.original._id!;

            const onEdit = () => updateMethod && updateMethod(_id);
            const onDelete = () => deleteMethod && deleteMethod(_id);

            return <div className="flex">
                {!hasPermission(PermissionEnum.UNIT.UPDATE) && !hasPermission(PermissionEnum.UNIT.DELETE) && "-"}
                <PermissionRenderer permission={PermissionEnum.UNIT.UPDATE}>
                    <EditBtn onClick={onEdit}/>
                </PermissionRenderer>
                <PermissionRenderer permission={PermissionEnum.UNIT.DELETE}>
                    <DeleteBtn onDelete={onDelete}/>
                </PermissionRenderer>
            </div>
        }
    }
]
