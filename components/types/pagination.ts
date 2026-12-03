export interface PaginationProps {
    size: number;
    page: number;
    totalPages: number;
}

export const InitialMeta: PaginationProps = {
    size: 10,
    page: 1,
    totalPages: 0
}