import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {CategoryProps} from "@/components/types/category";
import {setCategories, setCategoryObj} from "@redux/reducers/categorySlice";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";

export const useCategory = () => {
    const {categories, categoryObj} = useAppSelector(state => state.category);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, deleteOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetCategories = (payload: ObjectList<CategoryProps>) => dispatch(setCategories(payload));
    const onSetCategoryObj = (obj: CategoryProps) => dispatch(setCategoryObj(obj));

    const getAllCategories = async (params: Record<string, any> = {}) => {
        return await getAll(ApiEndpoints.category, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<CategoryProps> = {data: res.data, meta: res.meta};
                onSetCategories(data);
            } else {
                if (params?.fetchAll === true) {
                    const options = res.data.map((item: CategoryProps) => ({label: item.name, value: item._id}));
                    return Promise.resolve(options);
                }
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getCategoryById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.category}/${_id}`).then(res => {
           onSetCategoryObj(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const createCategory = async (payload: CategoryProps) => {
        return await postOne(ApiEndpoints.category, payload).then(res => {
            const data = res.data;
            const value = {...categories, data: [data, ...categories.data]};
            onSetCategories(value);
            alertSuccess(res.message ?? "alert.success.created");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateCategory = async (payload: CategoryProps) => {
        const {_id, ...values} = payload;
        const filteredPayload = filterObj(["createdAt", "updatedAt", "__v"], values);

        await updateOne(`${ApiEndpoints.category}/${_id}`, filteredPayload).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            const data = categories.data.map(item => {
                if (item._id === _id)
                    return res.data;

                return item;
            })
            const value = {...categories, data};
            onSetCategories(value);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const deleteCategory = async (_id: string) => {
        await deleteOne(`${ApiEndpoints.category}/${_id}`).then((res) => {
            alertSuccess(res.message ?? "alert.success.deleted");
            const data = categories.data.filter(item => item._id !== _id);
            const value = {...categories, data};
            onSetCategories(value);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {categories, categoryObj, onSetCategoryObj, getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory}
}