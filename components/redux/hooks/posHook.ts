import {useAppDispatch, useAppSelector} from "@/lib/hooks";
import {addCartItem, resetCart, setCartField, setCartItemQty} from "@redux/reducers/posSlice";
import {MenuItemProps} from "@/components/types/menu-item";
import {OrderItemProps, OrderProps, PaymentProps} from "@/components/types/order";
import {OrderStatusEnum, OrderTypeEnum} from "@/components/types/enums/pos.enum";
import {useOrder} from "@redux/hooks/orderHook";
import {useAlert} from "@/lib/sweetalert";

export interface ItemOptions {
    size?: string;
    sugar?: string;
    ice?: string;
    note?: string;
    qty?: number;
}

export const getItemPrice = (item: MenuItemProps, size?: string) =>
    item.sizes?.find(s => s.name === size)?.price ?? Number(item.price);

export const getCartTotals = (items: OrderItemProps[], discount: number = 0) => {
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const total = Math.max(0, subtotal - Number(discount || 0));
    const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

    return {subtotal: Number(subtotal.toFixed(2)), total: Number(total.toFixed(2)), itemCount};
}

export const usePos = () => {
    const cart = useAppSelector(state => state.pos);
    const dispatch = useAppDispatch();
    const {createOrder, updateOrder, payOrder} = useOrder();
    const {alertSuccess, alertError} = useAlert();
    const totals = getCartTotals(cart.items, cart.discount);

    const onAddItem = (item: MenuItemProps, options: ItemOptions = {}) => {
        const {size, sugar, ice, note = "", qty = 1} = options;
        // Same item with the same options is merged into one cart line
        const key = [item._id, size, sugar, ice, note].join("|");

        dispatch(addCartItem({
            key, qty, note, size, sugar, ice,
            menuItem: item._id!,
            name: item.name,
            nameKh: item.nameKh,
            emoji: item.emoji,
            unitPrice: getItemPrice(item, size)
        }));
    }

    const onSetQty = (key: string, qty: number) => dispatch(setCartItemQty({key, qty}));
    const onSetCartField = (payload: Partial<typeof cart>) => dispatch(setCartField(payload));
    const onResetCart = (payload?: Partial<typeof cart>) => dispatch(resetCart(payload));

    // Load an open table tab into the cart, to add more items to it
    const onLoadOrder = (order: OrderProps) => {
        const table = order.table;
        dispatch(resetCart({
            items: order.items,
            type: OrderTypeEnum.DINE_IN,
            tableId: typeof table === "object" ? table?._id ?? "" : table ?? "",
            orderId: order._id ?? "",
            orderNo: order.orderNo ?? "",
            discount: order.discount ?? 0,
            note: order.note ?? "",
            baseUpdatedAt: order.updatedAt ?? ""
        }));
    }

    const toOrderPayload = (): OrderProps => ({
        type: cart.type,
        table: cart.type === OrderTypeEnum.DINE_IN ? cart.tableId : null,
        items: cart.items,
        discount: Number(cart.discount || 0),
        note: cart.note,
        ...(cart.orderId && cart.baseUpdatedAt ? {baseUpdatedAt: cart.baseUpdatedAt} : {})
    })

    // Pub flow: save the cart as an open tab on a table (create or update)
    const onSaveTab = async () => {
        if (cart.type !== OrderTypeEnum.DINE_IN || !cart.tableId) {
            alertError("pos.alert.selectTable");
            return Promise.reject();
        }

        const request = cart.orderId ? updateOrder(cart.orderId, toOrderPayload()) : createOrder(toOrderPayload());
        return request.then(order => {
            alertSuccess(cart.orderId ? "pos.alert.tabUpdated" : "pos.alert.tabOpened");
            onResetCart();
            return order;
        })
    }

    // Café flow (or closing a tab): save, then pay
    const onCheckout = async (payment: PaymentProps) => {
        if (cart.type === OrderTypeEnum.DINE_IN && !cart.tableId) {
            alertError("pos.alert.selectTable");
            return Promise.reject();
        }

        const saved = cart.orderId
            ? await updateOrder(cart.orderId, toOrderPayload())
            : await createOrder(toOrderPayload());

        // The customer ordered more by QR while we were paying: show the new total first
        if (saved.total !== totals.total) {
            onLoadOrder(saved);
            alertError("pos.alert.totalChanged");
            return Promise.reject();
        }

        const paid = saved.status === OrderStatusEnum.PAID ? saved : await payOrder(saved._id!, payment, saved.total);

        onResetCart();
        return paid;
    }

    return {cart, totals, onAddItem, onSetQty, onSetCartField, onResetCart, onLoadOrder, onSaveTab, onCheckout}
}
