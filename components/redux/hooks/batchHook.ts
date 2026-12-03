import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {BatchProps} from "@/components/types/batch";
import {setBatches, setBatchObj} from "@redux/reducers/batchSlice";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {SellingPriceProps} from "@/components/types/import";

export const useBatch = () => {
    const {batches, batchObj} = useAppSelector(state => state.batch);
    const dispatch = useAppDispatch();
    const {getAll, getOne, patchOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetBatches = (payload: ObjectList<BatchProps>) => dispatch(setBatches(payload));
    const onSetBatchObj = (obj: BatchProps) => dispatch(setBatchObj(obj));

    const getAllBatches = async (params = {}) => {
        await getAll(ApiEndpoints.batch, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<BatchProps> = {data: res.data, meta: res.meta};
                onSetBatches(data);
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getBatchById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.batch}/${_id}`).then(res => {
           onSetBatchObj(res.data);
           return Promise.resolve({sellingPrices: res.data.sellingPrices, status: res.data.status, exchangeRate: res.data.exchangeRate});
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateBatch = async (_id: string,payload: {sellingPrices: SellingPriceProps[], status: boolean, exchangeRate: number}) => {
        await patchOne(`${ApiEndpoints.batch}/${_id}`, payload).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const searchBatchesByBarcode = async (barcode: string) => {
        return getAll(`${ApiEndpoints.batch}/products/${barcode}`).then(res => {
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {batches, batchObj, onSetBatchObj, getAllBatches, getBatchById, updateBatch, searchBatchesByBarcode}
}
