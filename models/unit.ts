import mongoose from "mongoose";

const UnitSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Unit name is required"],
        unique: true
    }
}, {
    timestamps: true
})

export default mongoose.models.Unit || mongoose.model("Unit", UnitSchema);