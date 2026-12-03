import {NextApiRequest, NextApiResponse} from "next";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Import from "@/models/import";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import {ImportProps} from "@/components/types/import";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {PopulateOptions} from "mongoose";
import "@/models";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Import");
    const populate: PopulateOptions = {path: "supplier"};

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.VIEW});

            const {status, startDate, endDate} = req.query;
            const params: Record<string, any> = {};
            if (status)
                params.status = status;
            if (startDate && typeof startDate === "string")
                params.importDate = {...params.importDate, $gte: startDate};
            if (endDate && typeof endDate === "string")
                params.importDate = {...params.importDate, $lte: endDate};

            return crudService.getMany({req, res, CollectionModel: Import, populate, params});
        case "POST":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.CREATE});

            const reqPayload = req.body as ImportProps;
            if (reqPayload.supplierId)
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
            const payload = {...reqPayload, totalAmount, importNo: `IMP-${Date.now()}`};

            return crudService.insertOne({res, payload, CollectionModel: Import});
        default:
            invalidRouteHandler(res);
    }
}
