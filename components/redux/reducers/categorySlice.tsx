import {createSlice} from "@reduxjs/toolkit";
import {CategoryProps, InitialCategory} from "@/components/types/category";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";

interface InitialProps {
    categories: ObjectList<CategoryProps>;
    categoryObj: CategoryProps;
}

const initialState: InitialProps = {
    categories: InitialObjectList,
    categoryObj: InitialCategory
}

export const categorySlice = createSlice({
    name: "category",
    initialState,
    reducers: {
        setCategories: (state, action) => {
            state.categories = action.payload;
        },
        setCategoryObj: (state, action) => {
            state.categoryObj = action.payload;
        }
    }
})

export const {setCategories, setCategoryObj} = categorySlice.actions;
export default categorySlice.reducer;