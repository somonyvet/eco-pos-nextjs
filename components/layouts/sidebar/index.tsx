import {
    Sidebar, SidebarContent,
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
import AppLogo from "@assets/images/logo.png";

const SidebarWrapper = () => {
    const {t} = useTranslate();
    const router = useRouter();

    const renderMenus = Menus;

    const checkIfRouteActive = (url: string) => {
        const activePath = `/${router.pathname.split("/")[1]}`;
        return activePath === url;
    }

    return <Sidebar>
        <SidebarHeader>
            <SidebarGroup>
                <Image src={AppLogo} alt="app-logo" width={100} height={100} className="rounded-full block mx-auto mb-5 cursor-pointer" onClick={() => router.push("/")} priority/>
                <SidebarMenu>
                    {renderMenus.map((item, index) => {
                        if (item.isHeader)
                            return <SidebarGroupLabel key={index}>{item.title}</SidebarGroupLabel>

                        return <SidebarMenuItem key={index}>
                            <SidebarMenuButton asChild className="px-5 min-h-11" isActive={checkIfRouteActive(String(item.href))}>
                                <Link href={item.href as string}>
                                    {item.icon}
                                    <span>{t(item.title)}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    })}
                </SidebarMenu>
            </SidebarGroup>
        </SidebarHeader>
        <SidebarContent/>
    </Sidebar>
}

export default SidebarWrapper