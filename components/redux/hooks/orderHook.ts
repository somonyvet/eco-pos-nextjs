import axios from "axios";
import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {ApiResponseProps} from "@/components/types/api-response";
import {useCrud} from "@utils/crudHelper";
import {ApiEndpoints} from "@constants/api-endpoints";
import {useAlert} from "@/lib/sweetalert";
import {ObjectList} from "@/components/types/object-list";
import {OrderProps, PaymentProps, QrEventProps} from "@/components/types/order";
import {setOrderObj, setOrders, setSalesSummary} from "@redux/reducers/orderSlice";

export const useOrder = () => {
    const {orders, orderObj, salesSummary} = useAppSelector(state => state.order);
    const dispatch = useAppDispatch();
    const {getAll, getOne, postOne, updateOne, patchOne} = useCrud();
    const {alertSuccess, alertError} = useAlert();

    const onSetOrderObj = (obj: OrderProps) => dispatch(setOrderObj(obj));

    const onError = (err: any) => {
        const message = err?.message;
        alertError(message || "alert.error.internalServer");
        return Promise.reject(message);
    }

    const getAllOrders = async (params: Record<string, any> = {}) => {
        return await getAll(ApiEndpoints.order, params).then(res => {
            const data: ObjectList<OrderProps> = {data: res.data, meta: res.meta ?? orders.meta};
            dispatch(setOrders(data));
        }).catch(err => {
            console.log(err);
        })
    }

    const getOrderById = async (_id: string) => {
        return await getOne(`${ApiEndpoints.order}/${_id}`).then(res => {
            onSetOrderObj(res.data);
            return Promise.resolve(res.data as OrderProps);
        }).catch(onError)
    }

    const createOrder = async (payload: OrderProps) => {
        return await postOne(ApiEndpoints.order, payload).then(res => {
            return Promise.resolve(res.data as OrderProps);
        }).catch(onError)
    }

    const updateOrder = async (_id: string, payload: Partial<OrderProps>) => {
        return await updateOne(`${ApiEndpoints.order}/${_id}`, payload).then(res => {
            return Promise.resolve(res.data as OrderProps);
        }).catch(onError)
    }

    // expectedTotal: the total the cashier saw; the API refuses if the order changed meanwhile
    const payOrder = async (_id: string, payment: PaymentProps, expectedTotal?: number) => {
        return await patchOne(`${ApiEndpoints.order}/${_id}/pay`, {payment, expectedTotal}).then(res => {
            alertSuccess(res.message ?? "pos.alert.paid");
            return Promise.resolve(res.data as OrderProps);
        }).catch(onError)
    }

    const cancelOrder = async (_id: string) => {
        return await patchOne(`${ApiEndpoints.order}/${_id}/cancel`).then(res => {
            alertSuccess(res.message ?? "pos.alert.cancelled");
            return Promise.resolve(res.data as OrderProps);
        }).catch(onError)
    }

    const getSalesSummary = async (date: string) => {
        return await getAll(ApiEndpoints.dashboard.sales, {date}).then(res => {
            dispatch(setSalesSummary(res.data));
        }).catch(err => {
            console.log(err);
        })
    }

    // Staff looked at the QR items on this tab
    const markOrderSeen = async (_id: string) => {
        return await patchOne(`${ApiEndpoints.order}/${_id}/seen`).then(res => res.data as OrderProps).catch(() => null)
    }

    // QR orders sent by customers after "after" (ISO time).
    // Plain axios (not useCrud) so background polling does not show the loading screen.
    const getQrFeed = async (after: string) => {
        const res = await axios.get(`${ApiEndpoints.order}/qr-feed`, {params: {after}}) as unknown as ApiResponseProps;
        return {events: (res?.data ?? []) as QrEventProps[], now: (res?.meta as any)?.now as string};
    }

    return {orders, orderObj, salesSummary, onSetOrderObj, getAllOrders, getOrderById, createOrder, updateOrder, payOrder, cancelOrder, getSalesSummary, markOrderSeen, getQrFeed}
}
