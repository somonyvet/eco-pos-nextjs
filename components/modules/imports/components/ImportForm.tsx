import React, {useEffect, useRef, useState} from "react";
import BackBtn from "@/components/modules/widgets/BackBtn";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import {useSupplier} from "@redux/hooks/supplierHook";
import SelectForm from "@/components/partials/forms/SelectForm";
import InputForm from "@/components/partials/forms/InputForm";
import {CurrencyOptions} from "@constants/options";
import {Button} from "@ui/button";
import {Card, CardContent, CardTitle} from "@ui/card";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import {useImport} from "@redux/hooks/importHook";
import * as Yup from "yup";
import {useFormik} from "formik";
import {ImportItemProps, InitialImport} from "@/components/types/import";
import {useProduct} from "@redux/hooks/productHook";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import {UnitProps} from "@/components/types/variant";
import BarcodeControl from "@/components/modules/widgets/BarcodeControl";
import {useRouter} from "next/router";
import {SelectProps} from "@/components/types/select";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {Check, CircleX, PackageCheck} from "lucide-react";
import {StatusEnum} from "@/components/types/enums/status.enum";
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
import Link from "next/link";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@ui/table";
import {convertCurrencyValue, getPriceByCurrency, USD_TO_KHR_RATE} from "@utils/currencyHelper";
import {getResolvedUnit} from "@utils/unitHelper";
import {useAuth} from "@redux/hooks/authHook";
import {RoleEnum} from "@/components/types/enums/role.enum";

const validationSchema = Yup.object().shape({
    importDate: Yup.date().required("Import date is required"),
    status: Yup.string().required("Status is required"),
    items: Yup.array().of(Yup.object().shape({
        variantId: Yup.string().required("Variant is required"),
        batchNumber: Yup.string().required("Batch number is required"),
        expiryDate: Yup.date().required("Expiry date is required"),
        importUnit: Yup.string().required("Import unit is required"),
        importQty: Yup.number().required("Import quantity is required"),
        importUnitCurrency: Yup.string().required("Import unit currency is required"),
        costPerImportUnit: Yup.number().positive().required("Cost per import unit is required"),
        // baseUnitCurrency: Yup.string().required("Base unit currency is required"),
        // costPerBaseUnit: Yup.number().positive().required("Cost per base unit is required"),
        sellingPrices: Yup.array().of(Yup.object().shape({
            unitName: Yup.string().required("Unit name is required"),
            currency: Yup.string().required("Currency is required"),
            price: Yup.number().positive().required("Price is required")
        }))
    }))
})

const generateBatchNumber = (sequence: number) => `BAT-${Date.now()}-${sequence}`;

