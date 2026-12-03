import {NextApiRequest, NextApiResponse} from "next";
import * as XLSX from "xlsx";
import {invalidRouteHandler} from "@/pages/api/utils/responseHelper";

const templateHeaders = [
    "productName",
    "category",
    "categoryId",
    "manufacturer",
    "image",
    "barcode",
    "description",
    "baseUnit",
    "lowStockThreshold",
    "unit2",
    "value2",
    "unit3",
    "value3"
];

const templateRow = {
    productName: "Paracetamol",
    category: "Pain Relief",
    categoryId: "",
    manufacturer: "Example Pharma",
    image: "",
    barcode: "1234567890123",
    description: "Sample variant row",
    baseUnit: "Tablet",
    lowStockThreshold: 20,
    unit2: "Box",
    value2: 10,
    unit3: "Carton",
    value3: 6
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "GET")
        return invalidRouteHandler(res);

    const format = String(req.query.format || "xlsx").toLowerCase();
    const worksheet = XLSX.utils.json_to_sheet([templateRow], {header: templateHeaders});
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");

    if (format === "csv") {
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", "attachment; filename=product_import_template.csv");
        return res.status(200).send(csv);
    }

    const buffer = XLSX.write(workbook, {bookType: "xlsx", type: "buffer"});
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=product_import_template.xlsx");
    return res.status(200).send(buffer);
}
