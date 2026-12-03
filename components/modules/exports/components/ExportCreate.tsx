import React, {useEffect, useRef, useState} from "react";
import BackBtn from "@/components/modules/widgets/BackBtn";
import {Button} from "@ui/button";
import * as Yup from "yup";
import {useFormik} from "formik";
import {useRouter} from "next/router";
import {Card, CardContent} from "@ui/card";
import {Command, CommandDialog, CommandEmpty, CommandGroup, CommandItem, CommandList} from "@ui/command";
import BarcodeControl from "@/components/modules/widgets/BarcodeControl";
import {useBatch} from "@redux/hooks/batchHook";
import {useExport} from "@redux/hooks/exportHook";
import {BatchProps} from "@/components/types/batch";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import {renderQty} from "@utils/stringHelper";
import SelectForm from "@/components/partials/forms/SelectForm";
import {UnitProps} from "@/components/types/variant";
import {ExportProps, InitialExport} from "@/components/types/export";
import {useAlert} from "@/lib/sweetalert";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@ui/alert-dialog";
import {useCategory} from "@redux/hooks/categoryHook";
import {SelectProps} from "@/components/types/select";
import {PaginationContent, PaginationItem} from "@ui/pagination";
import SearchField from "@/components/partials/forms/SearchField";
import {convertCurrencyValue} from "@utils/currencyHelper";
import {getResolvedUnit, getResolvedUnits} from "@utils/unitHelper";

const validationSchema = Yup.object().shape({
    items: Yup.array().of(Yup.object().shape({
        exportUnit: Yup.object().shape({
            name: Yup.string().required(),
            value: Yup.number().required()
        }).required("Export unit is required"),
        exportQty: Yup.number().required("Export quantity is required"),
    }))
})

