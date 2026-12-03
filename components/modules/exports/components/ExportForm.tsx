import React, {useEffect, useRef, useState} from "react";
import BackBtn from "@/components/modules/widgets/BackBtn";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import {Button} from "@ui/button";
import * as Yup from "yup";
import {useFormik} from "formik";
import {useRouter} from "next/router";
import {CardTitle} from "@ui/card";
import {Command, CommandDialog, CommandEmpty, CommandGroup, CommandItem, CommandList} from "@ui/command";
import InputForm from "@/components/partials/forms/InputForm";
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
import {convertCurrencyValue} from "@utils/currencyHelper";
import {getResolvedUnit, getResolvedUnits} from "@utils/unitHelper";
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

const validationSchema = Yup.object().shape({
    items: Yup.array().of(Yup.object().shape({
        exportUnit: Yup.object().shape({
            name: Yup.string().required(),
            value: Yup.number().required()
        }).required("Export unit is required"),
        exportQty: Yup.number().required("Export quantity is required"),
    }))
})

const getAllocationBatch = (item: any) => {
    const batch = item?.allocations?.[0]?.batch;
    return batch && typeof batch === "object" ? batch : null;
}

const getProductName = (item: any) => item?.variant?.product?.name || "Deleted product";

const getProductImage = (item: any) => typeof item?.variant?.product?.image === "string" ? item.variant.product.image : "";

const getBatchNumber = (item: any, isUpdated: boolean) => {
    if (!isUpdated)
        return item?.batchNumber || "Unknown batch";

    return getAllocationBatch(item)?.batchNumber || "Deleted batch";
}

const getExpiryDate = (item: any, isUpdated: boolean) => {
    if (!isUpdated)
        return item?.expiryDate || "Unknown expiry date";

    return getAllocationBatch(item)?.expiryDate || "Deleted batch";
}

