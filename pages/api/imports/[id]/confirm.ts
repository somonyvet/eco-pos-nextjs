import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {validateMongoId, validateRequiredFields} from "@/validators/validations";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Import from "@/models/import";
import {StatusEnum} from "@/components/types/enums/status.enum";
import Batch from "@/models/batch";

export default async function PATCH(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();
        const {id}: {id?: string} = req.query;

        verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.UPDATE});
        validateRequiredFields(res, {id});
        validateMongoId(res, String(id));

        const importObj = await Import.findById(id).lean();

        if (!importObj)
            return responseHelper(res, {
                status: 404,
                success: false,
                message: "Import not found"
            })

        if (importObj.status !== StatusEnum.DRAFT)
            return responseHelper(res, {
                status: 400,
                success: false,
                message: "Only drafted import can be confirmed"
            })

        const batchIndexes = await Batch.collection.indexes();
        const hasImportNoUniqueIndex = batchIndexes.some(index => index.name === "importNo_1" && index.unique);
        if (hasImportNoUniqueIndex)
            await Batch.collection.dropIndex("importNo_1");

        const hasBatchIdentityIndex = batchIndexes.some(index => index.name === "variant_1_batchNumber_1_expiryDate_1");
        if (!hasBatchIdentityIndex)
            await Batch.collection.createIndex(
                {variant: 1, batchNumber: 1, expiryDate: 1},
                {unique: true, name: "variant_1_batchNumber_1_expiryDate_1"}
            );

        const {importNo, importDate, supplier, exchangeRate, items} = importObj;
        const relationData = {importNo, importDate, supplier, exchangeRate};
        const groupedItems = new Map<string, {
            variant: string;
            batchNumber: string;
            expiryDate: string;
            baseUnit: any;
            sellingPrices: any[];
            qtyBase: number;
        }>();

        for (const item of items as any[]) {
            const variant = String(item.variant);
            const batchNumber = String(item.batchNumber ?? "").trim();
            const expiryDate = String(item.expiryDate ?? "").trim();
            const qtyBase = Number(item.importQty) * Number(item.baseUnit?.value ?? 0);
            const groupKey = `${variant}::${batchNumber}::${expiryDate}`;

            const existingItem = groupedItems.get(groupKey);
            if (existingItem) {
                existingItem.qtyBase += qtyBase;
                continue;
            }

            groupedItems.set(groupKey, {
                variant,
                batchNumber,
                expiryDate,
                baseUnit: item.baseUnit,
                sellingPrices: item.sellingPrices,
                qtyBase,
            });
        }

        for (const item of groupedItems.values()) {
            const {variant, batchNumber, expiryDate, baseUnit, sellingPrices, qtyBase} = item;
            const batch = await Batch.findOne({variant, batchNumber, expiryDate});

            if (batch) {
                await batch.updateOne({qtyBase: batch.qtyBase + qtyBase, exchangeRate, batchNumber, expiryDate, sellingPrices});
            } else {
                const batchPayload = {...relationData, variant, batchNumber, expiryDate, baseUnit, sellingPrices, qtyBase};
                await Batch.create(batchPayload);
            }
        }

        await Import.findByIdAndUpdate(id, {status: StatusEnum.CONFIRMED});

        return responseHelper(res, {
            status: 200,
            success: true,
            message: "Import confirmed successfully"
        })
    } catch (err) {
        errorHandler(res, err);
    }
}
