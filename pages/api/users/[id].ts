import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import User from "@/models/user";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("User");
    const {id}: {id?: string} = req.query;

    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.USER.VIEW});

            return crudService.getById({res, _id: id, CollectionModel: User});
        case "PATCH":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.USER.UPDATE});

            return crudService.updateOne({res, _id: id, CollectionModel: User, payload: req.body});
        case "DELETE":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.USER.DELETE});

            return crudService.deleteOne({res, _id: id, CollectionModel: User});
        default:
            invalidRouteHandler(res);
    }
}