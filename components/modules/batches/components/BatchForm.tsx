import React, {useEffect} from "react";
import BackBtn from "@/components/modules/widgets/BackBtn";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import {useBatch} from "@redux/hooks/batchHook";
import * as Yup from "yup";
import {useFormik} from "formik";
import {useRouter} from "next/router";
import InputForm from "@/components/partials/forms/InputForm";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import {format} from "date-fns";
import SelectForm from "@/components/partials/forms/SelectForm";
import {CurrencyOptions} from "@constants/options";
import {Button} from "@ui/button";
import {InitialBatch} from "@/components/types/batch";
import Link from "next/link";
import {CurrencyEnum} from "@/components/types/enums/currency.enum";
import {getPriceByCurrency, USD_TO_KHR_RATE} from "@utils/currencyHelper";

const validationSchema = Yup.object().shape({
    sellingPrices: Yup.array().of(Yup.object().shape({
        unitName: Yup.string().required("Unit name is required"),
        currency: Yup.string().required("Currency is required"),
        price: Yup.number().positive().required("Price is required")
    }))
})

const BatchForm = () => {
    const {batchObj, getBatchById, updateBatch} = useBatch();
    const router = useRouter();
    const {id} = router.query;

    const form = useFormik({
        initialValues: {sellingPrices: InitialBatch.sellingPrices, status: InitialBatch.status, exchangeRate: InitialBatch.exchangeRate},
        validationSchema,
        enableReinitialize: false,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            updateBatch(String(id), values).then(() => {
                resetForm({values});
            });
        }
    })

    const onChangeSellingPrices = (index: number, name: string, value: any) => form.setFieldValue(`sellingPrices[${index}][${name}]`, value);
    const onChangeSellingPriceCurrency = (index: number, currency: CurrencyEnum) => {
        const currentSellingPrice = form.values.sellingPrices[index];
        if (!currentSellingPrice) return;

        const nextPrice = getPriceByCurrency(currentSellingPrice.price, currentSellingPrice.currency, currency, form.values.exchangeRate);
        onChangeSellingPrices(index, "currency", currency);
        onChangeSellingPrices(index, "price", nextPrice);
    }
    const onChangeSellingPriceAmount = (index: number, currency: CurrencyEnum, value: string) => {
        onChangeSellingPrices(index, "currency", currency);
        onChangeSellingPrices(index, "price", value ? Number(value) : "");
    }

    useEffect(() => {
        if (id)
            getBatchById(String(id)).then(res => {
                form.resetForm({values: {...res, exchangeRate: res?.exchangeRate || USD_TO_KHR_RATE}});
            }).catch(() => router.push("/batches"));
        // eslint-disable-next-line
    }, [id]);

    return <React.Fragment>
        <div className="mb-5 flex justify-between items-center gap-3">
            <BackBtn/>
        </div>
        <div className="w-full">
            {batchObj.variant && typeof batchObj.variant === "object" && (
                <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <DashboardWrapper title={batchObj.variant.name}>
                            <div>
                                <ImageFallback src={typeof batchObj.variant.product?.image === "string" ? batchObj.variant.product.image : ""} alt="product-img" width={100} height={100} className="rounded-md object-cover"/>
                                <div className="mb-3.5">
                                    <Link href={`/products/${batchObj.variant.product?._id}`} className="text-sm underline text-blue-500">View product detail</Link>
                                </div>
                                <InputForm title="Product name" id="name" name="name" inputProps={{value: batchObj.variant.name, disabled: true}}/>
                                <InputForm title="Category" id="category" name="category" inputProps={{value: batchObj.variant.product?.category?.name, disabled: true}}/>
                            </div>
                        </DashboardWrapper>
                        <DashboardWrapper title="Import Information">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                <InputForm title="Import no" id="importNo" name="importNo" inputProps={{value: batchObj.importNo, disabled: true}}/>
                                <InputForm title="Import date" id="importDate" name="importDate" inputProps={{value: batchObj.importDate, disabled: true}}/>
                                <InputForm title="Batch number" id="batchNumber" name="batchNumber" inputProps={{value: batchObj.batchNumber, disabled: true}}/>
                                {/*<InputForm title="Expiry date" id="expiryDate" name="expiryDate" inputProps={{value: batchObj.expiryDate, disabled: true}}/>*/}
                                <InputForm title="Supplier" id="supplier" name="supplier" inputProps={{value: batchObj.supplier?.name || "NA", disabled: true}}/>
                                <InputForm title="Last update" id="updatedAt" name="updatedAt" inputProps={{value: format(batchObj.updatedAt as string, "yyyy-MM-dd"), disabled: true}}/>
                            </div>
                        </DashboardWrapper>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                        <DashboardWrapper title="Selling Prices">
                            <InputForm
                                title="Exchange Rate"
                                id="exchangeRate"
                                name="exchangeRate"
                                suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">KHR/USD</span>}
                                inputProps={{
                                    type: "number",
                                    min: 1,
                                    step: "1",
                                    value: form.values.exchangeRate ?? USD_TO_KHR_RATE,
                                    onChange: e => form.setFieldValue("exchangeRate", e.target.value ? Number(e.target.value) : USD_TO_KHR_RATE)
                                }}
                            />
                            {/*<InputForm title="Quantity in stock" id="qtyBase" name="qtyBase" inputProps={{value: renderQty(batchObj.qtyBase, batchObj.variant.units), disabled: true}}/>*/}
                            {form.values.sellingPrices.map((sellingPrice, spIndex) => (
                                <div key={spIndex} className="grid grid-cols-4 gap-5 items-end">
                                    <InputForm id="unitName" name="unitName" inputProps={{value: sellingPrice.unitName, disabled: true}}/>
                                    <div className="mt-1.5">
                                        <SelectForm id="currency" name="currency" options={CurrencyOptions} placeholder="Select currency" value={sellingPrice.currency} onSelectChange={e => onChangeSellingPriceCurrency(spIndex, e as CurrencyEnum)} required/>
                                    </div>
                                    <InputForm
                                        id={`costPerBaseUnitUsd-${spIndex}`}
                                        name={`costPerBaseUnitUsd-${spIndex}`}
                                        suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">USD</span>}
                                        inputProps={{
                                            type: "number",
                                            placeholder: "USD",
                                            value: getPriceByCurrency(sellingPrice.price, sellingPrice.currency, CurrencyEnum.USD, form.values.exchangeRate),
                                            onChange: e => onChangeSellingPriceAmount(spIndex, CurrencyEnum.USD, e.target.value),
                                            step: "0.01"
                                        }}
                                        required
                                    />
                                    <InputForm
                                        id={`costPerBaseUnitKhr-${spIndex}`}
                                        name={`costPerBaseUnitKhr-${spIndex}`}
                                        suffixIcon={<span className="text-xs text-stone-500 mr-3 uppercase">KHR</span>}
                                        inputProps={{
                                            type: "number",
                                            placeholder: "KHR",
                                            value: getPriceByCurrency(sellingPrice.price, sellingPrice.currency, CurrencyEnum.KHR, form.values.exchangeRate),
                                            onChange: e => onChangeSellingPriceAmount(spIndex, CurrencyEnum.KHR, e.target.value),
                                            step: "1"
                                        }}
                                        required
                                    />
                                </div>
                            ))}
                        </DashboardWrapper>
                    </div>
                </div>
            )}
        </div>
        <div className="flex gap-2 justify-end mb-4">
            <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
            <Button disabled={!(form.isValid && form.dirty)} onClick={() => form.handleSubmit()}>Save the update</Button>
        </div>
    </React.Fragment>
}

export default BatchForm
