import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import OrdersPage from "@/components/modules/orders/OrdersPage";

const Orders = () => {
    return <OrdersPage/>
}

Orders.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Orders
