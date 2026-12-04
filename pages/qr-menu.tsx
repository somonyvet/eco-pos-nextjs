import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import QrMenuPage from "@/components/modules/qr-menu/QrMenuPage";

const QrMenu = () => {
    return <QrMenuPage/>
}

QrMenu.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default QrMenu
