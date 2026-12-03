import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import ExportsPage from "@/components/modules/exports/ExportsPage";

const StockIn = () => {
    return <ExportsPage/>
}

StockIn.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default StockIn