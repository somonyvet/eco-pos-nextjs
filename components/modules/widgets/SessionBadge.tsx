import {FC} from "react";
import {cn} from "@/lib/utils";
import {getSessionConfig} from "@constants/sessions";
import {useTranslate} from "@redux/hooks/langHook";

interface Props {
    session?: string;
    className?: string;
    showEmoji?: boolean;
}

const SessionBadge: FC<Props> = ({session, className, showEmoji = true}) => {
    const {t} = useTranslate();
    const config = getSessionConfig(session);

    return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap", config.className, className)}>
        {showEmoji && <span>{config.emoji}</span>}
        {t(config.label)}
    </span>
}

export default SessionBadge
