import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import SuppliersPage from "@/components/modules/suppliers/SuppliersPage";

const Suppliers = () => {
    return <SuppliersPage/>
}

Suppliers.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Suppliers