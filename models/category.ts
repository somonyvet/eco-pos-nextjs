import mongoose from "mongoose";
import Product from "@/models/product";

const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, "Category name is required"],
        unique: true
    },
    description: {
        type: String,
        trim: true,
        default: ""
    },
    status: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    selectPopulatedPaths: true
})

CategorySchema.pre("findOneAndDelete", async function () {
    const count = await Product.countDocuments({category: this.getQuery()._id});

    if (count)
        throw new Error("Category is in use");
})

export default mongoose.models.Category || mongoose.model("Category", CategorySchema);