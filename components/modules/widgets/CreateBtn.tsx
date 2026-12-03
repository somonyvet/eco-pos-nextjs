import {Button} from "@ui/button";
import {FC} from "react";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";

interface Props {
    title?: string;
    onClick?: () => void;
    className?: string;
}

const CreateBtn: FC<Props> = ({title = "Create", onClick, className}) => {
    const {t} = useTranslate();

    return <Button onClick={onClick} className={cn("gap-1", className)}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        {t(title)}
    </Button>
}

export default CreateBtn