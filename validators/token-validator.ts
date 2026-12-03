import {NextApiRequest, NextApiResponse} from "next";
import jwt from "jsonwebtoken";
import {responseHelper} from "@/pages/api/utils/responseHelper";

interface ApiVerifyTokenParams {
    req: NextApiRequest;
    res: NextApiResponse;
    returnDecoded?: boolean;
    verifyAuth?: boolean;
    permission?: string;
}

export const verifyToken = ({req, res, returnDecoded = false, verifyAuth = false, permission}: ApiVerifyTokenParams) => {
    const bearerToken = req?.headers["authorization"];

    if (!bearerToken)
        return responseHelper(res, {
            status: 401,
            success: false,
            message: "Token is required",
            error: {
                code: 401,
                message: "Unauthorized"
            }
        })

    const token = bearerToken?.split(" ").at(1);

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
            if (err) {
                return responseHelper(res, {
                    status: 401,
                    success: false,
                    message: err.message
                })
            }

            const decodedToken = decoded! as Record<string, any>;

            if (returnDecoded)
                return responseHelper(res, {
                    status: 200,
                    success: true,
                    data: decodedToken
                })

            if (decoded && verifyAuth && permission) {
                const permissions = decodedToken.permissions;

                if (!permissions.includes(permission))
                    return responseHelper(res, {
                        status: 403,
                        success: false,
                        message: 'User is forbidden'
                    })
            }
        })
    }
}