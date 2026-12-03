import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import Variant from "@/models/variant";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {ensureVariantNotUsedInBatch} from "@/pages/api/utils/variant-delete-guard";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Variant");
    const {id, variantId}: {id?: string; variantId?: string} = req.query;
    validateRequiredFields(res, {productId: id, variantId});

    switch (req.method) {
        case "PUT":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.PRODUCT.UPDATE});
            return crudService.updateOne({res, _id: variantId, CollectionModel: Variant, payload: req.body});
        case "DELETE":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.PRODUCT.DELETE});

            if (!(await ensureVariantNotUsedInBatch(res, String(variantId))))
                return;

            return crudService.deleteOne({res, _id: variantId, CollectionModel: Variant});
        default:
            invalidRouteHandler(res);
    }
}
