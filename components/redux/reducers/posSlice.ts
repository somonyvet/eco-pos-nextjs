import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {OrderItemProps} from "@/components/types/order";
import {OrderTypeEnum} from "@/components/types/enums/pos.enum";

// The cart on the POS screen. Kept in redux so it survives moving
// between the Tables page and the POS page.
interface InitialProps {
    items: OrderItemProps[];
    type: OrderTypeEnum;
    tableId: string;
    orderId: string;
    orderNo: string;
    discount: number;
    note: string;
    // updatedAt of the tab when it was loaded, so QR orders that arrive meanwhile are kept
    baseUpdatedAt: string;
}

export const InitialCart: InitialProps = {
    items: [],
    type: OrderTypeEnum.TAKEAWAY,
    tableId: "",
    orderId: "",
    orderNo: "",
    discount: 0,
    note: "",
    baseUpdatedAt: ""
}

export const posSlice = createSlice({
    name: "pos",
    initialState: InitialCart,
    reducers: {
        addCartItem: (state, action: PayloadAction<OrderItemProps>) => {
            const existing = state.items.find(item => item.key === action.payload.key);
            if (existing)
                existing.qty += action.payload.qty;
            else
                state.items.push(action.payload);
        },
        setCartItemQty: (state, action: PayloadAction<{key: string; qty: number}>) => {
            const {key, qty} = action.payload;
            state.items = qty <= 0
                ? state.items.filter(item => item.key !== key)
                : state.items.map(item => item.key === key ? {...item, qty} : item);
        },
        setCartField: (state, action: PayloadAction<Partial<InitialProps>>) => {
            return {...state, ...action.payload};
        },
        resetCart: (state, action: PayloadAction<Partial<InitialProps> | undefined>) => {
            return {...InitialCart, type: state.type, ...(action.payload ?? {})};
        }
    }
})

export const {addCartItem, setCartItemQty, setCartField, resetCart} = posSlice.actions;
export default posSlice.reducer;
