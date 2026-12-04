import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import TablesPage from "@/components/modules/tables/TablesPage";

const Tables = () => {
    return <TablesPage/>
}

Tables.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Tables
