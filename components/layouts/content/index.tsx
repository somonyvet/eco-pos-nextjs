import {FC, ReactNode} from "react";
import {cn} from "@/lib/utils";

interface MainContentProps {
    children: ReactNode;
    className?: string
}

const ContentWrapper: FC<MainContentProps> = ({children, className = ""}) => {
    return <main className={cn("mx-auto max-w-[1600px] px-3", className)}>{children}</main>
}

export default ContentWrapper