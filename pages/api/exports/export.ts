import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler} from "@/pages/api/utils/responseHelper";
import PDFDocument from "pdfkit";
import {format} from "date-fns";
import path from "path";
import Export from "@/models/export";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    try {
        const {title, startDate, endDate} = req.query;
        const fileTitle = title as string || "Report";
        const fileName = fileTitle.toLowerCase().split(" ").join("_");
        const params: Record<string, any> = {};
        if (startDate && typeof startDate === "string")
            params.exportDate = {...params.exportDate, $gte: startDate};
        if (endDate && typeof endDate === "string")
            params.exportDate = {...params.exportDate, $lte: endDate};

        const records = await Export.find(params).sort({createdAt: -1}).lean();
        const data: any[] = [];
        records.forEach((record, index) => {
            const no = index + 1;
            const {exportNo, createdAt, customer, totalAmount: {usd, khr}} = record;
            data.push([no, exportNo, format(createdAt, "yyyy-MM-dd"), customer || "NA", usd, khr]);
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
            columnStyles: [50, "*", "*", "*", "*", "*"],
            data: [
                [{rowSpan: 2, text: "No"}, {rowSpan: 2, text: "Export No"}, {rowSpan: 2, text: "Export Date"}, {rowSpan: 2, text: "Customer"}, {colSpan: 2, text: "Total Amount"}],
                ["USD($)", "KHR(៛)"],
                ...data
            ]
        })

        doc.end(); // Finalize the PDF and end the stream
    } catch (err) {
        errorHandler(res, err);
    }
}