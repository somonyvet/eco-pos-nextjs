import mongoose, {Schema} from "mongoose";
import "./product";

const UnitSchema = new Schema({
    name: {
        type: String,
        trim: true,
        required: [true, "Unit name is required"]
    },
    value: {
        type: Number,
        required: [true, "Unit value is required"],
        validate: {
            validator: (value: number) => value > 0 && Number.isInteger(value),
            message: "Unit value must be integer and greater than 0"
        }
    },
    compareUnit: {
        type: String,
        trim: true,
        required: [true, "Compare unit is required"]
    }
}, {
    _id: false
})

const VariantSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: [true, "Product is required"]
    },
    name: {
        type: String,
        trim: true,
        required: [true, "Name is required"]
    },
    barcode: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        trim: true,
        default: ""
    },
    // image: {
    //     type: String,
    //     default: null
    // },
    baseUnit: {
        type: String,
        trim: true,
        required: [true, "Base unit is required"]
    },
    lowStockThreshold: {
        type: Number,
        default: null
    },
    units: {
        type: [UnitSchema],
        required: [true, "Unit is required"],
        validate: {
            validator: (values: Array<any>) => Array.isArray(values) && values.length > 0,
            message: "At least one unit is required"
        }
    }
}, {
    selectPopulatedPaths: true
})

VariantSchema.index({barcode: 1}, {
    unique: true,
    partialFilterExpression: {
        barcode: {$type: "string", $gt: ""}
    }
})

export default mongoose.models.Variant || mongoose.model("Variant", VariantSchema);
