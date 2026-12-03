import mongoose from "mongoose";
import {StatusEnum} from "@/components/types/enums/status.enum";
import {SellingPriceProps} from "@/components/types/import";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import PriceSchema from "@/models/price";
import "./supplier";

const TotalSchema = new mongoose.Schema({
    total: {
        type: Number,
        required: true,
    },
    currency: {
        type: String,
        enum: {
            values: [CurrencyEnum.USD, CurrencyEnum.KHR],
            message: "Invalid currency"
        }
    }
}, {
    _id: false
})

const ItemSchema = new mongoose.Schema({
    variant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Variant",
        required: [true, "Variant is required"]
    },
    batchNumber: {
        type: String,
        default: ""
    },
    expiryDate: {
        type: String,
        required: [true, "Expiry date is required"]
    },
    importUnit: {
        type: String,
        required: [true, "Import unit is required"]
    },
    importQty: {
        type: Number,
        required: [true, "Import quantity is required"]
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
    importUnitCurrency: {
        type: String,
        enum: {
            values: [CurrencyEnum.USD, CurrencyEnum.KHR],
            message: "Invalid currency"
        },
        required: [true, "currency is required"]
    },
    costPerImportUnit: {
        type: Number,
        required: [true, "Cost per import unit is required"]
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
    totalCost: {
        type: TotalSchema,
        required: [true, "Total cost is required"]
    },
    sellingPrices: {
        type: [PriceSchema],
        required: [true, "Selling prices is required"],
        validate: {
            validator: (values: Array<SellingPriceProps>) => values.length > 0,
            message: "At least one selling price is required"
        }
    },
    batchId: {
        type: String,
        default: ""
    }
}, {
    _id: false
})

ItemSchema.index({batchId: 1}, {
    unique: true,
    partialFilterExpression: {
        batchId: {$type: "string", $gt: ""}
    }
})

const ImportSchema = new mongoose.Schema({
    supplier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Supplier",
        default: null
    },
    importNo: {
        type: String,
        unique: true,
        required: [true, "Import number is required"]
    },
    importDate: {
        type: String,
        required: [true, "Import date is required"]
    },
    exchangeRate: {
        type: Number,
        required: [true, "Exchange rate is required"],
        min: [1, "Exchange rate must be greater than 0"],
        default: 4000
    },
    items: {
        type: [ItemSchema],
        validate: {
            validator: (values: Array<any>) => values.length > 0,
            message: "At least one item is required"
        }
    },
    totalAmount: {
        type: {
            usd: {
                type: Number,
                required: true
            },
            khr: {
                type: Number,
                required: true
            }
        },
        required: [true, "Total amount is required"]
    },
    note: {
        type: String,
        trim: true,
        default: ""
    },
    status: {
        type: String,
        enum: {
            values: [StatusEnum.DRAFT, StatusEnum.CONFIRMED, StatusEnum.CANCELLED, StatusEnum.REJECTED],
            message: "Invalid status"
        },
        required: [true, "Status is required"],
        default: StatusEnum.DRAFT
    }
}, {
    timestamps: true,
    selectPopulatedPaths: true
})

export default mongoose.models.Import || mongoose.model("Import", ImportSchema);
