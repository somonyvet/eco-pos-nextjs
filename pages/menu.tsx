import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import MenuPage from "@/components/modules/menu/MenuPage";

const Menu = () => {
    return <MenuPage/>
}

Menu.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Menu
