import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import DashboardPage from "@/components/modules/dashboard/DashboardPage";

const Admin = () => {
    return <DashboardPage/>
}

Admin.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Admin