import axios, {AxiosError} from "axios";
import {ApiEndpoints} from "@constants/api-endpoints";
import {getAuthToken, setAuthToken} from "@/components/services/auth.service";

const initAxios = () => {
    axios.interceptors.request.use((config) => {
        if (getAuthToken())
            config.headers["Authorization"] = "Bearer " + getAuthToken();

        return config;
    }, (err) => {
        return Promise.reject(err);
    })

    axios.interceptors.response.use((res) => {
        return res.data;
    }, (err: AxiosError) => {
        if (err.status === 401 && err.config?.url !== ApiEndpoints.auth.login) {
            setAuthToken();
            window.location.href = "/sign-in";
            return;
        }

        return Promise.reject(err.response?.data);
    })
}

export {initAxios}