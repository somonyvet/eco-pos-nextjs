import {createSlice} from "@reduxjs/toolkit";
import {ExportProps, InitialExport} from "@/components/types/export";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";

interface InitialProps {
    exports: ObjectList<ExportProps>;
    exportObj: ExportProps;
}

const initialState: InitialProps = {
    exports: InitialObjectList,
    exportObj: InitialExport,
}

export const exportSlice = createSlice({
    name: "export",
    initialState,
    reducers: {
        setExports: (state, action) => {
            state.exports = action.payload;
        },
        setExportObj: (state, action) => {
            state.exportObj = action.payload;
        }
    }
})

export const {setExports, setExportObj} = exportSlice.actions;
export default exportSlice.reducer;