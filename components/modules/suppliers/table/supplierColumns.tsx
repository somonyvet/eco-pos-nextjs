import EditBtn from "@/components/modules/widgets/EditBtn";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {hasPermission} from "@utils/permissionHelper";
import {Row} from "@tanstack/table-core";
import {SupplierProps} from "@/components/types/supplier";

export const supplierColumns = (t: (key: string) => string, updateMethod?: (_id: string) => void, deleteMethod?: (_id: string) => void) => [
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
        accessorKey: "phone",
        header: t("Contact"),
        cell: ({row}: {row: Row<SupplierProps>}) => <span>{row.original.phone || "NA"}</span>
    },
    {
        accessorKey: "email",
        header: t("Email"),
        cell: ({row}: {row: Row<SupplierProps>}) => <span>{row.original.email || "NA"}</span>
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
        cell: ({row}: {row: Row<SupplierProps>}) => {
            const _id = row.original._id!;

            const onEdit= () => updateMethod && updateMethod(_id);
            const onDelete = () => deleteMethod && deleteMethod(_id);

            return <div className="flex">
                {!hasPermission(PermissionEnum.SUPPLIER.UPDATE) && !hasPermission(PermissionEnum.SUPPLIER.DELETE) && "-"}
                <PermissionRenderer permission={PermissionEnum.SUPPLIER.UPDATE}>
                    <EditBtn onClick={onEdit}/>
                </PermissionRenderer>
                <PermissionRenderer permission={PermissionEnum.SUPPLIER.DELETE}>
                    <DeleteBtn onDelete={onDelete}/>
                </PermissionRenderer>
            </div>
        }
    }
]