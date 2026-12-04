import {SessionEnum} from "@/components/types/enums/pos.enum";

export interface SessionConfigProps {
    key: SessionEnum;
    label: string;
    emoji: string;
    // Hour range [start, end). Evening wraps past midnight.
    start: number;
    end: number;
    // Tailwind classes used for badges and cards
    className: string;
    barClassName: string;
}

export const Sessions: SessionConfigProps[] = [
    {
        key: SessionEnum.MORNING,
        label: "pos.session.morning",
        emoji: "🌅",
        start: 5,
        end: 11,
        className: "bg-amber-50 text-amber-700 border-amber-200",
        barClassName: "bg-amber-400"
    },
    {
        key: SessionEnum.AFTERNOON,
        label: "pos.session.afternoon",
        emoji: "☀️",
        start: 11,
        end: 17,
        className: "bg-sky-50 text-sky-700 border-sky-200",
        barClassName: "bg-sky-400"
    },
    {
        key: SessionEnum.EVENING,
        label: "pos.session.evening",
        emoji: "🍻",
        start: 17,
        end: 5,
        className: "bg-indigo-50 text-indigo-700 border-indigo-200",
        barClassName: "bg-indigo-500"
    }
]

export const getSessionByHour = (hour: number): SessionEnum => {
    const session = Sessions.find(item => item.start < item.end
        ? hour >= item.start && hour < item.end
        : hour >= item.start || hour < item.end);

    return session?.key ?? SessionEnum.MORNING;
}

export const getCurrentSession = () => getSessionByHour(new Date().getHours());

export const getSessionConfig = (session?: string) => Sessions.find(item => item.key === session) ?? Sessions[0];
