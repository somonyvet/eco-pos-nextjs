import {NextApiRequest, NextApiResponse} from "next";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import connectDb from "@/lib/mongodb";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Supplier from "@/models/supplier";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Supplier");

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.SUPPLIER.VIEW});

            const status = req.query.status;
            const params = status ? {status: status === "true"} : {};

            return crudService.getMany({req, res, searchKeys: ["name"], CollectionModel: Supplier, params});
        case "POST":
            const payload = req.body;

            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.SUPPLIER.CREATE});

            return crudService.insertOne({res, payload, CollectionModel: Supplier});
        default:
            invalidRouteHandler(res);
    }
}