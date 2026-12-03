import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import Export from "@/models/export";
import {PopulateOptions} from "mongoose";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Export");
    const {id}: {id?: string} = req.query;
    const populate: PopulateOptions[] = [
        {path: "items.variant", populate: "product"},
        {path: "items.allocations.batch", model: "Batch"},
    ]

    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.EXPORT.VIEW});

            // try {
            // } catch (err) {
            //     errorHandler(res, err);
            // }

            return crudService.getById({res, _id: id, CollectionModel: Export, populate});
        default:
            invalidRouteHandler(res);
    }
}