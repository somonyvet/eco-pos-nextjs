import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
// import DashboardPage from "@/components/modules/dashboard/DashboardPage";
import SalesDashboardPage from "@/components/modules/sales-dashboard/SalesDashboardPage";

const Admin = () => {
    // return <DashboardPage/>
    return <SalesDashboardPage/>
}

Admin.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Admin
