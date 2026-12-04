import {FC, ReactElement} from "react";
import CountUp from "react-countup";
import {useRouter} from "next/router";
import {ArrowUpRight} from "lucide-react";
import {Card} from "@ui/card";
import {cn} from "@/lib/utils";

interface Props {
    title: string;
    value: number;
    prefix?: string;
    decimals?: number;
    subText?: string;
    icon: ReactElement;
    route?: string;
    className?: string;
    // Tailwind classes for the icon chip, e.g. "bg-emerald-50 text-emerald-600"
    tone?: string;
}

// Old version: coloured border card with the icon on the right
// const StatCard: FC<Props> = ({title, value, prefix = "", decimals = 0, subText, icon, route, className}) => {
//     const router = useRouter();
//
//     return <Card className={cn("gap-3 transition-all duration-300 hover:shadow-[0px_8px_24px_rgba(149,157,165,0.2)] hover:-translate-y-0.5", route && "cursor-pointer", className)} onClick={() => route && router.push(route)}>
//         <CardHeader>
//             <CardTitle className="mb-0 leading-tight text-stone-600">{title}</CardTitle>
//         </CardHeader>
//         <CardContent className="flex gap-3 items-center justify-between">
//             <div>
//                 <h1 className="font-bold !text-3xl leading-none">
//                     <CountUp end={value} prefix={prefix} decimals={decimals} duration={0.8} className="!text-3xl"/>
//                 </h1>
//                 {subText && <p className="text-stone-500 mt-1.5">{subText}</p>}
//             </div>
//             <div className="[&_svg]:!size-9 opacity-90">{icon}</div>
//         </CardContent>
//     </Card>
// }

const StatCard: FC<Props> = ({title, value, prefix = "", decimals = 0, subText, icon, route, className, tone = "bg-primary/8 text-primary"}) => {
    const router = useRouter();

    return <Card className={cn("group relative gap-0 p-5 transition-all duration-300 hover:shadow-[0_12px_28px_-10px_rgba(15,45,64,0.22)]", route && "cursor-pointer hover:-translate-y-0.5", className)}
                 onClick={() => route && router.push(route)}>
        <div className="flex items-start justify-between gap-3">
            <span className={cn("size-11 rounded-xl flex items-center justify-center [&_svg]:!size-5", tone)}>{icon}</span>
            {route && <ArrowUpRight className="size-4 text-muted-foreground opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0"/>}
        </div>
        <p className="text-muted-foreground mt-4 !text-sm">{title}</p>
        <h1 className="font-bold leading-tight tracking-tight tabular-nums">
            <CountUp end={value} prefix={prefix} decimals={decimals} duration={0.8} className="!text-[28px]"/>
        </h1>
        {subText && <p className="text-muted-foreground !text-xs mt-1 truncate">{subText}</p>}
    </Card>
}

export default StatCard
