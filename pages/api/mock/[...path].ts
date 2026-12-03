// Fake API for UI work. middleware.ts sends /api/* requests here while
// USE_MOCK_API is true. See lib/mock/handler.ts.
import {NextApiRequest, NextApiResponse} from "next";
import {mockApiHandler} from "@/lib/mock/handler";

export const config = {
    api: {
        bodyParser: false
    }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    return mockApiHandler(req, res);
}
