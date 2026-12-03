import ProductForm from "@/components/modules/products/components/ProductForm";
import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";

const UpdateProduct = () => {
    return <ProductForm/>
}

UpdateProduct.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default UpdateProduct