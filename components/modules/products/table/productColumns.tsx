import EditBtn from "@/components/modules/widgets/EditBtn";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {hasPermission} from "@utils/permissionHelper";
import {Row} from "@tanstack/table-core";
import {ProductProps} from "@/components/types/product";

export const productColumns = (t: (key: string) => string, updateMethod?: (_id: string) => void, deleteMethod?: (_id: string) => void) => [
    {
        accessorKey: "no",
        header: t("table.columns.no"),
        type: "no"
    },
    {
        accessorKey: "image",
        header: t("Image"),
        type: "image"
    },
    {
        accessorKey: "name",
        header: t("Name")
    },
    {
        accessorKey: "category.name",
        header: t("Category")
    },
    // {
    //     accessorKey: "barcode",
    //     header: t("Barcode"),
    //     cell: ({row}: {row: Row<ProductProps>}) => {
    //         if (row.original.barcode)
    //             return <Barcode value={row.original.barcode} displayValue={false} width={1} height={25}/>
    //
    //         return <div className="px-2.5">NA</div>
    //     }
    // },
    {
        accessorKey: "manufacturer",
        header: t("Manufacturer"),
        cell: ({row}: {row: Row<ProductProps>}) => <span>{row.original.manufacturer || "NA"}</span>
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
        cell: ({row}: {row: Row<ProductProps>}) => {
            const _id = row.original._id!;

            const onEdit= () => updateMethod && updateMethod(_id);
            const onDelete = () => deleteMethod && deleteMethod(_id);

            return <div className="flex">
                {!hasPermission(PermissionEnum.PRODUCT.UPDATE) && !hasPermission(PermissionEnum.PRODUCT.DELETE) && "-"}
                <PermissionRenderer permission={PermissionEnum.PRODUCT.UPDATE}>
                    <EditBtn onClick={onEdit}/>
                </PermissionRenderer>
                <PermissionRenderer permission={PermissionEnum.PRODUCT.DELETE}>
                    <DeleteBtn onDelete={onDelete}/>
                </PermissionRenderer>
            </div>
        }
    }
]