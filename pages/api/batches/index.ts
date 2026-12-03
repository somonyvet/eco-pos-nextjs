import {NextApiRequest, NextApiResponse} from "next";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import connectDb from "@/lib/mongodb";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Batch from "@/models/batch";
import {validateRequiredFields} from "@/validators/validations";
import "@/models";
import {PopulateOptions} from "mongoose";
import {StatusEnum} from "@/components/types/enums/status.enum";
import Product from "@/models/product";
import Variant from "@/models/variant";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Batch");
    const populate: PopulateOptions = {path: "variant", select: "product units lowStockThreshold", populate: {path: "product", select: "name image category", populate: "category"}};

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.BATCH.VIEW});

            const {status, startDate, endDate, categoryId, q} = req.query;
            const params: Record<string, any> = {};
            if (status === StatusEnum.AVAILABLE)
                params.qtyBase = {$gt: 0}
            else if (status === StatusEnum.OUT_OF_STOCK)
                params.qtyBase = {$eq: 0};
            if (startDate && typeof startDate === "string")
                params.importDate = {...params.importDate, $gte: startDate};
            if (endDate && typeof endDate === "string")
                params.importDate = {...params.importDate, $lte: endDate};
            if (categoryId) {
                const productIds = await Product.find({
                    category: categoryId
                }).distinct("_id");

                const variantIds = await Variant.find({
                    product: { $in: productIds }
                }).distinct("_id");

                params.variant = {$in: variantIds};
            }
            if (q) {
                const keyword = q.toString().trim();
                const productIds = await Product.find({name: {$regex: keyword, $options: "i"}}).distinct("_id");
                const variantIds = await Variant.find({
                    product: {$in: productIds}
                }).distinct("_id");

                params.variant = {$in: variantIds};
            }

            return crudService.getMany({req, res, CollectionModel: Batch, params, populate});
        case "POST":
            const payload = req.body;

            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.CREATE});
            validateRequiredFields(res, {category: payload.category});

            return crudService.insertOne({res, payload, CollectionModel: Batch, populate});
        default:
            invalidRouteHandler(res);
    }
}