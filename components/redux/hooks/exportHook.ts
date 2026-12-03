import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {ExportProps} from "@/components/types/export";
import {setExportObj, setExports} from "@redux/reducers/exportSlice";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";

export const useExport = () => {
    const {exports, exportObj} = useAppSelector(state => state.export);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, patchOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetExports = (payload: ObjectList<ExportProps>) => dispatch(setExports(payload));
    const onSetExportObj = (obj: ExportProps) => dispatch(setExportObj(obj));

    const getAllExports = async (params = {}) => {
        await getAll(ApiEndpoints.export, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<ExportProps> = {data: res.data, meta: res.meta};
                onSetExports(data);
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getExportById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.export}/${_id}`).then(res => {
           onSetExportObj(res.data);
           return res.data;
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const createExport = async (payload: ExportProps) => {
        return await postOne(ApiEndpoints.export, payload).then(res => {
            alertSuccess(res.message ?? "alert.success.created");
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateExport = async (payload: ExportProps) => {
        const {_id, ...values} = payload;
        const filteredPayload = filterObj(["createdAt", "updatedAt", "__v"], values);

        return await updateOne(`${ApiEndpoints.export}/${_id}`, filteredPayload).then(res => {
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateExportStatus = async (_id: string, status: "confirm" | "cancel") => {
        return await patchOne(`${ApiEndpoints.export}/${_id}/${status}`).then((res) => {
            alertSuccess(res.message ?? "alert.success.updated");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {exports, exportObj, onSetExportObj, getAllExports, getExportById, createExport, updateExport, updateExportStatus}
}