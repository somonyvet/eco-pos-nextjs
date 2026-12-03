import {NextApiResponse} from "next";

interface ApiResponseProps {
    status: number;
    success: boolean;
    message?: string;
    data?: Record<string, any>;
    meta?: {
        size: number;
        page: number;
        totalPages: number;
    }
    error?: Record<string, any>;
}

export const responseHelper = (res: NextApiResponse, data: ApiResponseProps) => {
    return res.status(data.status).json(data);
}

export const invalidRouteHandler = (res: NextApiResponse) => {
    responseHelper(res, {
        status: 404,
        success: false,
        message: "Route not found"
    })
}

export const errorHandler = (res: NextApiResponse, err: any) => {
    responseHelper(res, {
        status: 500,
        success: false,
        message: err?.message || "Internal server error",
        error: err
    })
}