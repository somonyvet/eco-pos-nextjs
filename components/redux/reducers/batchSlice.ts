import {createSlice} from "@reduxjs/toolkit";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";
import {BatchProps, InitialBatch} from "@/components/types/batch";

interface InitialProps {
    batches: ObjectList<BatchProps>;
    batchObj: BatchProps;
}

const initialState: InitialProps = {
    batches: InitialObjectList,
    batchObj: InitialBatch,
}

export const batchSlice = createSlice({
    name: "batch",
    initialState,
    reducers: {
        setBatches: (state, action) => {
            state.batches = action.payload;
        },
        setBatchObj: (state, action) => {
            state.batchObj = action.payload;
        }
    }
})

export const {setBatches, setBatchObj} = batchSlice.actions;
export default batchSlice.reducer;