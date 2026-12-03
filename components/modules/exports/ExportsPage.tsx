import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import {useTranslate} from "@redux/hooks/langHook";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {useRouter} from "next/router";
import {exportColumns} from "@/components/modules/exports/table/exportColumns";
import {useExport} from "@redux/hooks/exportHook";
import {InitialExport} from "@/components/types/export";
import React, {useState} from "react";
import InputForm from "@/components/partials/forms/InputForm";
import {Button} from "@ui/button";
import {RefreshCcw} from "lucide-react";
import ExportBtn from "@/components/modules/widgets/ExportBtn";

const ExportsPage = () => {
    const [fileTitle, setFileTitle] = useState<string>("");
    const [exportDateRange, setExportDateRange] = useState<{start: string; end: string}>({start: "", end: ""});
    const {exports, onSetExportObj, getAllExports} = useExport();
    const {t} = useTranslate();
    const router = useRouter();

    const onCreate = () => {
        onSetExportObj(InitialExport);
        return router.push("/exports/create");
    }

    const onViewExport = (_id: string) => router.push(`/exports/${_id}`);
    const onSetDate = (name: "start" | "end", value?: Date | string) => setExportDateRange({...exportDateRange, [name]: value});

    const onLoadData = async () => {
        let params: Record<string, any> = {};
        if (exportDateRange.start && exportDateRange.end) {
            const {start, end} = exportDateRange;
            params = {startDate: start, endDate: end};
        }
        await getAllExports(params);
    }
    const onResetFilters = async () => {
        setExportDateRange({start: "", end: ""});
        await getAllExports();
    }
    const onExportPdf = () => {
        const searchParams = new URLSearchParams();
        const {start, end} = exportDateRange;
        searchParams.set("title", fileTitle);
        if (start)
            searchParams.set("startDate", start);
        if (end)
            searchParams.set("endDate", end);

        let url = "/api/exports/export";
        if (searchParams.size)
            url += `?${searchParams.toString()}`;
        window.open(url, "_blank");
        setFileTitle("");
    }

    return <DashboardWrapper
        title="Stock Out"
        subTitle="Manage exports"
        action={<div className="flex gap-2 justify-end flex-wrap text-sm items-end">
            <InputForm id="startDate" name="startDate" inputProps={{type: "date", value: exportDateRange.start}} title="Start date" className="mb-0 w-50" onSelectDate={e => onSetDate("start", e)}/>
            <InputForm id="endDate" name="endDate" inputProps={{type: "date", value: exportDateRange.end}} title="End date" className="mb-0 w-50" onSelectDate={e => onSetDate("end", e)}/>
            <Button variant="outline" className="h-11" onClick={onLoadData}><RefreshCcw/> Load data</Button>
            <Button variant="outline" className="h-11" onClick={onResetFilters}>Reset</Button>
            <div className="mt-5.5">
                <ExportBtn title={fileTitle} setTitle={setFileTitle} onExport={onExportPdf}/>
            </div>
            <PermissionRenderer permission={PermissionEnum.EXPORT.CREATE}>
                <CreateBtn title="New Export" onClick={onCreate} className="h-11"/>
            </PermissionRenderer>
        </div>}>
        <TableContainer columns={exportColumns(t, onViewExport)} data={exports.data ?? []} meta={exports.meta} fetchMethod={getAllExports}/>
    </DashboardWrapper>
}

export default ExportsPage
