import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {useAlert} from "@/lib/sweetalert";
import {ObjectList} from "@/components/types/object-list";
import {InitialUnit, UnitProps} from "@/components/types/unit";
import {setUnitObj, setUnits} from "@redux/reducers/unitSlice";
import {filterObj} from "@utils/dataHelper";

export const useUnit = () => {
    const {units, unitObj} = useAppSelector(state => state.unit);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, deleteOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetUnits = (payload: ObjectList<UnitProps>) => dispatch(setUnits(payload));
    const onSetUnitObj = (obj: UnitProps) => dispatch(setUnitObj(obj));

    const getAllUnits = async (params: Record<string, any> = {}) => {
        return await getAll(ApiEndpoints.unit, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<UnitProps> = {data: res.data, meta: res.meta};
                onSetUnits(data);
            } else {
                if (params?.fetchAll === true) {
                    const options = res.data.map((item: UnitProps) => ({label: item.name, value: item.name}));
                    return Promise.resolve(options);
                }
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getUnitById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.unit}/${_id}`).then(res => {
            onSetUnitObj(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const createUnit = async (payload: UnitProps) => {
        return await postOne(ApiEndpoints.unit, payload).then(res => {
            const data = res.data;
            const value = {...units, data: [data, ...units.data]};
            onSetUnits(value);
            alertSuccess(res.message ?? "alert.success.created");
            return data;
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const updateUnit = async (payload: UnitProps) => {
        const {_id, ...values} = payload;
        const filteredPayload = filterObj(["createdAt", "updatedAt", "__v"], values);

        return await updateOne(`${ApiEndpoints.unit}/${_id}`, filteredPayload).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            const data = units.data.map(item => {
                if (item._id === _id)
                    return res.data;

                return item;
            })
            const value = {...units, data};
            onSetUnits(value);
            onSetUnitObj(InitialUnit);
            return res.data;
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const deleteUnit = async (_id: string) => {
        await deleteOne(`${ApiEndpoints.unit}/${_id}`).then((res) => {
            alertSuccess(res.message ?? "alert.success.deleted");
            const data = units.data.filter(item => item._id !== _id);
            const value = {...units, data};
            onSetUnits(value);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    return {units, unitObj, onSetUnitObj, getAllUnits, getUnitById, createUnit, updateUnit, deleteUnit}
}
