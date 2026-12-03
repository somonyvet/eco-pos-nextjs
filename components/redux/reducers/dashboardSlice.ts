import {createSlice} from "@reduxjs/toolkit";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";
import {ImportProps} from "@/components/types/import";
import {ExportProps} from "@/components/types/export";
import {BatchProps} from "@/components/types/batch";

interface InitialProps {
    overview: {
        totalCategories: number;
        totalSuppliers: number;
        totalProducts: number;
        totalBatches: number;
    },
    imports: ObjectList<ImportProps>;
    exports: ObjectList<ExportProps>;
    alert: {
        lowStock: ObjectList<BatchProps>;
        expiring: ObjectList<BatchProps>;
    };
}

const initialState: InitialProps = {
    overview: {
        totalCategories: 0,
        totalSuppliers: 0,
        totalProducts: 0,
        totalBatches: 0
    },
    imports: InitialObjectList,
    exports: InitialObjectList,
    alert: {
        lowStock: InitialObjectList,
        expiring: InitialObjectList
    }
}

export const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        setOverview: (state, action) => {
            state.overview = action.payload;
        },
        setDashboardImports: (state, action) => {
            state.imports = action.payload;
        },
        setDashboardExports: (state, action) => {
            state.exports = action.payload;
        },
        setDashboardLowStock: (state, action)  => {
            state.alert.lowStock = action.payload;
        },
        setDashboardExpiring: (state, action)  => {
            state.alert.expiring = action.payload;
        }
    }
})

export const {setOverview, setDashboardImports, setDashboardExports, setDashboardLowStock, setDashboardExpiring} = dashboardSlice.actions;
export default dashboardSlice.reducer;