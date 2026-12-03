import {createSlice} from "@reduxjs/toolkit";
import {InitialSupplier, SupplierProps} from "@/components/types/supplier";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";

interface InitialProps {
    suppliers: ObjectList<SupplierProps>;
    supplierObj: SupplierProps;
}

const initialState: InitialProps = {
    suppliers: InitialObjectList,
    supplierObj: InitialSupplier
}

export const supplierSlice = createSlice({
    name: "supplier",
    initialState,
    reducers: {
        setSuppliers: (state, action) => {
            state.suppliers = action.payload;
        },
        setSupplierObj: (state, action) => {
            state.supplierObj = action.payload;
        }
    }
})

export const {setSuppliers, setSupplierObj} = supplierSlice.actions;
export default supplierSlice.reducer;