import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {Row} from "@tanstack/table-core";
import {ProductProps} from "@/components/types/product";
import {ImportProps} from "@/components/types/import";
import {ExportProps} from "@/components/types/export";
import ViewBtn from "@/components/modules/widgets/ViewBtn";

export const exportColumns = (t: (key: string) => string, viewMethod?: (_id: string) => void) => [
    {
        accessorKey: "exportNo",
        header: t("Export No")
    },
    {
        accessorKey: "exportDate",
        header: t("Export Date"),
        cell: ({row}: {row: Row<ExportProps>}) => <span>{row.original.exportDate || "NA"}</span>
    },
    {
        accessorKey: "customer",
        header: t("Customer"),
        cell: ({row}: {row: Row<ExportProps>}) => <span>{row.original.customer || "NA"}</span>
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
