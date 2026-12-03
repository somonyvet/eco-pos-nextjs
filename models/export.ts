import mongoose from "mongoose";
import PriceSchema from "@/models/price";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {StatusEnum} from "@/components/types/enums/status.enum";

const ExportShema = new mongoose.Schema({
    exportNo: {
        type: String,
        unique: true,
        required: [true, "Export number is required"]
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
    items: {
        type: [
            {
                variant: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Variant",
                    required: [true, "Variant is required"]
                },
                exportUnit: {
                    type: String,
                    required: [true, "Export unit is required"]
                },
                exportQty: {
                    type: Number,
                    required: [true, "Export quantity is required"]
                },
                baseQty: {
                    type: Number,
                    required: [true, "Base quantity is required"]
                },
                sellingPrice: {
                    type: PriceSchema,
                    required: [true, "Selling price is required"]
                },
                totalPrice: {
                    type: {
                        currency: {
                            type: String,
                            enum: {
                                values: [CurrencyEnum.USD, CurrencyEnum.KHR],
                                message: "Invalid currency"
                            },
                            required: [true, "currency is required"]
                        },
                        price: {
                            type: Number,
                            required: [true, "Price value is required"],
                            validate: {
                                validator: (value: number) => value > 0,
                                message: "Price value must be greater than 0"
                            }
                        }
                    },
                    required: [true, "Total price is required"]
                },
                allocations: {
                    type: [
                        {
                            batch: {
                                type: mongoose.Schema.Types.ObjectId,
                                ref: "Batch",
                                required: [true, "Batch is required"]
                            },
                            deductedQty: {
                                type: Number,
                                required: [true, "Deducted quantity is required"]
                            }
                        }
                    ],
                    required: [true, "Allocations is required"]
                }
            }
        ]
    },
    customer: {
        type: String,
        trim: true,
        default: ""
    },
    exportDate: {
        type: String,
        required: [true, "Export date is required"]
    },
    note: {
        type: String,
        trim: true,
        default: ""
    },
    status: {
        type: String,
        enum: {
            values: [StatusEnum.DRAFT, StatusEnum.CONFIRMED, StatusEnum.REJECTED],
            message: "Invalid status"
        },
        required: [true, "Status is required"],
        default: StatusEnum.DRAFT
    }
}, {
    timestamps: true,
    selectPopulatedPaths: true
})

export default mongoose.models.Export || mongoose.model("Export", ExportShema);