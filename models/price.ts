import mongoose from "mongoose";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";

const PriceSchema = new mongoose.Schema({
    unitName: {
        type: String,
        trim: true,
        required: [true, "Price unit name is required"]
    },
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
}, {
    _id: false
})

export default PriceSchema;