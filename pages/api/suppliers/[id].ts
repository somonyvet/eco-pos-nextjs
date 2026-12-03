import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import Supplier from "@/models/supplier";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Supplier");
    const {id}: {id?: string} = req.query;

    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.SUPPLIER.VIEW});

            return crudService.getById({res, _id: id, CollectionModel: Supplier});
        case "PUT":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.SUPPLIER.UPDATE});

            return crudService.updateOne({res, _id: id, CollectionModel: Supplier, payload: req.body});
        case "DELETE":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.SUPPLIER.DELETE});

            return crudService.deleteOne({res, _id: id, CollectionModel: Supplier});
        default:
            invalidRouteHandler(res);
    }
}