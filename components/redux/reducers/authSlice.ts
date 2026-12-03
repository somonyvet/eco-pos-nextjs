import {createSlice} from "@reduxjs/toolkit";
import {UserProps} from "@/components/types/user";
import {getAuthToken, getLocalPermissions, setAuthToken, setLocalPermissions} from "@/components/services/auth.service";

export interface InitialProps {
    user?: UserProps | null;
    token?: string | null;
    permissions: string[];
}

const initialState: InitialProps = {
    user: null,
    token: getAuthToken(),
    permissions: getLocalPermissions()
}

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
        setPermissions: (state, action) => {
            state.permissions = action.payload;
            setLocalPermissions(action.payload);
        },
        setToken: (state, action) => {
            state.token = action.payload;
            setAuthToken(action.payload);
        },
        resetAuth: (state) => {
            state.user = initialState.user;
            state.token = null;
            state.permissions = [];
            setAuthToken();
            setLocalPermissions();
        }
    }
})

export const {setUser, setPermissions, setToken, resetAuth} = authSlice.actions;
export default authSlice.reducer;