import Batch from "@/models/batch";
import Variant from "@/models/variant";
import {responseHelper} from "@/pages/api/utils/responseHelper";
import {NextApiResponse} from "next";

export const ensureVariantNotUsedInBatch = async (res: NextApiResponse, variantId: string) => {
    const batch = await Batch.findOne({variant: variantId}).lean();

    if (!batch)
        return true;

    const variant = await Variant.findById(variantId).select("name").lean();

    responseHelper(res, {
        status: 400,
        success: false,
        message: `Cannot delete variant${variant?.name ? ` "${variant.name}"` : ""} because it exists in batch records`
    });

    return false;
}
