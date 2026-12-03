import {toast} from "sonner";
import {useTranslate} from "@redux/hooks/langHook";

export const useAlert = () => {
    const {t} = useTranslate();

    const alertSuccess = (message: string) => toast.success(t(message), {position: "top-center"});
    const alertError = (message: string) => toast.error(t(message), {position: "top-center"});

    return {alertSuccess, alertError}
}