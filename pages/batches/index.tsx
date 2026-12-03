import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import BatchesPage from "@/components/modules/batches/BatchesPage";

const StockIn = () => {
    return <BatchesPage/>
}

StockIn.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default StockIn