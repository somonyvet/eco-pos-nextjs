import {SidebarTrigger} from "@ui/sidebar";
import Profile from "@/components/layouts/header/Profile";

const Header = () => {
    return <header className="sticky top-0 bg-white z-10 flex h-16 md:h-18 items-center shadow-[0_1px_3px_0_rgb(0,0,0,0.1)] px-4 gap-3 justify-between py-0">
        <div className="flex items-center">
            <SidebarTrigger/>
        </div>
        <div className="flex items-center justify-end h-full">
            <Profile/>
        </div>
    </header>
}

export default Header