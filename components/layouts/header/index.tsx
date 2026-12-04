import {useEffect, useState} from "react";
import {useRouter} from "next/router";
import {format} from "date-fns";
import {Plus} from "lucide-react";
import {SidebarTrigger} from "@ui/sidebar";
import {Button} from "@ui/button";
import Profile from "@/components/layouts/header/Profile";
import LangSwitcher from "@/components/layouts/shared/LangSwitcher";
import {Menus} from "@constants/menus";
import {getSessionByHour, getSessionConfig} from "@constants/sessions";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";

// Old header: sidebar toggle + profile only
// const Header = () => {
//     return <header className="sticky top-0 bg-white z-10 flex h-16 md:h-18 items-center shadow-[0_1px_3px_0_rgb(0,0,0,0.1)] px-4 gap-3 justify-between py-0">
//         <div className="flex items-center">
//             <SidebarTrigger/>
//         </div>
//         <div className="flex items-center justify-end h-full">
//             <Profile/>
//         </div>
//     </header>
// }

const Header = () => {
    const router = useRouter();
    const {t} = useTranslate();
    const [now, setNow] = useState<Date>(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 15000);
        return () => clearInterval(timer);
    }, []);

    // Breadcrumb: "Sales / Tables"
    const activePath = `/${router.pathname.split("/")[1]}`;
    const pageIndex = Menus.findIndex(item => item.href === activePath);
    const page = Menus[pageIndex];
    const section = [...Menus.slice(0, Math.max(0, pageIndex))].reverse().find(item => item.isHeader);
    const session = getSessionConfig(getSessionByHour(now.getHours()));

    return <header className="sticky top-0 z-10 flex h-16 items-center gap-3 justify-between px-3 md:px-5 bg-background/80 backdrop-blur-md border-b border-black/[0.05]">
        <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger className="size-9 rounded-lg hover:bg-white"/>
            <div className="h-5 w-px bg-border mx-1 hidden sm:block"/>
            <div className="min-w-0 leading-tight">
                {section && <p className="text-muted-foreground !text-xs">{t(section.title)}</p>}
                <p className="font-semibold truncate">{page ? t(page.title) : ""}</p>
            </div>
        </div>

        <div className="flex items-center gap-2">
            <div className={cn("hidden md:flex items-center gap-2 rounded-full border px-3 h-9", session.className)}>
                <span>{session.emoji}</span>
                <span className="font-medium !text-sm">{t(session.label)}</span>
                <span className="opacity-40">•</span>
                <span className="font-semibold tabular-nums !text-sm">{format(now, "HH:mm")}</span>
                <span className="opacity-70 !text-xs hidden lg:inline">{format(now, "EEE dd MMM")}</span>
            </div>
            {activePath !== "/pos" && <Button size="sm" className="h-9 rounded-full px-4 shadow-sm shadow-primary/20" onClick={() => router.push("/pos")}>
                <Plus/> <span className="hidden sm:inline">{t("pos.layout.newSale")}</span>
            </Button>}
            <LangSwitcher className="rounded-full size-9 hover:bg-white"/>
            <div className="h-6 w-px bg-border mx-1"/>
            <Profile/>
        </div>
    </header>
}

export default Header
