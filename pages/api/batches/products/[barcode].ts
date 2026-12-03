import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import Variant from "@/models/variant";
import Batch from "@/models/batch";
import {PopulateOptions} from "mongoose";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();

        const populate: PopulateOptions = {path: "variant", select: "product units", populate: {path: "product", select: "name image"}};
        const params = {qtyBase: {$gt: 0}};
        const {barcode}: {barcode?: string} = req.query;
        const variant = await Variant.findOne({barcode}).lean();

        if (!variant)
            return responseHelper(res, {
                status: 404,
                success: false,
                message: "Product not found in stock"
            })

        const batches = await Batch.find({variant: variant._id, ...params}).populate(populate);
        responseHelper(res, {
            status: 200,
            success: true,
            data: batches
        })
    } catch (err) {
        errorHandler(res, err);
    }
}