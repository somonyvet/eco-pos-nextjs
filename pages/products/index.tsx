import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import ProductsPage from "@/components/modules/products/ProductsPage";

const Products = () => {
    return <ProductsPage/>
}

Products.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Products