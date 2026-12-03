import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {validateMongoId, validateRequiredFields} from "@/validators/validations";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Import from "@/models/import";
import {StatusEnum} from "@/components/types/enums/status.enum";
import Batch from "@/models/batch";
import jwt from "jsonwebtoken";
import {RoleEnum} from "@/components/types/enums/role.enum";

export default async function PATCH(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();
        const {id}: {id?: string} = req.query;

        verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.IMPORT.UPDATE});
        validateRequiredFields(res, {id});
        validateMongoId(res, String(id));

        const importObj = await Import.findById(id).lean();
        const token = req.headers["authorization"]?.split(" ").at(1);
        const decodedToken = token ? jwt.verify(token, process.env.JWT_SECRET!) as Record<string, any> : null;
        const userRole = decodedToken?.role;

        if (!importObj)
            return responseHelper(res, {
                status: 404,
                success: false,
                message: "Import not found"
            })

        const isDraftImport = importObj.status === StatusEnum.DRAFT;
        const isConfirmedImport = importObj.status === StatusEnum.CONFIRMED;
        const canAdminCancelConfirmedImport = userRole === RoleEnum.ADMIN && isConfirmedImport;

        if (!isDraftImport && !canAdminCancelConfirmedImport)
            return responseHelper(res, {
                status: 400,
                success: false,
                message: "Only drafted import can be cancelled"
            })

        if (canAdminCancelConfirmedImport) {
            const groupedItems = new Map<string, {qtyBase: number; variant: string; batchNumber: string; expiryDate: string}>();

            for (const item of importObj.items as any[]) {
                const variant = String(item.variant);
                const batchNumber = String(item.batchNumber ?? "").trim();
                const expiryDate = String(item.expiryDate ?? "").trim();
                const qtyBase = Number(item.importQty ?? 0) * Number(item.baseUnit?.value ?? 0);
                const groupKey = `${variant}::${batchNumber}::${expiryDate}`;
                const existingItem = groupedItems.get(groupKey);

                if (existingItem) {
                    existingItem.qtyBase += qtyBase;
                    continue;
                }

                groupedItems.set(groupKey, {variant, batchNumber, expiryDate, qtyBase});
            }

            for (const item of groupedItems.values()) {
                const batch = await Batch.findOne({
                    variant: item.variant,
                    batchNumber: item.batchNumber,
                    expiryDate: item.expiryDate
                });

                if (!batch)
                    continue;

                const nextQtyBase = Math.max(0, Number(batch.qtyBase ?? 0) - item.qtyBase);

                await batch.updateOne({qtyBase: nextQtyBase});
            }
        }

        await Import.findByIdAndUpdate(id, {status: StatusEnum.CANCELLED});

        return responseHelper(res, {
            status: 200,
            success: true,
            message: "Import cancelled successfully"
        })
    } catch (err) {
        errorHandler(res, err);
    }
}
