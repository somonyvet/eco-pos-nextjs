import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";
import {MenuItemProps} from "@/components/types/menu-item";
import {setMenuItemObj, setMenuItems} from "@redux/reducers/menuItemSlice";

export const useMenuItem = () => {
    const {menuItems, menuItemObj} = useAppSelector(state => state.menuItem);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, deleteOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetMenuItems = (payload: ObjectList<MenuItemProps>) => dispatch(setMenuItems(payload));
    const onSetMenuItemObj = (obj: MenuItemProps) => dispatch(setMenuItemObj(obj));

    const getAllMenuItems = async (params: Record<string, any> = {}) => {
        return await getAll(ApiEndpoints.menuItem, params).then(res => {
            const data: ObjectList<MenuItemProps> = {data: res.data, meta: res.meta ?? menuItems.meta};
            onSetMenuItems(data);
            return Promise.resolve(res.data as MenuItemProps[]);
        }).catch(err => {
            console.log(err);
        })
    }

    const getMenuItemById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.menuItem}/${_id}`).then(res => {
            const data = res.data as MenuItemProps;
            const category = data.category;
            onSetMenuItemObj({...data, categoryId: typeof category === "object" ? category?._id : category});
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const toPayload = (payload: MenuItemProps) => {
        const {categoryId, ...values} = payload;
        return {...filterObj(["createdAt", "updatedAt", "__v", "_id"], values), category: categoryId, price: Number(values.price)};
    }

    const createMenuItem = async (payload: MenuItemProps) => {
        return await postOne(ApiEndpoints.menuItem, toPayload(payload)).then(res => {
            onSetMenuItems({...menuItems, data: [res.data, ...menuItems.data]});
            alertSuccess(res.message ?? "alert.success.created");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const updateMenuItem = async (payload: MenuItemProps) => {
        return await updateOne(`${ApiEndpoints.menuItem}/${payload._id}`, toPayload(payload)).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            const data = menuItems.data.map(item => item._id === payload._id ? res.data : item);
            onSetMenuItems({...menuItems, data});
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    const deleteMenuItem = async (_id: string) => {
        await deleteOne(`${ApiEndpoints.menuItem}/${_id}`).then(res => {
            alertSuccess(res?.message ?? "alert.success.deleted");
            onSetMenuItems({...menuItems, data: menuItems.data.filter(item => item._id !== _id)});
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer");
            return Promise.reject(message);
        })
    }

    return {menuItems, menuItemObj, onSetMenuItemObj, getAllMenuItems, getMenuItemById, createMenuItem, updateMenuItem, deleteMenuItem}
}
