import {createSlice} from "@reduxjs/toolkit";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";
import {InitialOrder, InitialSalesSummary, OrderProps, SalesSummaryProps} from "@/components/types/order";

interface InitialProps {
    orders: ObjectList<OrderProps>;
    orderObj: OrderProps;
    salesSummary: SalesSummaryProps;
}

const initialState: InitialProps = {
    orders: InitialObjectList,
    orderObj: InitialOrder,
    salesSummary: InitialSalesSummary
}

export const orderSlice = createSlice({
    name: "order",
    initialState,
    reducers: {
        setOrders: (state, action) => {
            state.orders = action.payload;
        },
        setOrderObj: (state, action) => {
            state.orderObj = action.payload;
        },
        setSalesSummary: (state, action) => {
            state.salesSummary = action.payload;
        }
    }
})

export const {setOrders, setOrderObj, setSalesSummary} = orderSlice.actions;
export default orderSlice.reducer;
