import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger
} from "@ui/dropdown-menu";
import {Button} from "@ui/button";
import {LogOut} from "lucide-react";
import {useTranslate} from "@redux/hooks/langHook";
import {useAuth} from "@redux/hooks/authHook";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import {useEffect, useState} from "react";

const Profile = () => {
    const [user, setUser] = useState<any>(null);
    const {t} = useTranslate();
    const {getProfile, onLogout} = useAuth();

    useEffect(() => {
        getProfile().then(res => setUser(res));
        // eslint-disable-next-line
    }, []);

    return <DropdownMenu>
        <DropdownMenuTrigger asChild>
            {/* <Button variant="ghost" className="px-3 py-1.5 h-full rounded-none">
                <div className="text-end">
                    <p className="text-sm">{user?.name}</p>
                    <p className="text-gray-500 text-xs">{user?.role}</p>
                </div>
                <ImageFallback src={user?.avatar ?? "https://img.freepik.com/premium-vector/green-user-account-profile-flat-icon-apps-websites_1254296-1186.jpg"} alt="avatar" width={35} height={35} className="object-cover rounded-full"/>
            </Button> */}
            <Button variant="ghost" className="pl-1.5 pr-2.5 h-10 rounded-full gap-2 hover:bg-white">
                {user?.avatar
                    ? <ImageFallback src={user.avatar} alt="avatar" width={32} height={32} className="object-cover rounded-full size-8"/>
                    : <span className="size-8 rounded-full bg-gradient-to-br from-primary to-[#2f7aa3] text-white font-semibold flex items-center justify-center !text-sm">
                        {String(user?.name ?? "?").charAt(0).toUpperCase()}
                    </span>}
                <div className="text-start leading-tight hidden sm:block">
                    <p className="!text-sm font-medium">{user?.name}</p>
                    <p className="text-muted-foreground !text-[11px] capitalize">{user?.role}</p>
                </div>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-40" align="end">
            <DropdownMenuGroup>
                <DropdownMenuLabel className="pb-0">{user?.name}</DropdownMenuLabel>
                <DropdownMenuLabel className="pt-0 text-gray-500 text-xs">@{user?.username}</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator/>
            <DropdownMenuGroup>
                <DropdownMenuItem onClick={onLogout}>
                    {t("signOut")}
                    <DropdownMenuShortcut>
                        <LogOut/>
                    </DropdownMenuShortcut>
                </DropdownMenuItem>
            </DropdownMenuGroup>
        </DropdownMenuContent>
    </DropdownMenu>
}

export default Profile