import mongoose from "mongoose";

const SupplierSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Name is required']
    },
    email: {
        type: String,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'],
        default: ""
    },
    phone: {
        type: String,
        match: [/^0[1-9][0-9]{7,8}/, 'Invalid phone number'],
        default: ""
    },
    address: {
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
    selectPopulatedPath: true
})

SupplierSchema.index({phone: 1}, {
    unique: true,
    partialFilterExpression: {
        phone: {$type: "string", $gt: ""}
    }
})
SupplierSchema.index({email: 1}, {
    unique: true,
    partialFilterExpression: {
        email: {$type: "string", $gt: ""}
    }
})

export default mongoose.models.Supplier || mongoose.model("Supplier", SupplierSchema);