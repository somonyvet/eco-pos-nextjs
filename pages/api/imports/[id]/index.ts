import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import Import from "@/models/import";
import {ImportProps} from "@/components/types/import";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Import");
    const {id}: {id?: string} = req.query;

    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.VIEW});

            return crudService.getById({res, _id: id, CollectionModel: Import, populate: [{path: "supplier", select: "_id name"}, {path: "items.variant", populate: {path: "product", populate: {path: "category", select: "_id name"}}}]});
        case "PUT":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.UPDATE});

            const reqPayload = req.body as ImportProps;
            reqPayload.supplier = reqPayload.supplierId;
            delete reqPayload.supplierId;
            reqPayload.exchangeRate = Number(reqPayload.exchangeRate) || 4000;
            reqPayload.items = reqPayload.items.map(item => {
                item.variant = typeof item.variant === "string" ? item.variant : item.variant?._id;
                delete item.variantId;

                return {...item, totalCost: {total: Number(item.costPerImportUnit) * Number(item.importQty), currency: item.importUnitCurrency}}
            })
            const itemCostInUsd = reqPayload.items.filter(item => item.totalCost?.currency === CurrencyEnum.USD).map(item => item.totalCost?.total ?? 0);
            const itemCostInKhr = reqPayload.items.filter(item => item.totalCost?.currency === CurrencyEnum.KHR).map(item => item.totalCost?.total ?? 0);
            const getSum = (total: number, sum: number) => total + sum;
            const totalUsd = itemCostInUsd.reduce(getSum, 0);
            const totalKhr = itemCostInKhr.reduce(getSum, 0);
            const totalAmount = {usd: totalUsd, khr: totalKhr};
            const payload = {...reqPayload, totalAmount};

            return crudService.updateOne({
                res,
                _id: id,
                CollectionModel: Import,
                payload,
                populate: [
                    {path: "supplier", select: "_id name"},
                    {path: "items.variant", populate: {path: "product", populate: {path: "category", select: "_id name"}}}
                ]
            });
        default:
            invalidRouteHandler(res);
    }
}
