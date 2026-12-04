import {createSlice} from "@reduxjs/toolkit";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";
import {InitialMenuItem, MenuItemProps} from "@/components/types/menu-item";

interface InitialProps {
    menuItems: ObjectList<MenuItemProps>;
    menuItemObj: MenuItemProps;
}

const initialState: InitialProps = {
    menuItems: InitialObjectList,
    menuItemObj: InitialMenuItem
}

export const menuItemSlice = createSlice({
    name: "menuItem",
    initialState,
    reducers: {
        setMenuItems: (state, action) => {
            state.menuItems = action.payload;
        },
        setMenuItemObj: (state, action) => {
            state.menuItemObj = action.payload;
        }
    }
})

export const {setMenuItems, setMenuItemObj} = menuItemSlice.actions;
export default menuItemSlice.reducer;
