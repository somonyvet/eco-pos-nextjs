import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {Row} from "@tanstack/table-core";
import {ProductProps} from "@/components/types/product";
import {BatchProps} from "@/components/types/batch";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import {Badge} from "@ui/badge";
import StatusBadge from "@/components/modules/widgets/StatusBadge";
import {renderQty} from "@utils/stringHelper";
import {StatusEnum} from "@/components/types/enums/status.enum";
import ViewBtn from "@/components/modules/widgets/ViewBtn";

export const batchColumns = (t: (key: string) => string, viewMethod?: (_id: string) => void) => [
    {
        accessorKey: "importNo",
        header: t("Import No")
    },
    {
        accessorKey: "variant.product.image",
        header: t("Product Image"),
        cell: ({row}: {row: Row<BatchProps>}) => <ImageFallback src={row.original.variant?.product?.image || ""} alt="img" width={70} height={70} className="rounded-sm object-cover"/>
    },
    {
        accessorKey: "importDate",
        header: t("Import Date")
    },
    {
        accessorKey: "productName",
        header: t("Product Name"),
        cell: ({row}: {row: Row<BatchProps>}) => <span>{row.original.variant?.product?.name}</span>
    },
    {
        accessorKey: "qtyBase",
        header: t("Quantity (in Stock)"),
        cell: ({row}: {row: Row<BatchProps>}) => {
            if (!row.original.qtyBase) return <span>None</span>;

            const renderedQty = renderQty(row.original.qtyBase, row.original.variant?.units ?? []);
            const baseQtyLabel = `${row.original.qtyBase} ${row.original.baseUnit.name}`;

            return <span>{renderedQty && renderedQty !== baseQtyLabel ? `${renderedQty} (${baseQtyLabel})` : renderedQty || baseQtyLabel}</span>
        }
    },
    {
        accessorKey: "lowStockThreshold",
        header: t("Stock Status"),
        cell: ({row}: {row: Row<BatchProps>}) => {
            const isLow = row.original.qtyBase <= (row.original.variant?.lowStockThreshold ?? 0);
            return <Badge variant={isLow ? "destructive" : "secondary"}>{isLow ? "Low" : "Normal"}</Badge>
        }
    },
    {
        accessorKey: "batchNumber",
        header: t("Batch No")
    },
    {
        accessorKey: "expiryDate",
        header: t("Expiry Date")
    },
    {
        accessorKey: "updatedAt",
        header: t("Updated At"),
        type: "date"
    },
    {
        accessorKey: "status",
        header: t("table.columns.status"),
        cell: ({row}: {row: Row<BatchProps>}) => <StatusBadge status={row.original.qtyBase ? StatusEnum.AVAILABLE : StatusEnum.OUT_OF_STOCK}/>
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
