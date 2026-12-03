import {NextApiRequest, NextApiResponse} from "next";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import connectDb from "@/lib/mongodb";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Unit from "@/models/unit";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Unit");

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.UNIT.VIEW});

            return crudService.getMany({req, res, searchKeys: ["name"], CollectionModel: Unit});
        case "POST":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.UNIT.CREATE});

            return crudService.insertOne({res, payload: req.body, CollectionModel: Unit});
        default:
            invalidRouteHandler(res);
    }
}
