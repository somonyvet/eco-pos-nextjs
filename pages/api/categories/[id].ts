import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import Category from "@/models/category";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Category");
    const {id}: {id?: string} = req.query;

    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.CATEGORY.VIEW});

            return crudService.getById({res, _id: id, CollectionModel: Category});
        case "PUT":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.CATEGORY.UPDATE});

            return crudService.updateOne({res, _id: id, CollectionModel: Category, payload: req.body});
        case "DELETE":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.CATEGORY.DELETE});

            return crudService.deleteOne({res, _id: id, CollectionModel: Category});
        default:
            invalidRouteHandler(res);
    }
}