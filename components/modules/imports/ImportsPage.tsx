import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import {useTranslate} from "@redux/hooks/langHook";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {useRouter} from "next/router";
import {importColumns} from "@/components/modules/imports/table/importColumns";
import {useImport} from "@redux/hooks/importHook";
import {InitialImport} from "@/components/types/import";
import React, {useState} from "react";
import SelectForm from "@/components/partials/forms/SelectForm";
import InputForm from "@/components/partials/forms/InputForm";
import {ImportStatus} from "@constants/options";
import {Button} from "@ui/button";
import {RefreshCcw} from "lucide-react";
import ExportBtn from "@/components/modules/widgets/ExportBtn";

const ImportsPage = () => {
    const [fileTitle, setFileTitle] = useState<string>("");
    const [currentStatus, setCurrentStatus] = useState<string>("all");
    const [importDateRange, setImportDateRange] = useState<{start: string; end: string}>({start: "", end: ""});
    const {imports, onSetImportObj, getAllImports} = useImport();
    const {t} = useTranslate();
    const router = useRouter();

    const StatusOptions = [
        {
            label: "All",
            value: "all"
        },
        ...ImportStatus
    ]

    const onCreate = () => {
        onSetImportObj(InitialImport);
        return router.push("/imports/create")
    }

    const onViewImport = (_id: string) => router.push(`/imports/${_id}`);
    const onSetDate = (name: "start" | "end", value?: Date | string) => setImportDateRange({...importDateRange, [name]: value});

    const onLoadData = async (status: string) => {
        let params: Record<string, any> = {};
        if (importDateRange.start && importDateRange.end) {
            const {start, end} = importDateRange;
            params = {startDate: start, endDate: end};
        }
        if (status !== "all")
            params.status = status;
        await getAllImports(params);
    }
    const onFilterByStatus = async (e: string) => {
        setCurrentStatus(e);
        await onLoadData(e);
    }
    const onResetFilters = async () => {
        setCurrentStatus("all");
        setImportDateRange({start: "", end: ""});
        await getAllImports();
    }
    const onExportPdf = () => {
        const searchParams = new URLSearchParams();
        const {start, end} = importDateRange;
        searchParams.set("title", fileTitle);
        if (start)
            searchParams.set("startDate", start);
        if (end)
            searchParams.set("endDate", end);
        if (currentStatus !== "all")
            searchParams.set("status", currentStatus);

        let url = "/api/imports/export";
        if (searchParams.size)
            url += `?${searchParams.toString()}`;
        window.open(url, "_blank");
        setFileTitle("");
    }

    return <DashboardWrapper
        title="Stock In"
        subTitle="Manage imports"
        action={<div className="flex gap-2 justify-end flex-wrap text-sm">
            <SelectForm id="status" name="status" options={StatusOptions} placeholder="Filter by status" title="Status" className="w-50" value={currentStatus} onSelectChange={onFilterByStatus}/>
            <InputForm id="startDate" name="startDate" inputProps={{type: "date", value: importDateRange.start}} title="Start date" className="mb-0 w-50" onSelectDate={e => onSetDate("start", e)}/>
            <InputForm id="endDate" name="endDate" inputProps={{type: "date", value: importDateRange.end}} title="End date" className="mb-0 w-50" onSelectDate={e => onSetDate("end", e)}/>
            <Button variant="outline" className="h-10 mt-5.5" onClick={() => onLoadData(currentStatus)}><RefreshCcw/> Load data</Button>
            <Button variant="outline" className="h-10 mt-5.5" onClick={onResetFilters}>Reset</Button>
            <div className="mt-5.5">
                <ExportBtn title={fileTitle} setTitle={setFileTitle} onExport={onExportPdf}/>
            </div>
            <div className="mt-5.5">
                <PermissionRenderer permission={PermissionEnum.IMPORT.CREATE}>
                    <CreateBtn title="New Import" onClick={onCreate} className="h-10"/>
                </PermissionRenderer>
            </div>
        </div>}>
        <TableContainer columns={importColumns(t, onViewImport)} data={imports.data ?? []} meta={imports.meta} fetchMethod={getAllImports}/>
    </DashboardWrapper>
}

export default ImportsPage
