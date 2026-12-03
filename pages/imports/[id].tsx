import ImportForm from "@/components/modules/imports/components/ImportForm";
import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";

const UpdateImport = () => {
    return <ImportForm/>
}

UpdateImport.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default UpdateImport