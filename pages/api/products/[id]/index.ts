import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {validateRequiredFields} from "@/validators/validations";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {ProductService} from "@/pages/api/services/product.service";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const productService = new ProductService(req, res);
    const {id}: {id?: string} = req.query;
    validateRequiredFields(res, {id});

    switch (req.method) {
        case "GET":
            return productService.getProductDetail(String(id));
        case "PUT":
            return productService.updateProduct(String(id), req.body);
        case "DELETE":
            return productService.deleteProduct(String(id));
        default:
            invalidRouteHandler(res);
    }
}