const ImportForm = () => {
    const [barcodeValue, setBarcodeValue] = useState<string>("");
    const [supplierOptions, setSupplierOptions] = useState<SelectProps[]>([]);
    const {getAllSuppliers} = useSupplier();
    const {importObj, getImportById, createImport, updateImportStatus, updateImport} = useImport();
    const {getProductDetail} = useProduct();
    const router = useRouter();
    const barcodeRef = useRef<HTMLInputElement | null>(null);
    const batchSequenceRef = useRef(0);
    const {id} = router.query;
    const {user, getProfile} = useAuth();
    const isUpdated = !!id;
    const today = new Date().toISOString().split("T")[0];

    const form = useFormik({
        initialValues: {...importObj, importDate: importObj.importDate || today},
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            const {supplierId, ...payload} = values as any;
            if (supplierId)
                payload.supplierId = supplierId;
            createImport(payload).then(res => {
                resetForm({values: {...InitialImport, importDate: today}});
                return router.push(`/imports/${res._id}`);
            });
        }
    })
    const items = form.values.items;
    const changeable = form.values.status === StatusEnum.DRAFT;
    const canCancelImport = isUpdated && (changeable || (form.values.status === StatusEnum.CONFIRMED && user?.role === RoleEnum.ADMIN));
    const onChangeForm = (name: string, value: any) => form.setFieldValue(name, value);
    const onChangeItem = (index: number, name: string, value: any) => {
        onChangeForm(`items[${index}][${name}]`, value);
        if (name === "importUnit") {
            const baseUnit: any = typeof form.values.items[index].variant === "object"
                ? getResolvedUnit(form.values.items[index].variant.units.find(unit => unit.name === value), form.values.items[index].variant.units)
                : {};
            onChangeForm(`items[${index}].baseUnit.value`, baseUnit.value);
        }
    }
    const onRemoveItem = (index: number) => {
        onChangeForm("items", items.filter((_, itemIndex) => itemIndex !== index));
    }

    const onGetProductDetail = (index: number, barcode: string) => {
        getProductDetail(barcode).then(res => {
            const sellingPrices = res.units.map((unit: UnitProps) => ({unitName: unit.name, currency: CurrencyEnum.USD, price: ""}));
            const baseUnit = getResolvedUnit(res.units.find((unit: UnitProps) => unit.name === res.baseUnit), res.units);
            const currentBatchNumber = form.values.items[index]?.batchNumber;
            const batchNumber = currentBatchNumber?.trim()
                ? currentBatchNumber
                : generateBatchNumber(++batchSequenceRef.current);
            onChangeItem(index, "variant", res);
            onChangeItem(index, "variantId", res._id);
            onChangeItem(index, "batchNumber", batchNumber);
            onChangeItem(index, "baseUnit", baseUnit);
            onChangeItem(index, "sellingPrices", sellingPrices);
        })
        setBarcodeValue("");
        barcodeRef.current?.focus();
    }
    const getItemUnitOptions = (units: UnitProps[]): SelectProps[] => {
        return units.map(unit => ({label: unit.name, value: unit.name}));
    }
    const onChangeSellingPrices = (index: number, name: string, sellingPriceIndex: number, value: any) => {
        onChangeForm(`items[${index}][sellingPrices][${sellingPriceIndex}][${name}]`, value);
    }
    const onChangeSellingPriceCurrency = (index: number, sellingPriceIndex: number, currency: CurrencyEnum) => {
        const currentSellingPrice = form.values.items[index]?.sellingPrices?.[sellingPriceIndex];
        if (!currentSellingPrice) return;

        const nextPrice = getPriceByCurrency(currentSellingPrice.price, currentSellingPrice.currency, currency, form.values.exchangeRate);
        onChangeSellingPrices(index, "currency", sellingPriceIndex, currency);
        onChangeSellingPrices(index, "price", sellingPriceIndex, nextPrice);
    }
    const onChangeSellingPriceAmount = (index: number, sellingPriceIndex: number, currency: CurrencyEnum, value: string) => {
        onChangeSellingPrices(index, "currency", sellingPriceIndex, currency);
        onChangeSellingPrices(index, "price", sellingPriceIndex, value ? Number(value) : "");
    }
    const getConvertedTotalAmount = () => {
        const totalAmount = form.values.totalAmount;
        const totalUsd = Number(totalAmount?.usd ?? 0) + convertCurrencyValue(Number(totalAmount?.khr ?? 0), CurrencyEnum.KHR, CurrencyEnum.USD, form.values.exchangeRate);

        return {
            usd: Number(totalUsd.toFixed(2)),
            khr: convertCurrencyValue(totalUsd, CurrencyEnum.USD, CurrencyEnum.KHR, form.values.exchangeRate)
        };
    }

    const onConfirmImport = async () => {
        await updateImportStatus(String(id), "confirm").then(() => router.push("/imports"));
    }
    const onCancelImport = async () => {
        await updateImportStatus(String(id), "cancel").then(() => router.push("/imports"));
    }
    const onUpdateDraftImport = async () => {
        await updateImport(form.values).then(res => {
            form.resetForm({values: {...res, supplierId: res?.supplier?._id}});
        });
    }

    useEffect(() => {
        barcodeRef.current?.focus();
        if (!user)
            getProfile().catch(() => null);
        getAllSuppliers({status: true, fetchAll: true}).then(options => setSupplierOptions(options));
        // eslint-disable-next-line
    }, []);

    useEffect(() => {
        if (isUpdated) {
            getImportById(String(id)).then(res => {
                form.resetForm({values: {...res, supplierId: res?.supplier?._id, exchangeRate: res?.exchangeRate || USD_TO_KHR_RATE}});
            }).catch(() => router.push("/imports"))
        }
        // eslint-disable-next-line
    }, [isUpdated]);

    useEffect(() => {
        const nextItems = items.map(item => {
            if (!(item?.variant && typeof item.variant === "object")) return item;
            if (String(item.batchNumber ?? "").trim()) return item;

            return {...item, batchNumber: generateBatchNumber(++batchSequenceRef.current)};
        });
        const hasMissingBatchNumber = nextItems.some((item, index) => item.batchNumber !== items[index]?.batchNumber);

        if (hasMissingBatchNumber)
            onChangeForm("items", nextItems);
        // eslint-disable-next-line
    }, [items]);

    return <div className="h-full flex flex-col">
        <div className="mb-5 flex justify-between items-center gap-3">
            <BackBtn backRoute="/imports"/>
            {isUpdated && <div className="flex gap-2 justify-end">
                {changeable && <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button><PackageCheck/> Confirm</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Confirm</AlertDialogTitle>
                            <AlertDialogDescription>Are you sure to confirm this import? Once it is confirmed, this will add or update the stock!</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={onConfirmImport}>Confirm</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>}
                {canCancelImport && <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive"><CircleX/> Cancel</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Confirm</AlertDialogTitle>
                            <AlertDialogDescription>Are you sure to cancel this import? Once it is cancelled, it cannot be rollback!</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={onCancelImport}>Confirm</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>}
            </div>}
        </div>
        <div className="w-full">
            <DashboardWrapper className="pb-5" title="Stock In" action={(isUpdated && form.dirty && changeable) && <Button variant="default" className="rounded-[99rem]" onClick={onUpdateDraftImport}><Check/> Save</Button>}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {isUpdated && <div className="grid grid-cols-3 gap-2">
                        <p>Total Amount:</p>
                        <div className="col-span-2 [&>span:not(:first-child)]:hidden">
                            <span>${getConvertedTotalAmount().usd} / ៛{getConvertedTotalAmount().khr}</span>
                        </div>
                    </div>}
                    <InputForm
                        id="exchangeRate"
                        name="exchangeRate"
                        title="Exchange Rate"
                        suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">KHR/USD</span>}
                        inputProps={{
                            disabled: !changeable,
                            type: "number",
                            min: 1,
                            step: "1",
                            value: form.values.exchangeRate ?? USD_TO_KHR_RATE,
                            onChange: e => onChangeForm("exchangeRate", e.target.value ? Number(e.target.value) : USD_TO_KHR_RATE)
                        }}
                    />
                    {changeable && <BarcodeControl title="Enter product barcode" placeholder="Scan barcode to get product" value={barcodeValue} onChange={setBarcodeValue} onScan={barcode => onGetProductDetail(items.length, barcode)} ref={barcodeRef}/>}
                    {supplierOptions.length > 0 && <SelectForm id="supplierId" name="supplierId" options={supplierOptions} placeholder="Select supplier" title="Supplier" form={form} disabled={!changeable}/>}
                    <InputForm id="importDate" name="importDate" inputProps={{type: "date", disabled: !changeable}} title="Import date" form={form} required/>
                    {/*<InputForm as="textarea" id="note" title="Note" name="note" form={form} textareaProps={{disabled: !changeable}}/>*/}
                </div>
            </DashboardWrapper>
        </div>
        <Card className="my-5 py-2 grow flex flex-col">
            <CardContent className="p-0 grow flex flex-col">
                <div className="border-b py-3 px-6">
                    <CardTitle>Products</CardTitle>
                </div>
                <div className="overflow-auto grow px-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="min-w-60">Product</TableHead>
                                <TableHead className="min-w-44">Batch</TableHead>
                                <TableHead className="min-w-40">Expiry</TableHead>
                                <TableHead className="min-w-48">Import Unit</TableHead>
                                <TableHead className="min-w-40">Quantity</TableHead>
                                <TableHead className="min-w-40">Currency</TableHead>
                                <TableHead className="min-w-48">Cost / Unit</TableHead>
                                {isUpdated && form.values.status !== StatusEnum.DRAFT && <TableHead className="min-w-40">Total</TableHead>}
                                <TableHead className="min-w-[24rem]">Selling Prices</TableHead>
                                {changeable && <TableHead className="w-16 text-right">Action</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.map((item: ImportItemProps, index: number) => {
                                if (!(item?.variant && typeof item.variant === "object")) return null;

                                return <TableRow key={index} className="align-top">
                                    <TableCell>
                                        <div className="flex gap-3">
                                            <ImageFallback src={typeof item.variant.product?.image === "string" ? item.variant.product.image : ""} alt="product-img" width={56} height={56} className="h-14 w-14 rounded-md object-cover shrink-0"/>
                                            <div className="space-y-1">
                                                <p className="font-medium leading-5">{item.variant.name}</p>
                                                <p className="text-sm text-stone-500">{item.variant.product?.category?.name || "No category"}</p>
                                                <Link href={`/products/${item.variant.product?._id}`} className="text-sm underline text-blue-500">View product detail</Link>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <InputForm id="batchNumber" name="batchNumber" inputProps={{disabled: !changeable, readOnly: true, value: item.batchNumber}} className="mb-0" required/>
                                    </TableCell>
                                    <TableCell>
                                        <InputForm
                                            id="expiryDate"
                                            name="expiryDate"
                                            inputProps={{disabled: !changeable, value: item.expiryDate, type: changeable ? "date" : "text"}}
                                            onSelectDate={changeable ? (e => onChangeItem(index, "expiryDate", e)) : undefined}
                                            className="mb-0"
                                            required
                                        />
                                    </TableCell>
                                    <TableCell className="pt-7.5">
                                        <SelectForm id="importUnit" name="importUnit" value={item.importUnit} options={getItemUnitOptions(item.variant.units)} placeholder="Select unit" onSelectChange={e => onChangeItem(index, "importUnit", e)} required disabled={!changeable}/>
                                    </TableCell>
                                    <TableCell>
                                        <InputForm id="importQty" name="importQty" inputProps={{disabled: !changeable, value: item.importQty, type: "number", onChange: e => onChangeItem(index, "importQty", !e.target.value ? "" : Number(e.target.value))}} suffixIcon={item.importUnit && <span className="mr-3">{item.importUnit}</span>} className="mb-0" required/>
                                    </TableCell>
                                    <TableCell className="pt-7.5">
                                        <SelectForm id="importUnitCurrency" name="importUnitCurrency" options={CurrencyOptions} placeholder="Currency" value={item.importUnitCurrency} onSelectChange={e => onChangeItem(index, "importUnitCurrency", e)} required disabled={!changeable}/>
                                    </TableCell>
                                    <TableCell>
                                        <InputForm id="costPerImportUnit" name="costPerImportUnit" suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">{item.importUnitCurrency}</span>} inputProps={{disabled: !changeable, value: item.costPerImportUnit, type: "number", onChange: e => onChangeItem(index, "costPerImportUnit", !e.target.value ? "" : Number(e.target.value))}} className="mb-0" required/>
                                    </TableCell>
                                    {isUpdated && form.values.status !== StatusEnum.DRAFT && <TableCell>
                                        <InputForm id="totalCost" name="totalCost" suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">{item.totalCost?.currency}</span>} inputProps={{disabled: !changeable, value: item.totalCost?.total, type: "number"}} className="mb-0"/>
                                    </TableCell>}
                                    <TableCell>
                                        <div className="space-y-2 min-w-80">
                                            {item.sellingPrices.map((sellingPrice, spIndex) => (
                                                <div key={spIndex} className="grid grid-cols-[minmax(6rem,1fr)_minmax(7rem,1fr)_minmax(8rem,1fr)_minmax(8rem,1fr)] gap-2 items-start">
                                                    <InputForm id="unitName" name="unitName" inputProps={{value: sellingPrice.unitName, disabled: true}} className="mb-0"/>
                                                    <div className="mt-2">
                                                        <SelectForm id="currency" name="currency" options={CurrencyOptions} placeholder="Currency" value={sellingPrice.currency} onSelectChange={e => onChangeSellingPriceCurrency(index, spIndex, e as CurrencyEnum)} required disabled={!changeable}/>
                                                    </div>
                                                    <InputForm
                                                        id={`sellingPriceUsd-${index}-${spIndex}`}
                                                        name={`sellingPriceUsd-${index}-${spIndex}`}
                                                        suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">USD</span>}
                                                        inputProps={{
                                                            disabled: !changeable,
                                                            placeholder: "USD",
                                                            value: getPriceByCurrency(sellingPrice.price, sellingPrice.currency, CurrencyEnum.USD, form.values.exchangeRate),
                                                            type: "number",
                                                            onChange: e => onChangeSellingPriceAmount(index, spIndex, CurrencyEnum.USD, e.target.value),
                                                            step: "0.01"
                                                        }}
                                                        className="mb-0"
                                                        required
                                                    />
                                                    <InputForm
                                                        id={`sellingPriceKhr-${index}-${spIndex}`}
                                                        name={`sellingPriceKhr-${index}-${spIndex}`}
                                                        suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">KHR</span>}
                                                        inputProps={{
                                                            disabled: !changeable,
                                                            placeholder: "KHR",
                                                            value: getPriceByCurrency(sellingPrice.price, sellingPrice.currency, CurrencyEnum.KHR, form.values.exchangeRate),
                                                            type: "number",
                                                            onChange: e => onChangeSellingPriceAmount(index, spIndex, CurrencyEnum.KHR, e.target.value),
                                                            step: "1"
                                                        }}
                                                        className="mb-0"
                                                        required
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </TableCell>
                                    {changeable && <TableCell className="text-right">
                                        <DeleteBtn showAlertConfirm={false} onDelete={() => onRemoveItem(index)}/>
                                    </TableCell>}
                                </TableRow>
                            })}
                            {!items.some(item => item?.variant && typeof item.variant === "object") && (
                                <TableRow>
                                    <TableCell colSpan={8 + ((isUpdated && form.values.status !== StatusEnum.DRAFT) ? 1 : 0) + (changeable ? 1 : 0)} className="h-24 text-center text-stone-500">
                                        No products added
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
        {!isUpdated && <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
            <Button disabled={!form.isValid} onClick={() => form.handleSubmit()}>Create</Button>
        </div>}
    </div>
}

export default ImportForm
