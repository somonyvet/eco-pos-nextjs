import ExportForm from "@/components/modules/exports/components/ExportForm";
import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";

const UpdateExport = () => {
    return <ExportForm/>
}

UpdateExport.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default UpdateExport