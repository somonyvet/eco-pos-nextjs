"use client";

import {ReactElement, useEffect} from "react";
import AdminLayout from "@/components/layouts/admin";
import {useRouter} from "next/router";

const AdminNotFound = () => {
    const router = useRouter();

    useEffect(() => {
        router.push("/exports");
        // eslint-disable-next-line
    }, []);

    return <div className="w-full h-full content-center text-center text-lg font-medium">Page Not Found</div>
}

AdminNotFound.getLayout = (page: ReactElement) => {
    return <AdminLayout>{page}</AdminLayout>
}

export default AdminNotFound