import EditBtn from "@/components/modules/widgets/EditBtn";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {hasPermission} from "@utils/permissionHelper";
import {Row} from "@tanstack/table-core";
import {CategoryProps} from "@/components/types/category";

export const categoryColumns = (t: (key: string) => string, updateMethod?: (_id: string) => void, deleteMethod?: (_id: string) => void) => [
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
        accessorKey: "description",
        header: t("Description"),
        cell: ({row}: {row: Row<CategoryProps>}) => <span>{row.original.description ? row.original.description.slice(0, 50) : "NA"}</span>
    },
    {
        accessorKey: "createdAt",
        header: t("table.columns.createdAt"),
        type: "date"
    },
    {
        accessorKey: "status",
        header: t("table.columns.status"),
        type: "status"
    },
    {
        accessorKey: "actions",
        header: t("table.columns.actions"),
        cell: ({row}: {row: Row<CategoryProps>}) => {
            const _id = row.original._id!;

            const onEdit= () => updateMethod && updateMethod(_id);
            const onDelete = () => deleteMethod && deleteMethod(_id);

            return <div className="flex">
                {!hasPermission(PermissionEnum.CATEGORY.UPDATE) && !hasPermission(PermissionEnum.CATEGORY.DELETE) && "-"}
                <PermissionRenderer permission={PermissionEnum.CATEGORY.UPDATE}>
                    <EditBtn onClick={onEdit}/>
                </PermissionRenderer>
                <PermissionRenderer permission={PermissionEnum.CATEGORY.DELETE}>
                    <DeleteBtn onDelete={onDelete}/>
                </PermissionRenderer>
            </div>
        }
    }
]