import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import BatchForm from "@/components/modules/batches/components/BatchForm";

const UpdateImport = () => {
    return <BatchForm/>
}

UpdateImport.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default UpdateImport