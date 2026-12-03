import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler} from "@/pages/api/utils/responseHelper";
import {StatusEnum} from "@/components/types/enums/status.enum";
import PDFDocument from "pdfkit";
import {format} from "date-fns";
import {PopulateOptions} from "mongoose";
import path from "path";
import Import from "@/models/import";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        const {status, title, startDate, endDate} = req.query;
        const fileTitle = title as string || "Report";
        const fileName = fileTitle.toLowerCase().split(" ").join("_");
        const params: Record<string, any> = {};
        if (status === StatusEnum.AVAILABLE)
            params.qtyBase = {$gt: 0};
        else if (status === StatusEnum.OUT_OF_STOCK)
            params.qtyBase = {$eq: 0};
        if (startDate && typeof startDate === "string")
            params.importDate = {...params.importDate, $gte: startDate};
        if (endDate && typeof endDate === "string")
            params.importDate = {...params.importDate, $lte: endDate};

        const populate: PopulateOptions = {path: "supplier"};
        const records = await Import.find(params).populate(populate).sort({createdAt: -1}).lean();
        const data: any[] = [];
        records.forEach((record, index) => {
            const no = index + 1;
            const {importNo, importDate, supplier, totalAmount: {usd, khr}, status} = record;
            data.push([no, importNo, importDate, supplier.name, usd, khr, status.toUpperCase()]);
        })
        const doc = new PDFDocument({size: "A4", margin: 20, layout: "portrait"});
        const fontPath = path.join(process.cwd(), "components", "assets", "fonts", "GoogleSans-Regular.ttf");
        doc.registerFont("Inter", fontPath);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=${fileName || "report"}.pdf`);

        doc.pipe(res); // HTTP response

        doc.fontSize(20);
        doc.font("Times-Roman").text(fileTitle, {
            align: "center"
        }).moveDown();

        doc.font("Inter").fontSize(11);
        doc.text(`Export Date: ${format(Date.now(), "yyyy-MM-dd")}`).moveDown(0.5);
        doc.text(`From: ${startDate ||  "NA"}`).moveDown(0.5);
        doc.text(`To: ${endDate ||  "NA"}`).moveDown(0.5);

        doc.moveDown(0.5).table({
            columnStyles: [50, "*", "*", "*", "*", "*", "*"],
            data: [
                [{rowSpan: 2, text: "No"}, {rowSpan: 2, text: "Import No"}, {rowSpan: 2, text: "Import Date"}, {rowSpan: 2, text: "Supplier"}, {colSpan: 2, text: "Total Amount"}, {rowSpan: 2, text: "Status"}],
                ["USD($)", "KHR(៛)"],
                ...data
            ]
        })

        doc.end(); // Finalize the PDF and end the stream
    } catch (err) {
        errorHandler(res, err);
    }
}