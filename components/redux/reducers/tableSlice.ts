import {createSlice} from "@reduxjs/toolkit";
import {DiningTableProps, InitialDiningTable} from "@/components/types/dining-table";

interface InitialProps {
    tables: DiningTableProps[];
    tableObj: DiningTableProps;
}

const initialState: InitialProps = {
    tables: [],
    tableObj: InitialDiningTable
}

export const tableSlice = createSlice({
    name: "table",
    initialState,
    reducers: {
        setTables: (state, action) => {
            state.tables = action.payload;
        },
        setTableObj: (state, action) => {
            state.tableObj = action.payload;
        }
    }
})

export const {setTables, setTableObj} = tableSlice.actions;
export default tableSlice.reducer;
