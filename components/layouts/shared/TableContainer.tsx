"use client";

import {FC, useEffect, useState} from "react";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@ui/table";
import {flexRender, getCoreRowModel, useReactTable} from "@tanstack/react-table";
import {useTranslate} from "@redux/hooks/langHook";
import {Pagination, PaginationContent, PaginationItem} from "@ui/pagination";
import {PaginationProps} from "@/components/types/pagination";
import {useSearchParams} from "next/navigation";
import {Button} from "@ui/button";
import Link from "next/link";
import StatusBadge from "@/components/modules/widgets/StatusBadge";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import {format} from "date-fns";
import {useLoading} from "@redux/hooks/loadingHook";

interface Props {
    columns: any;
    data: Array<any>;
    meta?: PaginationProps | null;
    fetchMethod?: (params: Record<string, any>) => void;
    showPagination?: boolean;
    activePage?: number;
    onClickPagination?: (page: number) => void;
}

const TableContainer: FC<Props> = ({columns, data, meta, fetchMethod, showPagination = true, activePage, onClickPagination}) => {
    const searchParams = useSearchParams();
    const [currentPage, setCurrentPage] = useState<number>(1);
    const {t} = useTranslate();
    const table = useReactTable({columns, data, getCoreRowModel: getCoreRowModel()});
    const rows = table.getRowModel().rows;
    const {isLoading} = useLoading();
    const selectedPage = activePage ?? currentPage;
    const canGoPrevious = selectedPage > 1;
    const canGoNext = meta ? selectedPage < meta.totalPages : false;

    const getVisiblePages = (totalPages: number, page: number) => {
        if (totalPages <= 3)
            return Array.from({length: totalPages}, (_, index) => index + 1);

        if (page <= 2)
            return [1, 2, 3, "...", totalPages];

        if (page >= totalPages - 1)
            return [1, "...", totalPages - 2, totalPages - 1, totalPages];

        return [1, "...", page, "...", totalPages];
    };

    const handleFetchOnPage = (page: number) => {
        if (fetchMethod)
            fetchMethod({page, size: 10});
    }

    const renderPaginationButton = (page: number) => (
        <Button
            size="icon"
            variant={page === selectedPage ? "default" : "outline"}
            disabled={page === selectedPage}
            asChild={!onClickPagination}
            onClick={() => onClickPagination && onClickPagination(page)}
            className="px-3"
        >
            {onClickPagination ? page : <Link href={`?page=${page}`}>{page}</Link>}
        </Button>
    );

    useEffect(() => {
        const page = Number(searchParams.get("page") || 1);
        setCurrentPage(page);
        handleFetchOnPage(page);
        // eslint-disable-next-line
    }, [searchParams]);

    return <div className="overflow-y-auto w-full h-full">
        <div className="w-full">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map(headerGroup => (
                        <TableRow key={headerGroup.id} className="h-15">
                            {headerGroup.headers.map(header => (
                                <TableHead key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {(rows.length === 0) ? (
                        <TableRow className="h-20">
                            <TableCell colSpan={columns?.length} className="text-center">{t(isLoading ? "Loading..." : "noData")}</TableCell>
                        </TableRow>
                    ) : (
                        rows.map((row, index) => (
                            <TableRow key={row.id} className="h-14">
                                {row.getVisibleCells().map((cell: any) => {
                                    const columnType = cell.column.columnDef?.type;
                                    const cellData = row.original[cell.column.id];
                                    return <TableCell key={cell.id}>
                                        {columnType === "no" ? meta ? ((meta.page - 1) * meta.size) + (index + 1) : (index + 1) :
                                            columnType === "status" ? <StatusBadge status={cellData}/> :
                                                columnType === "date" ? <span>{format(cellData, "yyyy-MM-dd")}</span> :
                                                    columnType === "image" ? <ImageFallback key={cellData} src={cellData} alt="img" width={70} height={70} className="rounded-sm object-cover"/> :
                                                        (flexRender(cell.column.columnDef.cell, cell.getContext()) || "NA")}
                                    </TableCell>
                                })}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
        {(meta && showPagination && data.length) ? <Pagination className="my-5">
            <PaginationContent className="flex-wrap">
                <PaginationItem>
                    <Button
                        variant="outline"
                        disabled={!canGoPrevious}
                        asChild={!onClickPagination && canGoPrevious}
                        onClick={() => canGoPrevious && onClickPagination && onClickPagination(selectedPage - 1)}
                        className="px-3"
                    >
                        {onClickPagination ? "Previous" : canGoPrevious ? <Link href={`?page=${selectedPage - 1}`}>Previous</Link> : <span>Previous</span>}
                    </Button>
                </PaginationItem>
                {getVisiblePages(meta.totalPages, selectedPage).map((item, index) => (
                    <PaginationItem key={`${item}-${index}`}>
                        {item === "..." ? (
                            <span className="px-3 text-sm text-muted-foreground">...</span>
                        ) : (
                            renderPaginationButton(Number(item))
                        )}
                    </PaginationItem>
                ))}
                <PaginationItem>
                    <Button
                        variant="outline"
                        disabled={!canGoNext}
                        asChild={!onClickPagination && canGoNext}
                        onClick={() => canGoNext && onClickPagination && onClickPagination(selectedPage + 1)}
                        className="px-3"
                    >
                        {onClickPagination ? "Next" : canGoNext ? <Link href={`?page=${selectedPage + 1}`}>Next</Link> : <span>Next</span>}
                    </Button>
                </PaginationItem>
            </PaginationContent>
        </Pagination> : null}
    </div>
}

export default TableContainer
