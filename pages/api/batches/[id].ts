import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import Batch from "@/models/batch";
import {PopulateOptions} from "mongoose";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Batch");
    const {id}: {id?: string} = req.query;
    const populate: PopulateOptions[] = [{path: "variant", populate: {path: "product", populate: {path: "category"}}}, {path: "supplier"}];
    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.BATCH.VIEW});

            return crudService.getById({res, _id: id, CollectionModel: Batch, populate});
        case "PATCH":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.BATCH.UPDATE});

            return crudService.updateOne({res, _id: id, CollectionModel: Batch, payload: req.body, populate});
        default:
            invalidRouteHandler(res);
    }
}