import ProductForm from "@/components/modules/products/components/ProductForm";
import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";

const CreateProduct = () => {
    return <ProductForm/>
}

CreateProduct.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default CreateProduct