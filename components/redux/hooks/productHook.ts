import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {ProductProps} from "@/components/types/product";
import {setProducts, setProductObj, setProductOptions} from "@redux/reducers/productSlice";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {ObjectList} from "@/components/types/object-list";
import {useAlert} from "@/lib/sweetalert";
import {filterObj} from "@utils/dataHelper";
import {VariantProps} from "@/components/types/variant";

export const useProduct = () => {
    const {products, productObj, productOptions} = useAppSelector(state => state.product);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, deleteOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetProducts = (payload: ObjectList<ProductProps>) => dispatch(setProducts(payload));
    const onSetProductObj = (obj: ProductProps) => dispatch(setProductObj(obj));

    const getAllProducts = async (params = {}) => {
        await getAll(ApiEndpoints.product, params).then(res => {
            if (res?.meta) {
                const data: ObjectList<ProductProps> = {data: res.data, meta: res.meta};
                onSetProducts(data);
                dispatch(setProductOptions(res.data));
            }
        }).catch(err => {
            console.log(err);
        })
    }

    const getProductDetail = async (_id: string, showAlertError: boolean = true) => {
        return await getOne(`${ApiEndpoints.product}/${_id}`).then(res => {
            const data = {...res.data};
            if (data?.category?._id)
                data["categoryId"] = data.category._id
            return Promise.resolve(data);
        }).catch(err => {
            const {message} = err;
            if (showAlertError)
                alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const createProduct = async (payload: ProductProps & {variants: VariantProps[]}) => {
        return await postOne(ApiEndpoints.product, payload).then(res => {
            const data = res.data;
            const value = {...products, data: [data, ...(products.data ?? [])]};
            onSetProducts(value);
            alertSuccess(res.message ?? "alert.success.created");
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const importProducts = async (formData: FormData) => {
        return await postOne(ApiEndpoints.productImport, formData, {headers: {"Content-Type": "multipart/form-data"}}).then(res => {
            const importedProducts = Array.isArray(res.data?.products) ? res.data.products : [];
            const value = {...products, data: [...importedProducts, ...(products.data ?? [])]};
            onSetProducts(value);
            alertSuccess(res.message ?? "Products imported successfully");
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateProduct = async (payload: ProductProps) => {
        const {_id, ...values} = payload;
        const filteredPayload = filterObj(["createdAt", "updatedAt", "__v"], values);

        return await updateOne(`${ApiEndpoints.product}/${_id}`, filteredPayload).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const deleteProduct = async (_id: string) => {
        await deleteOne(`${ApiEndpoints.product}/${_id}`).then((res) => {
            alertSuccess(res.message ?? "alert.success.deleted");
            const data = products.data.filter(item => item._id !== _id);
            const value = {...products, data};
            onSetProducts(value);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const getProductVariants = async (productId: string) => {
        return await getAll(`${ApiEndpoints.product}/${productId}/variants`, {size: 100}).then(res => {
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const updateProductVariant = async (productId: string, payload: VariantProps) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const {_id, __v, ...values} = payload;

        return await updateOne(`${ApiEndpoints.product}/${productId}/variants/${_id}`, values).then(res => {
            alertSuccess(res.message ?? "alert.success.updated");
            return Promise.resolve(res.data);
        }).catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    const deleteVariant = async (productId: string, variantId: string) => {
        return await deleteOne(`${ApiEndpoints.product}/${productId}/variants/${variantId}`).then().catch(err => {
            const {message} = err;
            alertError(message || "alert.error.internalServer")
            return Promise.reject(message);
        })
    }

    return {
        products,
        productObj,
        productOptions,
        onSetProductObj,
        getAllProducts,
        getProductDetail,
        createProduct,
        importProducts,
        updateProduct,
        deleteProduct,
        getProductVariants,
        updateProductVariant,
        deleteVariant
    }
}
