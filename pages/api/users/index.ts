import {NextApiRequest, NextApiResponse} from "next";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import User from "../../../models/user";
import connectDb from "@/lib/mongodb";
import {validateRequiredFields} from "@/validators/validations";
import bcrypt from "bcrypt";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("User");

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.USER.VIEW});

            return crudService.getMany({req, res, searchKeys: ["name", "username"], CollectionModel: User});
        case "POST":
            const payload = req.body;

            // verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.USER.CREATE});
            validateRequiredFields(res, {password: payload.password});

            payload.password =  await bcrypt.hash(payload.password, 10);
            return crudService.insertOne({res, payload, CollectionModel: User});
        default:
            invalidRouteHandler(res);
    }
}