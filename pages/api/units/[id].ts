import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import Unit from "@/models/unit";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Unit");
    const {id}: {id?: string} = req.query;

    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.UNIT.VIEW});

            return crudService.getById({res, _id: id, CollectionModel: Unit});
        case "PUT":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.UNIT.UPDATE});

            return crudService.updateOne({res, _id: id, CollectionModel: Unit, payload: req.body});
        case "DELETE":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.UNIT.DELETE});

            return crudService.deleteOne({res, _id: id, CollectionModel: Unit});
        default:
            invalidRouteHandler(res);
    }
}
