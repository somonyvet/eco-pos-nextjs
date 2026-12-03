import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {PopulateOptions} from "mongoose";
import Batch from "@/models/batch";
import {format} from "date-fns";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();
        verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.DASHBOARD.OVERVIEW});

        const crudService = new ApiCrudService("Batch");
        const populate: PopulateOptions = {path: "variant", select: "product units lowStockThreshold", populate: {path: "product", select: "name"}};
        const params = {
            expiryDate: {$lte: format(new Date(), "yyyy-MM-dd")},
            qtyBase: {$gt: 0}
        }

        return crudService.getMany({req, res, CollectionModel: Batch, populate, params});
    } catch (err) {
        errorHandler(res, err);
    }
}