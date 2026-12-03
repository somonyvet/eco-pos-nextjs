import {NextApiRequest, NextApiResponse} from "next";
import {FileService} from "@/pages/api/services/file.service";

export const config = {
    api: {
        bodyParser: false
    }
}

export default async function DELETE(req: NextApiRequest, res: NextApiResponse) {
    const fileService = new FileService(req, res);
    const {fileId}: { fileId?: string } = req.query;
    await fileService.deleteFile(fileId);
}
