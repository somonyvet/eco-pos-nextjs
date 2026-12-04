import {useEffect, useState} from "react";
import {useRouter} from "next/router";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {useDiningTable} from "@redux/hooks/tableHook";
import {useTranslate} from "@redux/hooks/langHook";
import {DiningTableProps, InitialDiningTable} from "@/components/types/dining-table";
import {TableZones} from "@constants/options";
import {formatUsd} from "@utils/currencyHelper";
import TableCard from "@/components/modules/tables/components/TableCard";
import TableForm from "@/components/modules/tables/components/TableForm";
import TabDialog from "@/components/modules/tables/components/TabDialog";
import {cn} from "@/lib/utils";
import {QR_ORDER_EVENT} from "@/components/modules/qr-menu/QrOrderNotifier";

const TablesPage = () => {
    const router = useRouter();
    const {t} = useTranslate();
    const {tables, getAllTables, onSetTableObj} = useDiningTable();
    const [formOpen, setFormOpen] = useState<boolean>(false);
    const [orderId, setOrderId] = useState<string | null>(null);

    useEffect(() => {
        getAllTables();
        // Keep timers and totals fresh while the page is open
        const timer = setInterval(() => getAllTables(), 60000);
        // Refresh right away when a customer orders from a table QR code
        const onQrOrder = () => getAllTables();
        window.addEventListener(QR_ORDER_EVENT, onQrOrder);
        return () => {
            clearInterval(timer);
            window.removeEventListener(QR_ORDER_EVENT, onQrOrder);
        }
        // eslint-disable-next-line
    }, []);

    const busyTables = tables.filter(table => table.currentOrder);
    const openTotal = busyTables.reduce((sum, table) => sum + (table.currentOrder?.total ?? 0), 0);
    const zones = [...TableZones.map(zone => zone.value), ...tables.map(table => table.zone)].filter((zone, index, list) => list.indexOf(zone) === index);

    const onCreate = () => {
        onSetTableObj(InitialDiningTable);
        setFormOpen(true);
    }

    const onEdit = (table: DiningTableProps) => {
        onSetTableObj(table);
        setFormOpen(true);
    }

    const onOpenTable = (table: DiningTableProps) => {
        if (table.currentOrder)
            setOrderId(table.currentOrder._id);
        else
            router.push(`/pos?table=${table._id}`);
    }

    return <DashboardWrapper
        title="menus.tables"
        subTitle="pos.tablesSubTitle"
        action={<PermissionRenderer permission={PermissionEnum.TABLE.CREATE}>
            <CreateBtn title="pos.tableForm.createText" onClick={onCreate}/>
        </PermissionRenderer>}>
        {/* Old summary boxes
        <div className="flex flex-wrap gap-3 mb-5">
            <div className="rounded-xl border px-4 py-2.5 bg-emerald-50 border-emerald-200">
                <p className="text-emerald-700 !text-xs">{t("pos.tableStatus.free")}</p>
                <p className="font-bold !text-xl">{tables.filter(table => table.status && !table.currentOrder).length}</p>
            </div>
            <div className="rounded-xl border px-4 py-2.5 bg-amber-50 border-amber-200">
                <p className="text-amber-700 !text-xs">{t("pos.tableStatus.busy")}</p>
                <p className="font-bold !text-xl">{busyTables.length}</p>
            </div>
            <div className="rounded-xl border px-4 py-2.5 bg-indigo-50 border-indigo-200">
                <p className="text-indigo-700 !text-xs">{t("pos.openTabsTotal")}</p>
                <p className="font-bold !text-xl">{formatUsd(openTotal)}</p>
            </div>
        </div>
        */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {[
                {label: "pos.tableStatus.free", value: String(tables.filter(table => table.status && !table.currentOrder).length), dot: "bg-emerald-500", tone: "bg-emerald-50 text-emerald-600"},
                {label: "pos.tableStatus.busy", value: String(busyTables.length), dot: "bg-amber-500", tone: "bg-amber-50 text-amber-600"},
                {label: "pos.openTabsTotal", value: formatUsd(openTotal), dot: "bg-violet-500", tone: "bg-violet-50 text-violet-600"}
            ].map(item => <div key={item.label} className="flex items-center gap-3 rounded-2xl bg-muted/50 p-3.5">
                <span className={cn("size-10 rounded-xl flex items-center justify-center", item.tone)}><span className={cn("size-2.5 rounded-full", item.dot)}/></span>
                <div className="leading-tight">
                    <p className="text-muted-foreground !text-xs">{t(item.label)}</p>
                    <p className="font-bold !text-xl tabular-nums">{item.value}</p>
                </div>
            </div>)}
        </div>

        <div className="space-y-6 pb-6">
            {zones.map(zone => {
                const zoneTables = tables.filter(table => table.zone === zone);
                if (!zoneTables.length) return null;

                return <section key={zone}>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">{t(`pos.zone.${zone}`)} <span className="text-muted-foreground !text-xs rounded-full bg-muted px-2 py-0.5">{zoneTables.length}</span></h3>
                    <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                        {zoneTables.map(table => <TableCard key={table._id} table={table} onOpen={onOpenTable} onEdit={onEdit}/>)}
                    </div>
                </section>
            })}
        </div>

        <TableForm open={formOpen} setOpen={setFormOpen}/>
        <TabDialog orderId={orderId} onClose={() => setOrderId(null)} onChanged={getAllTables}/>
    </DashboardWrapper>
}

export default TablesPage
