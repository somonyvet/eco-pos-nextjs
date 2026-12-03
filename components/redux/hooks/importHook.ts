import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {ImportProps} from "@/components/types/import";
import {setImportObj, setImports} from "@redux/reducers/importSlice";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";

export const useImport = () => {
    const {imports, importObj} = useAppSelector(state => state.import);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, patchOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetImports = (payload: ObjectList<ImportProps>) => dispatch(setImports(payload));
    const onSetImportObj = (obj: ImportProps) => dispatch(setImportObj(obj));

    const getAllImports = async (params = {}) => {
        await getAll(ApiEndpoints.import, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<ImportProps> = {data: res.data, meta: res.meta};
                onSetImports(data);
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getImportById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.import}/${_id}`).then(res => {
           onSetImportObj(res.data);
           return res.data;
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const createImport = async (payload: ImportProps) => {
        return await postOne(ApiEndpoints.import, payload).then(res => {
            alertSuccess(res.message ?? "alert.success.created");
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateImport = async (payload: ImportProps) => {
        const {_id, ...values} = payload;
        const filteredPayload = filterObj(["createdAt", "updatedAt", "__v"], values);

        return await updateOne(`${ApiEndpoints.import}/${_id}`, filteredPayload).then(res => {
            onSetImportObj(res.data);
            alertSuccess(res.message ?? "alert.success.updated");
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateImportStatus = async (_id: string, status: "confirm" | "cancel") => {
        return await patchOne(`${ApiEndpoints.import}/${_id}/${status}`).then((res) => {
            alertSuccess(res.message ?? "alert.success.updated");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {imports, importObj, onSetImportObj, getAllImports, getImportById, createImport, updateImport, updateImportStatus}
}
