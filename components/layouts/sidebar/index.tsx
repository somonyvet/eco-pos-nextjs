import {
    Sidebar, SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem
} from "@ui/sidebar";
import {Menus} from "@constants/menus";
import Link from "next/link";
import {useTranslate} from "@redux/hooks/langHook";
import {useRouter} from "next/router";
import Image from "next/image";
// import AppLogo from "@assets/images/logo.png";
import AppLogo from "@assets/images/x_logo.png";
import {useEffect, useState} from "react";
import {getCurrentSession, getSessionConfig} from "@constants/sessions";
import {cn} from "@/lib/utils";

const SidebarWrapper = () => {
    const {t} = useTranslate();
    const router = useRouter();
    const [session, setSession] = useState(getCurrentSession());

    const renderMenus = Menus;
    const activeSession = getSessionConfig(session);

    useEffect(() => {
        const timer = setInterval(() => setSession(getCurrentSession()), 60000);
        return () => clearInterval(timer);
    }, []);

    const checkIfRouteActive = (url: string) => {
        const activePath = `/${router.pathname.split("/")[1]}`;
        return activePath === url;
    }

    // Old light sidebar (big round logo on top of the menu)
    // return <Sidebar>
    //     <SidebarHeader>
    //         <SidebarGroup>
    //             <Image src={AppLogo} alt="app-logo" width={100} height={100} className="rounded-full block mx-auto mb-5 cursor-pointer" onClick={() => router.push("/")} priority/>
    //             <SidebarMenu>
    //                 {renderMenus.map((item, index) => {
    //                     if (item.isHeader)
    //                         return <SidebarGroupLabel key={index}>{t(item.title)}</SidebarGroupLabel>
    //
    //                     return <SidebarMenuItem key={index}>
    //                         <SidebarMenuButton asChild className="px-5 min-h-11" isActive={checkIfRouteActive(String(item.href))}>
    //                             <Link href={item.href as string}>
    //                                 {item.icon}
    //                                 <span>{t(item.title)}</span>
    //                             </Link>
    //                         </SidebarMenuButton>
    //                     </SidebarMenuItem>
    //                 })}
    //             </SidebarMenu>
    //         </SidebarGroup>
    //     </SidebarHeader>
    //     <SidebarContent/>
    // </Sidebar>

    return <Sidebar collapsible="icon" className="border-none">
        <SidebarHeader className="p-3">
            <button type="button" onClick={() => router.push("/")} className="flex items-center gap-3 rounded-xl p-1.5 text-left hover:bg-white/5 transition-colors">
                <span className="size-11 shrink-0 rounded-xl bg-white flex items-center justify-center shadow-lg shadow-black/20 overflow-hidden group-data-[collapsible=icon]:size-8">
                    <Image src={AppLogo} alt="app-logo" width={40} height={40} className="object-contain scale-150" priority/>
                </span>
                <span className="min-w-0 group-data-[collapsible=icon]:hidden">
                    <span className="block font-bold text-white tracking-wide !text-base leading-tight">AXIOM</span>
                    <span className="block text-white/55 !text-xs leading-tight">{t("pos.layout.cafePub")}</span>
                </span>
            </button>
        </SidebarHeader>

        <SidebarContent className="thin-scroll">
            <SidebarGroup className="px-3">
                <SidebarMenu className="gap-1">
                    {renderMenus.map((item, index) => {
                        if (item.isHeader)
                            return <SidebarGroupLabel key={index} className="text-white/40 uppercase tracking-wider !text-[11px] font-semibold mt-4 first:mt-1 px-3">{t(item.title)}</SidebarGroupLabel>

                        const isActive = checkIfRouteActive(String(item.href));
                        return <SidebarMenuItem key={index}>
                            <SidebarMenuButton asChild tooltip={t(item.title)} isActive={isActive}
                                               className={cn(
                                                   "relative px-3 h-11 rounded-xl text-white/70 hover:bg-white/8 hover:text-white active:bg-white/10 active:text-white [&>svg]:size-[18px]",
                                                   "data-[active=true]:bg-white/12 data-[active=true]:text-white data-[active=true]:font-semibold",
                                                   isActive && "before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-1 before:rounded-r-full before:bg-gold"
                                               )}>
                                <Link href={item.href as string}>
                                    {item.icon}
                                    <span>{t(item.title)}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    })}
                </SidebarMenu>
            </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3">
            {/* What the shop is selling right now */}
            <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3 group-data-[collapsible=icon]:hidden">
                <p className="text-white/45 !text-[11px] uppercase tracking-wider font-semibold">{t("pos.layout.nowServing")}</p>
                <div className="flex items-center gap-2 mt-1.5">
                    <span className="!text-xl leading-none">{activeSession.emoji}</span>
                    <span className="text-white font-semibold">{t(activeSession.label)}</span>
                    <span className="ml-auto relative flex size-2.5">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"/>
                        <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400"/>
                    </span>
                </div>
            </div>
            <p className="text-white/30 !text-[11px] text-center pt-1 group-data-[collapsible=icon]:hidden">{t("pos.layout.credit")}</p>
        </SidebarFooter>
    </Sidebar>
}

export default SidebarWrapper
