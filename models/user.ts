import mongoose from "mongoose";
import {RoleEnum} from "@/components/types/enums/role.enum";

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Name is required']
    },
    username: {
        type: String,
        trim: true,
        required: [true, 'Username is required'],
        unique: true,
        match: [/^[A-Za-z0-9]+$/, 'Username can only contains letters and numbers'],
        minLength: 3
    },
    role: {
        type: String,
        required: [true, 'Role is required'],
        enum: {
            values: [RoleEnum.ADMIN, RoleEnum.USER],
            message: 'Invalid role'
        }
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
    password: {
        type: String,
        required: [true, 'Password is required']
    },
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    selectPopulatedPaths: true
})

UserSchema.index({phone: 1}, {
    unique: true,
    partialFilterExpression: {
        phone: {$type: "string", $gt: ""}
    }
})
UserSchema.index({email: 1}, {
    unique: true,
    partialFilterExpression: {
        email: {$type: "string", $gt: ""}
    }
})

export default mongoose.models.User || mongoose.model("User", UserSchema);