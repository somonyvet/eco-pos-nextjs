import {FC, ReactNode} from "react";
import {Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle} from "@ui/card";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";

interface Props {
    title: string;
    subTitle?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}

const DashboardWrapper: FC<Props> = ({title, subTitle, action, children, className}) => {
    const {t} = useTranslate();

    return <Card className={cn("h-full overflow-y-auto pb-0", className)}>
        <CardHeader>
            <div>
                {/* <CardTitle>{t(title)}</CardTitle> */}
                <CardTitle className="!text-[17px] font-semibold tracking-tight">{t(title)}</CardTitle>
                {subTitle && <CardDescription>{t(subTitle)}</CardDescription>}
            </div>
            {action && <CardAction>{action}</CardAction>}
        </CardHeader>
        <CardContent className="h-full overflow-hidden">{children}</CardContent>
    </Card>
}

export default DashboardWrapper