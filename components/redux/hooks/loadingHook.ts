import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {setIsLoading} from "@redux/reducers/loadingSlice";

const useLoading = () => {
    const {isLoading} = useAppSelector((state: any) => state.loading);
    const dispatch = useAppDispatch();

    const onSetIsLoading = (value: boolean) => dispatch(setIsLoading(value));

    return {isLoading, onSetIsLoading}
}

export {useLoading}