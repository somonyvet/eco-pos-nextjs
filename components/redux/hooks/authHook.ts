import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {LoginProps} from "@/components/types/login";
import {resetAuth, setPermissions, setToken, setUser} from "@redux/reducers/authSlice";
import {UserProps} from "@/components/types/user";
import {useAppDispatch, useAppSelector} from "@/lib/hooks";

export const useAuth = () => {
    const {getOne, postOne} = useCrud();
    const {user, token, permissions} = useAppSelector(state => state.auth);
    const dispatch = useAppDispatch();

    const getProfile = async () => {
        return await getOne(ApiEndpoints.auth.profile).then(res => {
            const {permissions, ...user} = res.data as { permissions: string[]; user: UserProps };
            dispatch(setUser(user));
            dispatch(setPermissions(permissions));
            return Promise.resolve(res.data);
        })
    }

    const onLogin = async (payload: LoginProps) => {
        await postOne(ApiEndpoints.auth.login, payload).then(res => {
            const {accessToken} = res.data as { accessToken: string; user: UserProps };
            dispatch(setToken(accessToken));
            window.location.href = "/";
        }).catch(err => {
            return Promise.reject(err);
        })
    }

    const onLogout = () => {
        dispatch(resetAuth());
        window.location.href = "/sign-in";
    }

    return {user, token, permissions, getProfile, onLogin, onLogout}
}