import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import ImportForm from "@/components/modules/imports/components/ImportForm";

const CreateProduct = () => {
    return <ImportForm/>
}

CreateProduct.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default CreateProduct