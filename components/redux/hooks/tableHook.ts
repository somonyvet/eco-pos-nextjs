import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";
import {DiningTableProps} from "@/components/types/dining-table";
import {setTableObj, setTables} from "@redux/reducers/tableSlice";

export const useDiningTable = () => {
    const {tables, tableObj} = useAppSelector(state => state.table);
    const dispatch = useAppDispatch();
    const {getAll, postOne, updateOne, deleteOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetTableObj = (obj: DiningTableProps) => dispatch(setTableObj(obj));

    const getAllTables = async () => {
        return await getAll(ApiEndpoints.table, {fetchAll: true, sort: "createdAt:asc"}).then(res => {
            dispatch(setTables(res.data));
            return Promise.resolve(res.data as DiningTableProps[]);
        }).catch(err => {
            console.log(err);
        })
    }

    const toPayload = (payload: DiningTableProps) => ({...filterObj(["createdAt", "updatedAt", "__v", "_id", "currentOrder"], {...payload}), seats: Number(payload.seats)});

    const createTable = async (payload: DiningTableProps) => {
        return await postOne(ApiEndpoints.table, toPayload(payload)).then(res => {
            alertSuccess(res.message ?? "alert.success.created");
            return getAllTables();
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const updateTable = async (payload: DiningTableProps) => {
        return await updateOne(`${ApiEndpoints.table}/${payload._id}`, toPayload(payload)).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            return getAllTables();
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const deleteTable = async (_id: string) => {
        return await deleteOne(`${ApiEndpoints.table}/${_id}`).then(res => {
            alertSuccess(res?.message ?? "alert.success.deleted");
            return getAllTables();
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    return {tables, tableObj, onSetTableObj, getAllTables, createTable, updateTable, deleteTable}
}
