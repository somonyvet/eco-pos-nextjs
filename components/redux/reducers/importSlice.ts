import {createSlice} from "@reduxjs/toolkit";
import {ImportProps, InitialImport} from "@/components/types/import";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";

interface InitialProps {
    imports: ObjectList<ImportProps>;
    importObj: ImportProps;
}

const initialState: InitialProps = {
    imports: InitialObjectList,
    importObj: InitialImport,
}

export const importSlice = createSlice({
    name: "import",
    initialState,
    reducers: {
        setImports: (state, action) => {
            state.imports = action.payload;
        },
        setImportObj: (state, action) => {
            state.importObj = action.payload;
        }
    }
})

export const {setImports, setImportObj} = importSlice.actions;
export default importSlice.reducer;