import {NextApiResponse} from "next";
import mongoose from "mongoose";
import {responseHelper} from "@/pages/api/utils/responseHelper";

export const validateRequiredFields = (res: NextApiResponse, fields: Record<string, any>) => {
    for (const field in fields) {
        if (fields[field] === '' || fields[field] === undefined)
            return responseHelper(res, {
                status: 400,
                success: false,
                message: `${field} is required`
            })
    }
}

export const validateMongoId = (res: NextApiResponse, _id: string) => {
    if (!mongoose.Types.ObjectId.isValid(_id))
        return responseHelper(res, {
            status: 400,
            success: false,
            message: 'Invalid ID'
        })
}

export const cleanData = (data: Record<string, any>) => {
    for (const key in data) {
        if (data[key] === null || data[key] === undefined)
            delete data[key];
    }
    return data;
}