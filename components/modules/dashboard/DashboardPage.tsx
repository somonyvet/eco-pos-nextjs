import {CardTitle} from "@ui/card";
import {Barcode, Box, Group, LucideTruck} from "lucide-react";
import DashboardCard from "@/components/modules/widgets/DashboardCard";
import React, {useEffect, useState} from "react";
import {useDashboard} from "@redux/hooks/dashboardHook";
import {format} from "date-fns";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import {importColumns} from "@/components/modules/imports/table/importColumns";
import {useTranslate} from "@redux/hooks/langHook";
import {useRouter} from "next/router";
import InputForm from "@/components/partials/forms/InputForm";
import {exportColumns} from "@/components/modules/exports/table/exportColumns";
import {batchColumns} from "@/components/modules/batches/table/batchColumns";

const CardClassName = "mb-0";
const selectedColumns = ["productName", "qtyBase", "batchNumber", "expiryDate", "status", "actions"];

const DashboardPage = () => {
    const [importDate, setImportDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
    const [exportDate, setExportDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
    const {overview, imports, exports, lowStock, expiring, getDashboardOverview, getDashboardImports, getDashboardExports, getDashboardLowStock, getDashboardExpiring} = useDashboard();
    const router = useRouter();
    const {t} = useTranslate();

    const onViewImport = (_id: string) => router.push(`/imports/${_id}`);
    const onViewExport = (_id: string) => router.push(`/exports/${_id}`);
    const onViewBatch = (_id: string) => router.push(`/batches/${_id}`);

    const lowStockColumns = batchColumns(t, onViewBatch).filter(col => selectedColumns.includes(col.accessorKey));
    const expiringStockColumns = batchColumns(t, onViewBatch).filter(col => [...selectedColumns, "lowStockThreshold"].includes(col.accessorKey));

    const onSelectDateImport = async (date?: string) => {
        if (date) {
            setImportDate(date);
            await getDashboardImports(date);
        }
    }
    const onSelectDateExport = async (date?: string) => {
        if (date) {
            setExportDate(date);
            await getDashboardExports(date);
        }
    }

    useEffect(() => {
        getDashboardOverview();
        getDashboardImports(importDate);
        getDashboardExports(exportDate);
        getDashboardLowStock();
        getDashboardExpiring();
        // eslint-disable-next-line
    }, []);

    return <div className="space-y-5">
        <div>
            <CardTitle>Dashboard</CardTitle>
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-5">
                <DashboardCard title="Total Categories" value={overview.totalCategories} icon={<Group/>} route="/categories" className="text-blue-500 border-blue-500 border-2"/>
                <DashboardCard title="Total Suppliers" value={overview.totalSuppliers} icon={<LucideTruck/>} route="/suppliers" className="text-primary border-primary border-2"/>
                <DashboardCard title="Total Products" value={overview.totalProducts} icon={<Barcode/>} route="/products" className="text-amber-500 border-amber-500 border-2"/>
                <DashboardCard title="Total Stock" value={overview.totalBatches} icon={<Box/>} route="/batches" className="text-teal-500 border-teal-500 border-2"/>
            </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DashboardWrapper title="Imports" action={<InputForm id="importDate" name="importDate" inputProps={{type: "date", value: importDate}} onSelectDate={onSelectDateImport}/>} className={CardClassName}>
                <TableContainer columns={importColumns(t, onViewImport)} data={imports.data ?? []} meta={imports.meta} activePage={imports.meta.page} onClickPagination={(page) => getDashboardImports(importDate, {page})}/>
            </DashboardWrapper>
            <DashboardWrapper title="Exports" action={<InputForm id="exportDate" name="exportDate" inputProps={{type: "date", value: exportDate}} onSelectDate={onSelectDateExport}/>} className={CardClassName}>
                <TableContainer columns={exportColumns(t, onViewExport)} data={exports.data ?? []} meta={exports.meta} activePage={exports.meta.page} onClickPagination={(page) => getDashboardExports(exportDate, {page})}/>
            </DashboardWrapper>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
                <DashboardWrapper title="Low Stock Products" className={CardClassName}>
                    <TableContainer columns={lowStockColumns} data={lowStock.data ?? []} meta={lowStock.meta} activePage={lowStock.meta.page} onClickPagination={(page) => getDashboardLowStock({page})}/>
                </DashboardWrapper>
            </div>
            <div>
                <DashboardWrapper title="Expiring Stocks" className={CardClassName}>
                    <TableContainer columns={expiringStockColumns} data={expiring.data ?? []} meta={expiring.meta} activePage={expiring.meta.page} onClickPagination={(page) => getDashboardExpiring({page})}/>
                </DashboardWrapper>
            </div>
        </div>
    </div>
}

export default DashboardPage