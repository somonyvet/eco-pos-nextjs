import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {useAlert} from "@/lib/sweetalert";

export const useFile = () => {
    const {postOne, deleteOne} = useCrud();
    const {alertError} = useAlert();

    const uploadFiles = async (formData: FormData) => {
        return await postOne(ApiEndpoints.file.upload, formData, {headers: {"Content-Type": "multipart/form-data"}}).then(res => {
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const deleteFile = async (fileId: string) => {
        return await deleteOne(`${ApiEndpoints.file.delete}/${fileId}`).then(res => {
            return Promise.resolve(res);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {uploadFiles, deleteFile}
}