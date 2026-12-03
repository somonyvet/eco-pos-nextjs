import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {Row} from "@tanstack/table-core";
import {ProductProps} from "@/components/types/product";
import {ImportProps} from "@/components/types/import";
import ViewBtn from "@/components/modules/widgets/ViewBtn";

export const importColumns = (t: (key: string) => string, viewMethod?: (_id: string) => void) => [
    {
        accessorKey: "importNo",
        header: t("Import No")
    },
    {
        accessorKey: "importDate",
        header: t("Import Date")
    },
    {
        accessorKey: "supplier.name",
        header: t("Supplier"),
        cell: ({row}: {row: Row<ImportProps>}) => <span>{(row.original?.supplier as any)?.name || "NA"}</span>
    },
    {
        accessorKey: "totalAmount",
        header: t("Total Amount"),
        cell: ({row}: {row: Row<ImportProps>}) => {
            const {totalAmount} = row.original;
            const usd = totalAmount?.usd;
            const khr = totalAmount?.khr;

            return <div>
                {!!usd && <span>USD {usd}</span>}
                {!!(usd && khr) && " - "}
                {!!khr && <span>Riel {khr}</span>}
            </div>
        }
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

            const onView = () => viewMethod && viewMethod(_id);

            return <div className="flex">
                <PermissionRenderer permission={PermissionEnum.IMPORT.VIEW}>
                    <ViewBtn onClick={onView}/>
                </PermissionRenderer>
            </div>
        }
    }
]
