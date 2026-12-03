export interface ApiResponseProps {
    status: number;
    success: boolean;
    message?: string;
    data?: any;
    meta?: {
        size: number;
        page: number;
        totalPages: number;
    }
    error?: Record<string, any>;
}