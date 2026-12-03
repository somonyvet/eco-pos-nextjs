import mongoose, {Schema} from "mongoose";
import "./category";

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, "Product name is required"]
    },
    // barcode: {
    //     type: String,
    //     trim: true,
    //     sparse: true,
    //     default: ""
    // },
    category: {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: [true, "Category is required"]
    },
    manufacturer: {
        type: String,
        trim: true,
        default: ""
    },
    image: {
        type: String,
        default: ""
    },
    status: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
})

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);