const ExportForm = () => {
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [open, setOpen] = useState<boolean>(false);
    const [categoryOptions, setCategoryOptions] = useState<SelectProps[]>([]);
    const [category, setCategory] = useState<string>("all");
    const [selectedBatches, setSelectedBatches] = useState<BatchProps[]>([]);
    const [barcodeValue, setBarcodeValue] = useState<string>("");
    const router = useRouter();
    const {exportObj, getExportById, createExport, onSetExportObj} = useExport();
    const {batches, getAllBatches, searchBatchesByBarcode} = useBatch();
    const {alertError} = useAlert();
    const {id} = router.query;
    const isUpdated = !!id;
    const barcodeRef = useRef<HTMLInputElement | null>(null);
    const {getAllCategories} = useCategory();
    const filterCateOptions: SelectProps[] = [{label: "All Products", value: "all"}, ...categoryOptions];

    const form = useFormik({
        initialValues: exportObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: async (values, {resetForm}) => {
            const payload = {customer: values.customer, note: values.note, status: values.status} as Record<string, any>;
            payload.items = values.items.map((item: any) => {
                const batchId = item._id;
                const variant = item.variant._id;
                const exportUnit = item.exportUnit.name;
                const exportQty = item.exportQty;
                const qtyBase = item.qtyBase;
                const baseQty = item.exportQty * item.exportUnit.value;
                const sellingPrice = item.sellingPrice;
                const allocations = [{batch: item._id, deductedQty: baseQty}];
                const totalPrice = {currency: sellingPrice.currency, price: baseQty * sellingPrice.price};

                return {batchId, variant, exportUnit, exportQty, qtyBase, baseQty, sellingPrice, allocations, totalPrice}
            })

            await createExport(payload as ExportProps);
            await getAllBatches({categoryId: category === "all" ? "" : category, page: currentPage, size: 10});
            onSetExportObj(InitialExport);
            resetForm({values: InitialExport});
            setSelectedBatches([]);
            setBarcodeValue("");
            setOpen(false);
            requestAnimationFrame(() => {
                barcodeRef.current?.focus();
            });
        }
    })

    const onSetCategory = (_id: string) => setCategory(_id);
    const getConvertedTotalAmountValues = () => {
        return form.values.items.reduce((totals, item: any) => {
            if (!item?.sellingPrice)
                return totals;

            const baseQty = item.exportQty;
            const totalPrice = baseQty * item.sellingPrice.price;
            const exchangeRate = item.exchangeRate;

            return {
                usd: Number((totals.usd + convertCurrencyValue(totalPrice, item.sellingPrice.currency, CurrencyEnum.USD, exchangeRate)).toFixed(2)),
                khr: totals.khr + convertCurrencyValue(totalPrice, item.sellingPrice.currency, CurrencyEnum.KHR, exchangeRate)
            };
        }, {usd: 0, khr: 0});
    }

    const onSearchBatches = (barcode: string) => {
        searchBatchesByBarcode(barcode).then(res => {
            if (res.length === 0)
                alertError("Product not exists in stock");
            else if (res.length === 1) {
                onSelectBatch(res[0]);
            } else if (res.length === 2) {
                setSelectedBatches(res);
                setOpen(true);
            }
        })
        setBarcodeValue("");
        barcodeRef.current?.focus();
    }

    const onSelectBatch = (batch: BatchProps) => {
        const isExistingVariant = form.values.items.some((item: any) => item?.variant?._id === batch?.variant?._id);
        if (!isExistingVariant) {
            form.setFieldValue("items", [...form.values.items, {...batch, exportQty: 1}]);
        }
        setOpen(false);
    }
    const onRemoveItem = (index: number) => {
        const items = form.values.items;
        items.splice(index, 1);
        form.setFieldValue("items", items);
    }
    const onChangeItem = (index: number, name: string, value: any) => {
        let data = value;
        if (name === "exportUnit") {
            const units = form.values.items[index]?.variant?.units ?? [];
            data = getResolvedUnit(units.find(unit => unit.name === value), units);
            const currentItem: any = form.values.items[index];
            const sellingPrice = currentItem?.sellingPrices?.find((item: any) => item.unitName === data.name);
            form.setFieldValue(`items[${index}].sellingPrice`, sellingPrice);
        }
        form.setFieldValue(`items[${index}][${name}]`, data);
    }
    const onChangeQty = (index: number, step: number) => {
        const currentQty = form.values.items[index]?.exportQty || 1;
        onChangeItem(index, "exportQty", Math.max(1, currentQty + step));
    }
    const getUnitOptions = (units: UnitProps[]) => {
        return getResolvedUnits(units).map(unit => ({label: unit.name, value: unit.name}));
    }
    const checkIfSufficient = () => {
        return form.values.items.every((item: any) => item.exportQty * item.exportUnit?.value <= item.qtyBase);
    }

    useEffect(() => {
        getAllCategories({status: true, fetchAll: true}).then(options => setCategoryOptions(options));
        barcodeRef.current?.focus();
        // eslint-disable-next-line
    }, []);

    useEffect(() => {
        if (id) {
            getExportById(String(id)).then(res => {
                form.resetForm({values: res});
            })
        }
        // eslint-disable-next-line
    }, [id]);

    useEffect(() => {
        if (!open) {
            requestAnimationFrame(() => {
                barcodeRef.current?.focus();
            })
        }
    }, [open]);

    useEffect(() => {
        getAllBatches({categoryId: category === "all" ? "" : category, page: currentPage, size: 10});
        // eslint-disable-next-line
    }, [category, currentPage]);

    const totalAmount = getConvertedTotalAmountValues();

    return <div className="h-full flex flex-col">
        <div className="mb-5 flex justify-between items-center gap-3">
            <BackBtn backRoute="/exports"/>
        </div>
        <div className="w-full flex overflow-hidden">
            <div className="w-[50%] flex flex-col pr-5">
                <div className="w-full overflow-x-auto flex gap-2">
                    {filterCateOptions.map(cate => (
                        <Button key={cate.value} className="rounded-[99rem]" variant={cate.value === category ? "default" : "outline"} onClick={() => onSetCategory(cate.value)}>{cate.label}</Button>
                    ))}
                </div>
                <div className="my-5 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 overflow-y-auto py-2 max-h-[50vh]">
                    {batches.data.map(batch => {
                        const prod = batch?.variant?.product;
                        return <Card key={batch._id} className="h-auto p-0 cursor-pointer transition-all duration-300 hover:shadow-[0px_8px_24px_rgba(149,157,165,0.2)] hover:-translate-y-0.5" onClick={() => onSelectBatch(batch)}>
                            <CardContent className="p-2 space-y-1">
                                <ImageFallback src={prod?.image || ""} alt="product-image" width={0} height={0} className="h-12 w-auto object-contain"/>
                                <h4 className="leading-5 text-sm">{prod?.name}</h4>
                                <p className="text-xs text-stone-500">Stock Quantity: {batch.qtyBase} {batch.baseUnit.name}</p>
                            </CardContent>
                        </Card>
                    })}
                </div>
                <PaginationContent className="flex-wrap">
                    {Array(batches.meta.totalPages).fill(0).map((_, index) => (
                        <PaginationItem key={index}>
                            <Button size="icon" variant={batches.meta.page === index + 1 ? "default" : "outline"} disabled={index + 1 === currentPage} onClick={() => setCurrentPage(index + 1)}>
                                {index + 1}
                            </Button>
                        </PaginationItem>
                    ))}
                </PaginationContent>
            </div>
            <div className="w-[50%] px-1 h-full flex flex-col overflow-y-auto">
                <Card>
                    <CardContent className="text-center">
                        <h3 className="text-xl font-bold mb-3">Scanner Active</h3>
                        {!isUpdated && <BarcodeControl placeholder="Scan product barcode..." value={barcodeValue} onChange={setBarcodeValue} onScan={onSearchBatches} ref={barcodeRef}/>}
                        <SearchField onSearch={getAllBatches} placeholder="Search product name..." className="w-full mt-5 h-10"/>
                        <CommandDialog open={open} onOpenChange={setOpen}>
                            <Command>
                                <div className="px-4 pt-10">
                                    <BarcodeControl title="Product barcode" placeholder="Scan product barcode to search..." value={barcodeValue} onChange={setBarcodeValue} onScan={onSearchBatches}/>
                                </div>
                                <CommandList className="mb-3">
                                    {selectedBatches.length ? (
                                        <CommandGroup heading="Product Name | Batch No | Import Date | Expiry Date | Stock Quantity">
                                            {selectedBatches.map(batch => {{
                                                const {batchNumber, importDate, expiryDate, variant, qtyBase, baseUnit} = batch;
                                                return <CommandItem key={batchNumber} onSelect={() => onSelectBatch(batch)} className="mx-2 cursor-pointer">{variant?.product?.name} | {batchNumber} | {importDate} | {expiryDate} | {`${qtyBase} ${baseUnit.name}`}</CommandItem>
                                            }})}
                                        </CommandGroup>
                                    ) : (
                                        <CommandEmpty>No results found.</CommandEmpty>
                                    )}
                                </CommandList>
                            </Command>
                        </CommandDialog>
                    </CardContent>
                </Card>
                <div className="my-5 bg-stone-50 text-sm text-center rounded-lg overflow-x-hidden overflow-y-auto h-[100vh]">
                    {form.values.items.length ? <div className="divide-y">
                        {form.values.items.map((item: any, index: number) => (
                            <div key={index} className="flex gap-4 relative p-3">
                                {!isUpdated && (
                                    <div className="absolute right-0 top-0">
                                        <DeleteBtn showAlertConfirm={false} onDelete={() => onRemoveItem(index)}/>
                                    </div>
                                )}
                                <ImageFallback src={typeof item?.variant?.product?.image === "string" ? item.variant.product.image : ""} alt="product-img" width={100} height={100} className="w-10 h-auto rounded-md object-contain"/>
                                <div className="text-start">
                                    <p className="mb-1">Name: <span className="font-bold">{item?.variant?.product?.name}</span></p>
                                    {isUpdated ? <>
                                        <p>Export Quantity: <span className="font-bold">{item.exportQty} {item.exportUnit}</span></p>
                                    </> : <>
                                        <p>Quantity in Stock: <span className="font-bold">{item?.qtyBase ? renderQty(item?.qtyBase, item?.variant?.units ?? []) + ` (${item.qtyBase} ${item?.baseUnit?.name})` : "None"}</span></p>
                                        <div className="grid grid-cols-2 gap-2 mt-1">
                                            <div>
                                                <p className="text-sm font-medium mb-2">Export quantity</p>
                                                <div className="h-10 flex items-center overflow-hidden rounded-md border border-input bg-background w-full">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        className="rounded-none px-3"
                                                        onClick={() => onChangeQty(index, -1)}
                                                        disabled={(item.exportQty || 1) <= 1}
                                                    >
                                                        -
                                                    </Button>
                                                    <div className="min-w-10 border-x px-4 py-2 text-center font-medium grow">
                                                        {item.exportQty || 1}
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        className="rounded-none px-3"
                                                        onClick={() => onChangeQty(index, 1)}
                                                    >
                                                        +
                                                    </Button>
                                                </div>
                                                {(item?.exportQty * item?.exportUnit?.value > (item?.qtyBase ?? 0)) && <span className="text-destructive text-xs">Insufficient quantity</span>}
                                            </div>
                                            <div className="pt-1.5">
                                                <SelectForm id="exportUnit" name="exportUnit" options={getUnitOptions(item?.variant?.units ?? [])} title="Export unit" placeholder="Export Unit" value={item?.exportUnit?.name} onSelectChange={e => onChangeItem(index, "exportUnit", e)} className="data-[size=default]:h-full mt-1" required/>
                                            </div>
                                        </div>
                                    </>}
                                    {(item?.sellingPrice && item?.exportQty) ? <p>Total Cost: {item.exportQty} x {item.sellingPrice.price}{item.sellingPrice.currency.toUpperCase()} = <span className="font-bold">{(item.exportQty * item.sellingPrice.price).toFixed(2)}{item.sellingPrice.currency.toUpperCase()}</span></p> : null}
                                </div>
                            </div>
                        ))}
                    </div> : <div className="content-center min-h-25">No items selected</div>}
                </div>
                {!isUpdated && <Card className="mb-5 py-2">
                    <CardContent className="py-0 px-4 text-sm">
                        <p className="mb-2 font-medium">Total Amount</p>
                        <div className="space-y-1 text-left [&>p:last-child]:hidden">
                            <p>USD: <span className="font-bold">${totalAmount.usd}</span></p>
                            <p>KHR: <span className="font-bold">៛{totalAmount.khr}</span></p>
                            <p>KHR: <span className="font-bold">៛{getConvertedTotalAmountValues().khr}</span></p>
                        </div>
                    </CardContent>
                </Card>}
                {!isUpdated && <div className="flex gap-2">
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button className="w-full h-12" disabled={!form.isValid || !form.values.items.length || !checkIfSufficient()}>Create</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Export Confirmation</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This export is going to be priced at <b className="text-black">${getConvertedTotalAmountValues().usd}</b> or <b className="text-black">៛{getConvertedTotalAmountValues().khr}</b>
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => form.handleSubmit()}>Confirm Export</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>}
            </div>
        </div>
    </div>
}

export default ExportForm