const ExportForm = () => {
    const [open, setOpen] = useState<boolean>(false);
    const [selectedBatches, setSelectedBatches] = useState<BatchProps[]>([]);
    const [barcodeValue, setBarcodeValue] = useState<string>("");
    const router = useRouter();
    const {exportObj, getExportById, createExport} = useExport();
    const {searchBatchesByBarcode} = useBatch();
    const {alertError} = useAlert();
    const {id} = router.query;
    const isUpdated = !!id;
    const barcodeRef = useRef<HTMLInputElement | null>(null);

    const form = useFormik({
        initialValues: exportObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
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

            createExport(payload as ExportProps).then(() => {
                resetForm({values: InitialExport});
                return router.push("/exports");
            });
        }
    })

    const getConvertedTotalAmount = () => {
        return form.values.items.reduce((totals, item: any) => {
            if (!item?.sellingPrice)
                return totals;

            const exportUnitValue = isUpdated ? Number(item?.baseQty ?? 0) / Number(item?.exportQty ?? 1) : item.exportUnit.value;
            const baseQty = item.exportQty * exportUnitValue;
            const totalPrice = baseQty * item.sellingPrice.price;
            const exchangeRate = isUpdated ? getAllocationBatch(item)?.exchangeRate : item?.exchangeRate;

            return {
                usd: Number((totals.usd + convertCurrencyValue(totalPrice, item.sellingPrice.currency, CurrencyEnum.USD, exchangeRate)).toFixed(2)),
                khr: totals.khr + convertCurrencyValue(totalPrice, item.sellingPrice.currency, CurrencyEnum.KHR, exchangeRate)
            };
        }, {usd: 0, khr: 0});
    }
    const getItemTotalCost = (item: any) => {
        if (!item?.sellingPrice || !item?.exportQty)
            return null;

        const totalPrice = item.exportQty * item.sellingPrice.price;
        const exchangeRate = isUpdated ? getAllocationBatch(item)?.exchangeRate : item?.exchangeRate;

        return {
            base: totalPrice,
            currency: item.sellingPrice.currency,
            usd: convertCurrencyValue(totalPrice, item.sellingPrice.currency, CurrencyEnum.USD, exchangeRate),
            khr: convertCurrencyValue(totalPrice, item.sellingPrice.currency, CurrencyEnum.KHR, exchangeRate)
        };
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
        form.setFieldValue("items", [...form.values.items, batch]);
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
    const getUnitOptions = (units: UnitProps[]) => {
        return getResolvedUnits(units).map(unit => ({label: unit.name, value: unit.name}));
    }
    const checkIfSufficient = () => {
        return form.values.items.every((item: any) => item.exportQty * item.exportUnit?.value <= item.qtyBase);
    }

    useEffect(() => {
        barcodeRef.current?.focus();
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

    const totalAmount = getConvertedTotalAmount();

    return <React.Fragment>
        <div className="mb-5 flex justify-between items-center gap-3">
            <BackBtn backRoute="/exports"/>
        </div>
        <div className="w-full">
            <DashboardWrapper title={"Stock Out" + (isUpdated ? `: ${form.values.exportNo}` : null)} className="pb-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <div className="flex gap-3 justify-between items-center">
                            <CardTitle>Selected Items</CardTitle>
                            <div>
                                {!isUpdated && <BarcodeControl placeholder="Scan product barcode..." value={barcodeValue} onChange={setBarcodeValue} onScan={onSearchBatches} ref={barcodeRef}/>}
                                <CommandDialog open={open} onOpenChange={setOpen}>
                                    <Command>
                                        <CommandList className="mb-3">
                                            {selectedBatches.length ? ( <CommandGroup heading="Product Name | Batch No | Import Date | Expiry Date | Stock Quantity">
                                                {selectedBatches.map(batch => {{
                                                    const {batchNumber, importDate, expiryDate, variant, qtyBase, baseUnit} = batch;
                                                    return <CommandItem key={batchNumber} onSelect={() => onSelectBatch(batch)} className="mx-2 cursor-pointer">{variant?.product?.name || "Deleted product"} | {batchNumber} | {importDate} | {expiryDate} | {`${qtyBase} ${baseUnit.name}`}</CommandItem>
                                                }})}
                                                </CommandGroup>
                                            ) : (
                                                <CommandEmpty>No results found.</CommandEmpty>
                                            )}
                                        </CommandList>
                                    </Command>
                                </CommandDialog>
                            </div>
                        </div>
                        <div className="mt-5 bg-stone-50 text-sm text-center rounded-lg overflow-hidden">
                            {form.values.items.length ? <div className="divide-y">
                                {form.values.items.map((item: any, index: number) => (
                                    <div key={index} className="flex gap-4 relative p-3">
                                        {!isUpdated && (
                                            <div className="absolute right-0 top-0">
                                                <DeleteBtn showAlertConfirm={false} onDelete={() => onRemoveItem(index)}/>
                                            </div>
                                        )}
                                        <ImageFallback src={getProductImage(item)} alt="product-img" width={100} height={100} className="w-25 h-auto rounded-md object-contain"/>
                                        <div className="text-start space-y-2">
                                            <p>Name: <span className="font-bold">{getProductName(item)}</span></p>
                                            <p>Batch No: <span className="font-bold">{getBatchNumber(item, isUpdated)}</span></p>
                                            <p>Expiry Date: <span className="font-bold">{getExpiryDate(item, isUpdated)}</span></p>
                                            {isUpdated ? <>
                                                <p>Export Quantity: <span className="font-bold">{item.exportQty} {item.exportUnit}</span></p>
                                            </> : <>
                                                <p>Quantity in Stock: <span className="font-bold">{item?.qtyBase ? renderQty(item?.qtyBase, item?.variant?.units ?? []) + ` (${item.qtyBase} ${item?.baseUnit?.name})` : "None"}</span></p>
                                                <div className="grid grid-cols-2 gap-3 mt-2">
                                                    <SelectForm id="exportUnit" name="exportUnit" options={getUnitOptions(item?.variant?.units ?? [])} title="Export unit" placeholder="Select export unit" value={item?.exportUnit?.name} onSelectChange={e => onChangeItem(index, "exportUnit", e)} required/>
                                                    <div>
                                                        <InputForm id="exportQty" name="exportQty" title="Export quantity" inputProps={{value: item.exportQty, type: "number", onChange: e => onChangeItem(index, "exportQty", !e.target.value ? "" : Number(e.target.value))}} className="mb-0" suffixIcon={item?.exportUnit && <span className="mr-3">{item.exportUnit.name}</span>} required/>
                                                        {(item?.exportQty * item?.exportUnit?.value > (item?.qtyBase ?? 0)) && <span className="text-destructive text-xs">Insufficient quantity</span>}
                                                    </div>
                                                </div>
                                            </>}
                                            {(() => {
                                                const itemTotalCost = getItemTotalCost(item);

                                                if (!itemTotalCost) return null;

                                                return (
                                                    <p>
                                                        Total Cost: {item.exportQty} x {item.sellingPrice.price}{item.sellingPrice.currency.toUpperCase()} = <span className="font-bold">{itemTotalCost.base}{itemTotalCost.currency.toUpperCase()}</span> ({itemTotalCost.usd}USD / {itemTotalCost.khr}KHR)
                                                    </p>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                ))}
                            </div> : <div className="content-center min-h-25">No items selected</div>}
                        </div>
                    </div>
                    <div>
                        <CardTitle>Export Information</CardTitle>
                        <div className="mt-5">
                            {isUpdated ? <div className="text-sm space-y-5">
                                <p>Customer <br/><span className="font-bold">{form.values.customer || "NA"}</span></p>
                                <p>Note <br/><span className="font-bold">{form.values.note || "NA"}</span></p>
                                <p>Export Date <br/><span className="font-bold">{form.values?.createdAt?.slice(0, 10) || "NA"}</span></p>
                                <div className="flex gap-3">
                                    <p>Total Amount</p>
                                    <div className="[&>span:first-child]:hidden [&>span:nth-of-type(n+4)]:hidden [&>br:nth-of-type(n+2)]:hidden">
                                        <span className="font-bold">${totalAmount.usd} / ៛{totalAmount.khr}</span>
                                        <span className="font-bold">${totalAmount.usd}</span>
                                        <br/>
                                        <span className="font-bold">៛{totalAmount.khr}</span>
                                        <br/>
                                        <span className="font-bold">៛{totalAmount.khr}</span>
                                        <br/>
                                        <span className="font-bold">៛{totalAmount.khr}</span>
                                        <br/>
                                        <span className="font-bold">៛{form.values.totalAmount?.khr}</span>
                                    </div>
                                </div>
                            </div> : <>
                                <InputForm id="customer" name="customer" title="Customer" form={form} inputProps={{disabled: isUpdated}}/>
                                <InputForm id="note" name="note" title="Note" as="textarea" form={form} textareaProps={{disabled: isUpdated}}/>
                            </>}
                        </div>
                    </div>
                </div>
            </DashboardWrapper>
        </div>
        {!isUpdated && <div className="flex gap-2 justify-end mt-5">
            <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button disabled={!form.isValid || !form.values.items.length || !checkIfSufficient()}>Create</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Export Confirmation</AlertDialogTitle>
                        <AlertDialogDescription>This export is going to be priced at <b className="text-black">${totalAmount.usd}</b> or <b className="text-black">៛{totalAmount.khr}</b></AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => form.handleSubmit()}>Confirm Export</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>}
    </React.Fragment>
}

export default ExportForm
