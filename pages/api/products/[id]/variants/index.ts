import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {validateRequiredFields} from "@/validators/validations";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import Variant from "@/models/variant";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Variant");
    const {id}: {id?: string} = req.query;

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.PRODUCT.VIEW});
            validateRequiredFields(res, {id});

            return crudService.getMany({req, res, CollectionModel: Variant, params: {product: id}});
        case "POST":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.PRODUCT.VIEW});
            validateRequiredFields(res, {id});

            const payload = {...req.body, product: id};
            return crudService.insertOne({res, payload, CollectionModel: Variant});
        default:
            invalidRouteHandler(res);
    }
}