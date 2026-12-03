import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import connectDb from "@/lib/mongodb";
import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Category from "@/models/category";
import Supplier from "@/models/supplier";
import Product from "@/models/product";
import Batch from "@/models/batch";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        await connectDb();
        verifyToken({req, res, verifyAuth: true, permission: PermissionEnum.DASHBOARD.OVERVIEW});

        const totalCategories = await Category.countDocuments();
        const totalSuppliers = await Supplier.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalBatches = await Batch.countDocuments();

        responseHelper(res, {
            status: 200,
            success: true,
            data: {
                overview: {
                    totalCategories,
                    totalSuppliers,
                    totalProducts,
                    totalBatches
                }
            }
        })
    } catch (err) {
        errorHandler(res, err);
    }
}