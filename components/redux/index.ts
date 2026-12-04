import {configureStore} from "@reduxjs/toolkit";
import loadingSlice from "@redux/reducers/loadingSlice";
import categorySlice from "@redux/reducers/categorySlice";
import authSlice from "@redux/reducers/authSlice";
import supplierSlice from "@redux/reducers/supplierSlice";
import productSlice from "@redux/reducers/productSlice";
import importSlice from "@redux/reducers/importSlice";
import batchSlice from "@redux/reducers/batchSlice";
import exportSlice from "@redux/reducers/exportSlice";
import dashboardSlice from "@redux/reducers/dashboardSlice";
import unitSlice from "@redux/reducers/unitSlice";
import menuItemSlice from "@redux/reducers/menuItemSlice";
import tableSlice from "@redux/reducers/tableSlice";
import orderSlice from "@redux/reducers/orderSlice";
import posSlice from "@redux/reducers/posSlice";

export const makeStore = () => {
    return configureStore({
        reducer: {
            loading: loadingSlice,
            auth: authSlice,
            dashboard: dashboardSlice,
            category: categorySlice,
            unit: unitSlice,
            supplier: supplierSlice,
            product: productSlice,
            import: importSlice,
            batch: batchSlice,
            export: exportSlice,
            // POS
            menuItem: menuItemSlice,
            table: tableSlice,
            order: orderSlice,
            pos: posSlice
        }
    })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
