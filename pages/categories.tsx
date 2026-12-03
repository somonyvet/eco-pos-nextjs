import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import CategoriesPage from "@/components/modules/categories/CategoriesPage";

const Categories = () => {
    return <CategoriesPage/>
}

Categories.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Categories