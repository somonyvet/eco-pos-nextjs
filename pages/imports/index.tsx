import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import ImportsPage from "@/components/modules/imports/ImportsPage";

const StockIn = () => {
    return <ImportsPage/>
}

StockIn.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default StockIn