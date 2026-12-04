"use client";

import {FC, Fragment, ReactNode, useEffect, useState} from "react";
import {SidebarInset, SidebarProvider} from "@ui/sidebar";
import {useTranslate} from "@redux/hooks/langHook";
import {useRouter} from "next/router";
import {useLoading} from "@redux/hooks/loadingHook";
import {Spinner} from "@ui/spinner";
import Header from "@/components/layouts/header";
import SidebarWrapper from "@/components/layouts/sidebar";
// Footer text now lives in the sidebar
// import Footer from "@/components/layouts/footer";
import {useAuth} from "@redux/hooks/authHook";
import {Toaster} from "@ui/sonner";
import QrOrderNotifier from "@/components/modules/qr-menu/QrOrderNotifier";

interface Props {
    children: ReactNode;
}

const AdminLayout: FC<Props> = ({children}) => {
    const [mounted, setMounted] = useState<boolean>(false);
    const {isLoading, onSetIsLoading} = useLoading();
    const {t} = useTranslate();
    const router = useRouter();
    const {token} = useAuth();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!token) {
            router.push('/sign-in');
            return;
        }
        const handleStart = () => onSetIsLoading(true);
        const handleComplete = () => onSetIsLoading(false);

        router.events.on("routeChangeStart", handleStart);
        router.events.on("routeChangeComplete", handleComplete);
        router.events.on("routeChangeError", handleComplete);

        return () => {
            router.events.off("routeChangeStart", handleStart);
            router.events.off("routeChangeComplete", handleComplete);
            router.events.off("routeChangeError", handleComplete);
        }

        // eslint-disable-next-line
    }, [router]);

    if (!mounted) return null;

    return <Fragment>
        {isLoading && <div className="fixed w-screen h-screen bg-black/50 left-0 top-0 text-center content-center p-3 z-[9999] text-white">
            <Spinner className="text-xl size-10 block mx-auto mb-4"/>
            <span>{t("loading")}...</span>
        </div>}
        <Toaster/>
        {token && <QrOrderNotifier/>}
        <SidebarProvider>
            <SidebarWrapper/>
            {/* <SidebarInset className="h-screen overflow-hidden">
                <Header/>
                <div className="p-4 md:p-5 lg-p-5.5 h-full flex flex-col w-full mx-auto overflow-x-hidden">
                    <main className="grow w-full overflow-x-hidden">{children}</main>
                </div>
                <Footer/>
            </SidebarInset> */}
            <SidebarInset className="h-screen overflow-hidden bg-background">
                <div className="h-full overflow-y-auto thin-scroll">
                    <Header/>
                    <div className="p-3 md:p-5 w-full mx-auto max-w-[1800px]">
                        <main className="w-full">{children}</main>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    </Fragment>
}

export default AdminLayout