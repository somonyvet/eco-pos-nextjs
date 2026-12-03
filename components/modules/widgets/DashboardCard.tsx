import {Card, CardContent, CardHeader, CardTitle} from "@ui/card";
import {FC, ReactElement} from "react";
import {useRouter} from "next/router";
import CountUp from "react-countup";
import {cn} from "@/lib/utils";

interface Props {
    title: string;
    value: number;
    icon: ReactElement;
    route?: string;
    className?: string;
}

const DashboardCard: FC<Props> = ({title, value, icon, route, className}) => {
    const router = useRouter();

    return <Card className={cn("cursor-pointer transition-all duration-300 hover:shadow-[0px_8px_24px_rgba(149,157,165,0.2)] hover:-translate-y-0.5", className)} onClick={() => route && router.push(route)}>
        <CardHeader>
            <CardTitle className="mb-0 !text-2xl leading-tight">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3 items-center justify-between">
            <h1 className="font-semibold !text-3xl leading-none">
                <CountUp end={value} className="!text-3xl"/>
            </h1>
            <div className="font-semibold !text-3xl leading-none [&_svg]:!size-8">{icon}</div>
        </CardContent>
    </Card>
}

export default DashboardCard
