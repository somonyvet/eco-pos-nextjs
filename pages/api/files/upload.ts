import {NextApiRequest, NextApiResponse} from "next";
import {FileService} from "@/pages/api/services/file.service";

export const config = {
    api: {
        bodyParser: false
    }
}

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    const fileService = new FileService(req, res);
    await fileService.uploadFiles();
}
