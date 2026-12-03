import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";
import {ProductService} from "@/pages/api/services/product.service";
import "@/models";

export const config = {
    api: {
        bodyParser: false
    }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const productService = new ProductService(req, res);

    switch (req.method) {
        case "POST":
            return productService.importProductsFromExcel();
        default:
            invalidRouteHandler(res);
    }
}
