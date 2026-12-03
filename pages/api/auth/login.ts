import {NextApiRequest, NextApiResponse} from "next";
import connectDb from "@/lib/mongodb";
import {AuthService} from "@/pages/api/services/auth.service";

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    await connectDb();
    const authService = new AuthService();
    return authService.login(req, res);
}