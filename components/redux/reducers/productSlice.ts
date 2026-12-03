import {createSlice} from "@reduxjs/toolkit";
import {ProductProps, InitialProduct} from "@/components/types/product";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";
import {SelectProps} from "@/components/types/select";

interface InitialProps {
    products: ObjectList<ProductProps>;
    productObj: ProductProps;
    productOptions: SelectProps[];
}

const initialState: InitialProps = {
    products: InitialObjectList,
    productObj: InitialProduct,
    productOptions: []
}

export const productSlice = createSlice({
    name: "product",
    initialState,
    reducers: {
        setProducts: (state, action) => {
            state.products = action.payload;
        },
        setProductObj: (state, action) => {
            state.productObj = action.payload;
        },
        setProductOptions: (state, action) => {
            state.productOptions = action.payload.map((sup: ProductProps) => {
                return {label: sup.name, value: sup._id};
            })
        }
    }
})

export const {setProducts, setProductObj, setProductOptions} = productSlice.actions;
export default productSlice.reducer;