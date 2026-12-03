import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {
    setDashboardExpiring,
    setDashboardExports,
    setDashboardImports,
    setDashboardLowStock,
    setOverview
} from "@redux/reducers/dashboardSlice";
import {useAlert} from "@/lib/sweetalert";
import {ObjectList} from "@/components/types/object-list";
import {ImportProps} from "@/components/types/import";

export const useDashboard = () => {
    const {overview, imports, exports, alert} = useAppSelector(state => state.dashboard);
    const dispatch = useAppDispatch();
    const {getAll} = useCrud();
    const {alertError} = useAlert();

    const getDashboardOverview = async () => {
        await getAll(ApiEndpoints.dashboard.overview).then(res => {
            dispatch(setOverview(res.data.overview));
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const getDashboardImports = async (date: string | Date, params = {}) => {
        await getAll(ApiEndpoints.dashboard.import, {size: 10, importDate: date, ...params}).then(res => {
            if (res?.meta) {
                const data: ObjectList<ImportProps> = {data: res.data, meta: res.meta};
                dispatch(setDashboardImports(data));
            }
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const getDashboardExports = async (date: string | Date, params = {}) => {
        await getAll(ApiEndpoints.dashboard.export, {size: 10, exportDate: date, ...params}).then(res => {
            if (res?.meta) {
                const data: ObjectList<ImportProps> = {data: res.data, meta: res.meta};
                dispatch(setDashboardExports(data));
            }
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const getDashboardLowStock = async (params = {}) => {
        await getAll(ApiEndpoints.dashboard.alert.lowStock, {size: 10, ...params}).then(res => {
            if (res?.meta) {
                const data: ObjectList<ImportProps> = {data: res.data, meta: res.meta};
                dispatch(setDashboardLowStock(data));
            }
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const getDashboardExpiring = async (params = {}) => {
        await getAll(ApiEndpoints.dashboard.alert.expiring, {size: 10, ...params}).then(res => {
            if (res?.meta) {
                const data: ObjectList<ImportProps> = {data: res.data, meta: res.meta};
                dispatch(setDashboardExpiring(data));
            }
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {overview, imports, exports, ...alert, getDashboardOverview, getDashboardImports, getDashboardExports, getDashboardLowStock, getDashboardExpiring}
}