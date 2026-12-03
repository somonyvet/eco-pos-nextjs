import axios, {AxiosRequestConfig} from "axios";
import {useLoading} from "@redux/hooks/loadingHook";
import {ApiResponseProps} from "@/components/types/api-response";

export const useCrud = () => {
    const {onSetIsLoading} = useLoading();

    const request = async (
        method: "get" | "post" | "put" | "patch" | "delete",
        url: string,
        data?: any,
        config?: AxiosRequestConfig
    ): Promise<ApiResponseProps> => {
        try {
            onSetIsLoading(true);

            return method === "get"
                ? await axios.get(url, config)
                : method === "delete"
                    ? await axios.delete(url, config)
                    : method === "put"
                        ? await axios.put(url, data, config)
                        : method === "patch"
                            ? await axios.patch(url, data, config)
                            : await axios.post(url, data, config);
        } catch (error) {
            return Promise.reject(error);
        } finally {
            onSetIsLoading(false);
        }
    }

    const getAll = (path: string, params = {}) => request("get", path, null, {params});
    const getOne = (path: string, params = {}) => request("get", path, null, {params});
    const postOne = (path: string, payload = {}, configs?: AxiosRequestConfig) => request("post", path, payload, configs);
    const updateOne = (path: string, payload = {}) => request("put", path, payload);
    const patchOne = (path: string, payload = {}) => request("patch", path, payload);
    const deleteOne = (path: string) => request("delete", path);

    return {getAll, getOne, postOne, updateOne, patchOne, deleteOne}
}