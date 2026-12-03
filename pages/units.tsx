import {ReactElement} from "react";
import AdminLayout from "@/components/layouts/admin";
import UnitsPage from "@/components/modules/units/UnitsPage";

const Units = () => {
    return <UnitsPage/>
}

Units.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default Units
