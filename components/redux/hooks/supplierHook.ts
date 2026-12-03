import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {SupplierProps} from "@/components/types/supplier";
import {setSupplierObj, setSuppliers} from "@redux/reducers/supplierSlice";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";

export const useSupplier = () => {
    const {suppliers, supplierObj} = useAppSelector(state => state.supplier);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, deleteOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetSuppliers = (payload: ObjectList<SupplierProps>) => dispatch(setSuppliers(payload));
    const onSetSupplierObj = (obj: SupplierProps) => dispatch(setSupplierObj(obj));

    const getAllSuppliers = async (params: Record<string, any> = {}) => {
        return await getAll(ApiEndpoints.supplier, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<SupplierProps> = {data: res.data, meta: res.meta};
                onSetSuppliers(data);
            } else {
                if (params?.fetchAll === true) {
                    const options = res.data.map((item: SupplierProps) => ({label: item.name, value: item._id}));
                    return Promise.resolve(options);
                }
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getSupplierById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.supplier}/${_id}`).then(res => {
           onSetSupplierObj(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const createSupplier = async (payload: SupplierProps) => {
        return await postOne(ApiEndpoints.supplier, payload).then(res => {
            const data = res.data;
            const value = {...suppliers, data: [data, ...suppliers.data]};
            onSetSuppliers(value);
            alertSuccess(res.message ?? "alert.success.created");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateSupplier = async (payload: SupplierProps) => {
        const {_id, ...values} = payload;
        const filteredPayload = filterObj(["createdAt", "updatedAt", "__v"], values);

        await updateOne(`${ApiEndpoints.supplier}/${_id}`, filteredPayload).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            const data = suppliers.data.map(item => {
                if (item._id === _id)
                    return res.data;

                return item;
            })
            const value = {...suppliers, data};
            onSetSuppliers(value);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const deleteSupplier = async (_id: string) => {
        await deleteOne(`${ApiEndpoints.supplier}/${_id}`).then((res) => {
            alertSuccess(res.message ?? "alert.success.deleted");
            const data = suppliers.data.filter(item => item._id !== _id);
            const value = {...suppliers, data};
            onSetSuppliers(value);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {suppliers, supplierObj, onSetSupplierObj, getAllSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier}
}