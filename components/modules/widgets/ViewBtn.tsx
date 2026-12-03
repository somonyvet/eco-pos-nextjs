import {FC} from "react";
import {Eye} from "lucide-react";
import {Button} from "@ui/button";

interface Props {
    onClick?: () => void;
}

const ViewBtn: FC<Props> = ({onClick}) => {
    return <Button
        variant="ghost"
        size="icon"
        className="rounded-full bg-sky-50 text-sky-600 hover:bg-sky-100 hover:text-sky-700 focus-visible:ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20 dark:hover:text-sky-200"
        onClick={onClick}
        type="button"
    >
        <Eye/>
    </Button>
}

export default ViewBtn