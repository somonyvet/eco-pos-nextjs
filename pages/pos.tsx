import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import PosPage from "@/components/modules/pos/PosPage";

const Pos = () => {
    return <PosPage/>
}

Pos.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Pos
