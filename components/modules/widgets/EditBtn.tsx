import {FC} from "react";
import {EditIcon} from "lucide-react";
import {Button} from "@ui/button";

interface Props {
    onClick?: () => void;
}

const EditBtn: FC<Props> = ({onClick}) => {
    return <Button
        variant="ghost"
        size="icon"
        className="rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100 hover:text-amber-700 focus-visible:ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20 dark:hover:text-amber-200"
        onClick={onClick}
        type="button"
    >
        <EditIcon/>
    </Button>
}

export default EditBtn
