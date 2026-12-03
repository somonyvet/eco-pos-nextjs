import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Import from "@/models/import";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {PopulateOptions} from "mongoose";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();
        verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.DASHBOARD.OVERVIEW});

        const crudService = new ApiCrudService("Import");
        const populate: PopulateOptions = {path: "supplier"};

        const {importDate} = req.query;
        return crudService.getMany({req, res, CollectionModel: Import, populate, params: {importDate}});
    } catch (err) {
        errorHandler(res, err);
    }
}