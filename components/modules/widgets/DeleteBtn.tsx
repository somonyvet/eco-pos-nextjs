import {FC} from "react";
import {TrashIcon} from "lucide-react";
import {Button} from "@ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@ui/alert-dialog";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";

interface Props {
    className?: string;
    showAlertConfirm?: boolean;
    onDelete?: () => void;
}

const DeleteBtn: FC<Props> = ({className, showAlertConfirm = true, onDelete}) => {
    const {t} = useTranslate();

    if (!showAlertConfirm)
        return <Button
            variant="ghost"
            size="icon"
            className={cn("rounded-full bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 focus-visible:ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20 dark:hover:text-red-200", className)}
            onClick={onDelete}
            type="button"
        >
            <TrashIcon/>
        </Button>

    return <AlertDialog>
        <AlertDialogTrigger asChild>
            <Button
                variant="ghost"
                className="rounded-full bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 focus-visible:ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20 dark:hover:text-red-200"
                type="button"
                size="icon"
            >
                <TrashIcon/>
            </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{t("crud.deleteTitle")}</AlertDialogTitle>
                <AlertDialogDescription>{t("crud.deleteText")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>{t("crud.cancel")}</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60" onClick={onDelete}>{t("crud.delete")}</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
}

export default DeleteBtn
