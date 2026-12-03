import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import {useTranslate} from "@redux/hooks/langHook";
import {useRouter} from "next/router";
import {batchColumns} from "@/components/modules/batches/table/batchColumns";
import {useBatch} from "@redux/hooks/batchHook";
import InputForm from "@/components/partials/forms/InputForm";
import {Button} from "@ui/button";
import {RefreshCcw} from "lucide-react";
import React, {useState} from "react";
import SelectForm from "@/components/partials/forms/SelectForm";
import {StatusEnum} from "@/components/types/enums/status.enum";
import ExportBtn from "@/components/modules/widgets/ExportBtn";
import SearchField from "@/components/partials/forms/SearchField";

const BatchesPage = () => {
    const [fileTitle, setFileTitle] = useState<string>("");
    const [currentStatus, setCurrentStatus] = useState<string>("all");
    const [importDateRange, setImportDateRange] = useState<{start: string; end: string}>({start: "", end: ""});
    const {batches, getAllBatches} = useBatch();
    const {t} = useTranslate();
    const router = useRouter();

    const StatusOptions = [
        {
            label: "All",
            value: "all"
        },
        {
            label: "Available",
            value: StatusEnum.AVAILABLE
        },
        {
            label: "Out of Stock",
            value: StatusEnum.OUT_OF_STOCK
        }
    ]

    const onViewBatch = (_id: string) =>router.push(`/batches/${_id}`);
    const onSetDate = (name: "start" | "end", value?: Date | string) => setImportDateRange({...importDateRange, [name]: value});

    const onLoadData = async (status: string) => {
        let params: Record<string, any> = {};
        if (importDateRange.start && importDateRange.end) {
            const {start, end} = importDateRange;
            params = {startDate: start, endDate: end};
        }
        if (status !== "all")
            params.status = status;
        await getAllBatches(params);
    }
    const onFilterByStatus = async (e: string) => {
        setCurrentStatus(e);
        await onLoadData(e);
    }
    const onResetFilters = async () => {
        setCurrentStatus("all");
        setImportDateRange({start: "", end: ""});
        await getAllBatches();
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

        let url = "/api/batches/export";
        if (searchParams.size)
            url += `?${searchParams.toString()}`;
        window.open(url, "_blank");
        setFileTitle("");
    }

    return <React.Fragment>
        <DashboardWrapper
            title="Batches"
            subTitle="Manage stock"
            action={<div className="flex gap-2 justify-end flex-wrap text-sm">
                <SearchField onSearch={getAllBatches} placeholder="Search product name..." className="w-auto my-auto h-11 translate-y-1"/>
                <SelectForm id="status" name="status" options={StatusOptions} placeholder="Filter by status" title="Status" className="w-50" value={currentStatus} onSelectChange={onFilterByStatus}/>
                <InputForm id="startDate" name="startDate" inputProps={{type: "date", value: importDateRange.start}} title="Start date" className="mb-0 w-50" onSelectDate={e => onSetDate("start", e)}/>
                <InputForm id="endDate" name="endDate" inputProps={{type: "date", value: importDateRange.end}} title="End date" className="mb-0 w-50" onSelectDate={e => onSetDate("end", e)}/>
                <div className="mt-[23px]">
                    <ExportBtn title={fileTitle} setTitle={setFileTitle} onExport={onExportPdf}/>
                </div>
                <Button variant="default" className="h-11 mt-[23px]" onClick={() => onLoadData(currentStatus)}><RefreshCcw/> Load data</Button>
                <Button variant="outline" className="h-11 mt-[23px]" onClick={onResetFilters}>Reset</Button>
            </div>}>
            <TableContainer columns={batchColumns(t, onViewBatch)} data={batches.data ?? []} meta={batches.meta} fetchMethod={getAllBatches}/>
        </DashboardWrapper>
    </React.Fragment>
}

export default BatchesPage
