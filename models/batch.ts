import mongoose from "mongoose";
import {SellingPriceProps} from "@/components/types/import";
import PriceSchema from "@/models/price";

const BatchSchema = new mongoose.Schema({
    importNo: {
        type: String,
        required: [true, "Import number is required"]
    },
    importDate: {
        type: String,
        required: [true, "Import date is required"]
    },
    supplier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Supplier",
        default: null
    },
    variant: {
        type: mongoose.Types.ObjectId,
        ref: "Variant",
        required: [true, "Variant is required"]
    },
    batchNumber: {
        type: String,
        required: [true, "Batch number is required"]
    },
    expiryDate: {
        type: String,
        required: [true, "Expiry date is required"]
    },
    exchangeRate: {
        type: Number,
        required: [true, "Exchange rate is required"],
        min: [1, "Exchange rate must be greater than 0"],
        default: 4000
    },
    baseUnit: {
        type: {
            name: {
                type: String,
                required: true
            },
            value: {
                type: Number,
                required: true
            }
        },
        required: [true, "Base unit is required"]
    },
    qtyBase: {
        type: Number,
        required: [true, "Quantity base is required"]
    },
    lowStockThreshold: {
        type: Number,
        default: null
    },
    // baseUnitCurrency: {
    //     type: String,
    //     enum: {
    //         values: [CurrencyEnum.USD, CurrencyEnum.KHR],
    //         message: "Invalid currency"
    //     },
    //     required: [true, "currency is required"]
    // },
    // costPerBaseUnit: {
    //     type: Number,
    //     required: [true, "Cost per base unit is required"]
    // },
    sellingPrices: {
        type: [PriceSchema],
        required: [true, "Selling prices is required"],
        validate: {
            validator: (values: Array<SellingPriceProps>) => values.length > 0,
            message: "At least one selling price is required"
        }
    },
    status: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    selectPopulatedPaths: true
})

BatchSchema.index({variant: 1, batchNumber: 1, expiryDate: 1}, {
    unique: true,
    name: "variant_1_batchNumber_1_expiryDate_1"
})

// BatchSchema.pre("save", async function() {
//     const variantObj = await Variant.findById(this.variant).lean();
//     this.lowStockThreshold = variantObj.lowStockThreshold;
// })

export default mongoose.models.Batch || mongoose.model("Batch", BatchSchema);
