import {Row} from "@tanstack/table-core";
import EditBtn from "@/components/modules/widgets/EditBtn";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {hasPermission} from "@utils/permissionHelper";
import {MenuItemProps} from "@/components/types/menu-item";
import MenuThumb from "@/components/modules/widgets/MenuThumb";
import SessionBadge from "@/components/modules/widgets/SessionBadge";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";

export const menuItemColumns = (t: (key: string) => string, updateMethod?: (_id: string) => void, deleteMethod?: (_id: string) => void) => [
    {
        accessorKey: "no",
        header: t("table.columns.no"),
        type: "no"
    },
    {
        accessorKey: "image",
        header: t("table.columns.thumbnail"),
        cell: ({row}: {row: Row<MenuItemProps>}) => <MenuThumb image={row.original.image} emoji={row.original.emoji} className="size-14" emojiClassName="!text-3xl"/>
    },
    {
        accessorKey: "name",
        header: t("Name"),
        cell: ({row}: {row: Row<MenuItemProps>}) => <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-stone-500 !text-xs">{row.original.nameKh}</p>
        </div>
    },
    {
        accessorKey: "category",
        header: t("form.input.category"),
        cell: ({row}: {row: Row<MenuItemProps>}) => <span>{typeof row.original.category === "object" ? row.original.category?.name : "NA"}</span>
    },
    {
        accessorKey: "price",
        header: t("pos.price"),
        cell: ({row}: {row: Row<MenuItemProps>}) => {
            const {sizes, price} = row.original;
            if (sizes?.length)
                return <div className="space-y-0.5">{sizes.map(size => <p key={size.name} className="!text-xs"><span className="text-stone-500">{size.name}</span> {formatUsd(size.price)}</p>)}</div>

            return <div>
                <p className="font-medium">{formatUsd(price)}</p>
                <p className="text-stone-500 !text-xs">{formatKhr(usdToKhr(price))}</p>
            </div>
        }
    },
    {
        accessorKey: "sessions",
        header: t("pos.sellTime"),
        cell: ({row}: {row: Row<MenuItemProps>}) => <div className="flex flex-wrap gap-1 max-w-56">
            {row.original.sessions.map(session => <SessionBadge key={session} session={session}/>)}
        </div>
    },
    {
        accessorKey: "status",
        header: t("table.columns.status"),
        type: "status"
    },
    {
        accessorKey: "actions",
        header: t("table.columns.actions"),
        cell: ({row}: {row: Row<MenuItemProps>}) => {
            const _id = row.original._id!;

            return <div className="flex">
                {!hasPermission(PermissionEnum.MENU.UPDATE) && !hasPermission(PermissionEnum.MENU.DELETE) && "-"}
                <PermissionRenderer permission={PermissionEnum.MENU.UPDATE}>
                    <EditBtn onClick={() => updateMethod && updateMethod(_id)}/>
                </PermissionRenderer>
                <PermissionRenderer permission={PermissionEnum.MENU.DELETE}>
                    <DeleteBtn onDelete={() => deleteMethod && deleteMethod(_id)}/>
                </PermissionRenderer>
            </div>
        }
    }
]
