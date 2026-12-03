import {createSlice} from "@reduxjs/toolkit";
import {InitialObjectList, ObjectList} from "@/components/types/object-list";
import {InitialUnit, UnitProps} from "@/components/types/unit";

interface InitialProps {
    units: ObjectList<UnitProps>;
    unitObj: UnitProps;
}

const initialState: InitialProps = {
    units: InitialObjectList,
    unitObj: InitialUnit
}

export const unitSlice = createSlice({
    name: "unit",
    initialState,
    reducers: {
        setUnits: (state, action) => {
            state.units = action.payload;
        },
        setUnitObj: (state, action) => {
            state.unitObj = action.payload;
        }
    }
})

export const {setUnits, setUnitObj} = unitSlice.actions;
export default unitSlice.reducer;
