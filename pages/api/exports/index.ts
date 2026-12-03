import {NextApiRequest, NextApiResponse} from "next";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Export from "@/models/export";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import "@/models";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {ExportItemProps} from "@/components/types/export";
import {format} from "date-fns";
import Batch from "@/models/batch";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const crudService = new ApiCrudService("Export");

    switch (req.method) {
        case "GET":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.EXPORT.VIEW});

            const {startDate, endDate} = req.query;
            const params: Record<string, any> = {};
            if (startDate && typeof startDate === "string")
                params.exportDate = {...params.exportDate, $gte: startDate};
            if (endDate && typeof endDate === "string")
                params.exportDate = {...params.exportDate, $lte: endDate};

            return crudService.getMany({req, res, CollectionModel: Export, params});
        case "POST":
            verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.EXPORT.CREATE});

            const payload = {...req.body, exportNo: `EXP-${Date.now()}`};
            const itemPriceInUsd = payload.items.filter((item: ExportItemProps) => item.totalPrice?.currency === CurrencyEnum.USD).map((item: ExportItemProps) => item.totalPrice?.price ?? 0);
            const itemPriceInKhr = payload.items.filter((item: ExportItemProps) => item.totalPrice?.currency === CurrencyEnum.KHR).map((item: ExportItemProps) => item.totalPrice?.price ?? 0);
            const getSum = (total: number, sum: number) => total + sum;
            const totalUsd = itemPriceInUsd.reduce(getSum, 0);
            const totalKhr = itemPriceInKhr.reduce(getSum, 0);
            const totalAmount = {usd: totalUsd, khr: totalKhr};
            payload.totalAmount = totalAmount;
            payload.exportDate = format(new Date(), "yyyy-MM-dd");

            await payload.items.forEach(async (item: any) => {
                const updatedQtyBase = item.qtyBase - item.baseQty;
                await Batch.findByIdAndUpdate(item.batchId, {qtyBase: updatedQtyBase});
            })

            return crudService.insertOne({res, payload, CollectionModel: Export});
        default:
            invalidRouteHandler(res);
    }
}