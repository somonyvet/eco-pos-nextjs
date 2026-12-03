import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import Export from "@/models/export";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();
        verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.DASHBOARD.OVERVIEW});

        const crudService = new ApiCrudService("Export");

        const {exportDate} = req.query;
        return crudService.getMany({req, res, CollectionModel: Export, params: {exportDate}});
    } catch (err) {
        errorHandler(res, err);
    }
}