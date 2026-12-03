import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import ExportCreate from "@/components/modules/exports/components/ExportCreate";

const CreateProduct = () => {
    return <ExportCreate/>
}

CreateProduct.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default CreateProduct