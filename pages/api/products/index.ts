import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {ProductService} from "@/pages/api/services/product.service";
import "@/models";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const productService = new ProductService(req, res);

    switch (req.method) {
        case "GET":
            return productService.getAllProducts();
        case "POST":
            return productService.createProduct(req.body);
        default:
            invalidRouteHandler(res);
    }
}