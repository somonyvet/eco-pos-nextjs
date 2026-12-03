import React, {ChangeEvent, useEffect, useMemo, useRef, useState} from "react";
import {Button} from "@ui/button";
import * as Yup from "yup";
import {useProduct} from "@redux/hooks/productHook";
import {useFormik} from "formik";
import InputForm from "@/components/partials/forms/InputForm";
import {InitialProduct, ProductProps} from "@/components/types/product";
import SelectForm from "@/components/partials/forms/SelectForm";
import {Status} from "@constants/options";
import {useCategory} from "@redux/hooks/categoryHook";
import FileForm from "@/components/partials/forms/FileForm";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import DeleteBtn from "@/components/modules/widgets/DeleteBtn";
import {useFile} from "@redux/hooks/fileHook";
import {Label} from "@ui/label";
import {Check, FileSpreadsheet, LoaderCircle, Plus} from "lucide-react";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import BackBtn from "@/components/modules/widgets/BackBtn";
import {useRouter} from "next/router";
import {Card, CardContent, CardFooter} from "@ui/card";
import {InitialUnit, InitialVariant, VariantProps} from "@/components/types/variant";
import {FileProps} from "@/components/types/file";
import _ from "lodash";
import BarcodeControl from "@/components/modules/widgets/BarcodeControl";
import {SelectProps} from "@/components/types/select";
import {useAlert} from "@/lib/sweetalert";
import {useUnit} from "@redux/hooks/unitHook";
import UnitForm from "@/components/modules/units/components/UnitForm";
import {InitialUnit as InitialUnitOption, UnitProps as UnitOptionProps} from "@/components/types/unit";
import {getUnitBaseValue, hydrateVariantUnits} from "@utils/unitHelper";

const productSchema = Yup.object().shape({
    name: Yup.string().required("Product name is required"),
    categoryId: Yup.string().required("Category is required")
})

const variantSchema = Yup.object().shape({
    name: Yup.string().required("Variant name is required"),
    barcode: Yup.string().required("Barcode is required"),
    baseUnit: Yup.string().required("Base unit is required"),
    lowStockThreshold: Yup.number()
        .typeError("Low stock threshold is required")
        .required("Low stock threshold is required")
        .integer("Low stock threshold must be integer")
        .min(0, "Low stock threshold must be greater than or equal to 0"),
    units: Yup.array().of(Yup.object().shape({
        name: Yup.string().required("Unit name is required"),
        value: Yup.number().required("Unit value is required")
            .integer("Unit value must be integer")
            .min(1)
            .positive("Unit value must be greater than 0"),
        compareUnit: Yup.string().required("Compared unit is required")
    }))
})

const variantListSchema = Yup.object().shape({
    variants: Yup.array().of(variantSchema)
})

const ProductForm = () => {
    const [fileId, setFileId] = useState<string>();
    const [isProductImageRemoved, setIsProductImageRemoved] = useState(false);
    const [categoryOptions, setCategoryOptions] = useState<SelectProps[]>([]);
    const [unitOptions, setUnitOptions] = useState<SelectProps[]>([]);
    const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
    const [activeUnitField, setActiveUnitField] = useState<{ variantIndex: number; unitIndex: number } | null>(null);
    const [isImportingProducts, setIsImportingProducts] = useState(false);
    const {alertError} = useAlert();
    const {productObj, createProduct, importProducts, getProductDetail, updateProduct, getProductVariants, updateProductVariant, deleteVariant} = useProduct();
    const {getAllCategories} = useCategory();
    const {deleteFile} = useFile();
    const {getAllUnits, onSetUnitObj} = useUnit();
    const router = useRouter();
    const cacheVariantList = useRef<VariantProps[]>([]);
    const {id} = router.query;
    const isUpdated = !!id;

    const form = useFormik({
        initialValues: productObj,
        validationSchema: productSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: () => {}
    })
    const InitialVariantValues = useMemo(() => ({
        variants: [{
            ...InitialVariant,
            units: [{...InitialVariant.units[0], value: 1}]
        }]
    }), []);
    const variantListForm = useFormik({
        initialValues: InitialVariantValues,
        validationSchema: variantListSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: () => {}
    })
    const variantList = variantListForm.values.variants;

    const onChangeFormValue = (key: string, value: any) => form.setFieldValue(key, value);
    const normalizeProductImage = (image: ProductProps["image"]) => image ?? "";
    const updateProductBarcode = async (value: string) => {
        // onChangeFormValue("barcode", value);
        await getProductDetail(value, false).then(() => {
            alertError("Barcode already belongs to a product");
        }).catch(() => {
            variantListForm.setFieldValue("variants[0].barcode", value);
        })
    }
    const onChangeStatus = (value: string) => onChangeFormValue("status", !!Number(value));
    const onChangeProductName = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        onChangeFormValue("name", value);
        if (variantList.length == 1)
            variantListForm.setFieldValue("variants[0].name", value);
    }
    const setProductImage = (urls: FileProps[]) => {
        onChangeFormValue("image", urls[0].url);
        setFileId(urls[0].fileId);
        setIsProductImageRemoved(false);
    }
    const removeProductImage = async () => {
        if (fileId)
            await deleteFile(fileId);

        await onChangeFormValue("image", "");
        setFileId(undefined);
        setIsProductImageRemoved(true);
    }

    // const onAddVariant = () => variantListForm.setFieldValue("variants", [...variantList, InitialVariant]);
    const removeVariant = async (index: number) => {
        if (variantList[index]?._id)
            await deleteVariant(String(id), variantList[index]._id);
        const variants = variantList;
        variants.splice(index, 1);
        await variantListForm.setFieldValue("variants", variants);
    }
    const onChangeVariant = (index: number, name: string, value: any) => {
        if (name === "baseUnit") {
            const previousBaseUnit = variantList[index].baseUnit;
            const nextUnits = variantList[index].units.map((unit, unitIndex) => {
                if (unitIndex === 0)
                    return {...unit, name: value, value: 1, compareUnit: value};

                if (!unit.compareUnit || unit.compareUnit === previousBaseUnit)
                    return {...unit, compareUnit: value};

                return unit;
            });

            variantListForm.setFieldValue(`variants[${index}].units`, nextUnits);
        }

        variantListForm.setFieldValue(`variants[${index}][${name}]`, value);
    }
    // const removeVariantImage = async (variantIndex: number) => {
    //     const currentImage = variantList[variantIndex].image;
    //     if (currentImage && typeof currentImage !== "string")
    //         await deleteFile(String(currentImage?.fileId));
    //     onChangeVariant(variantIndex, "image", InitialVariant.image);
    // }
    const onAddUnit = (variantIndex: number) => {
        const data = [...variantList[variantIndex].units, {...InitialUnit, compareUnit: variantList[variantIndex].baseUnit}];
        variantListForm.setFieldValue(`variants[${variantIndex}].units`, data);
    }
    const removeUnit = (variantIndex: number, index: number) => {
        const currentVariant = variantList[variantIndex];
        const currentUnits = currentVariant.units;
        const removedUnit = currentUnits[index];
        const nextUnits = currentUnits
            .filter((_, i) => i !== index)
            .map(unit => {
                if (unit.compareUnit !== removedUnit.name)
                    return unit;

                return {
                    ...unit,
                    value: getUnitBaseValue(unit, currentUnits),
                    compareUnit: currentVariant.baseUnit
                };
            });

        variantListForm.setFieldValue(`variants[${variantIndex}].units`, hydrateVariantUnits(nextUnits, currentVariant.baseUnit));
    }
    const onChangeUnit = (e: ChangeEvent<HTMLInputElement>, name: string, variantIndex: number, index: number) => {
        const value = e.target.value;
        const data = name === "name" ? value : isNaN(parseInt(value)) ? "" : parseInt(value);
        variantListForm.setFieldValue(`variants[${variantIndex}].units[${index}][${name}]`, data);
    }
    const onSelectUnit = (variantIndex: number, index: number, value: string) => {
        const selectedUnit = unitOptions.find(option => option.value === value);
        const currentUnits = variantList[variantIndex].units;
        const previousName = currentUnits[index]?.name;
        const nextName = selectedUnit?.label ?? value;
        const nextUnits = currentUnits.map((unit, unitIndex) => {
            if (unitIndex === index)
                return {...unit, name: nextName};

            if (unit.compareUnit === previousName)
                return {...unit, compareUnit: nextName};

            return unit;
        });

        variantListForm.setFieldValue(`variants[${variantIndex}].units`, nextUnits);
    }
    const onSelectCompareUnit = (variantIndex: number, index: number, value: string) => {
        variantListForm.setFieldValue(`variants[${variantIndex}].units[${index}].compareUnit`, value);
    }
    const onOpenCreateUnitModal = (variantIndex: number, unitIndex: number) => {
        onSetUnitObj(InitialUnitOption);
        setActiveUnitField({variantIndex, unitIndex});
        setIsUnitModalOpen(true);
    }
    const onCloseCreateUnitModal = (value: boolean) => {
        setIsUnitModalOpen(value);
        if (!value) {
            setActiveUnitField(null);
            onSetUnitObj(InitialUnitOption);
        }
    }
    const onCreateUnitSuccess = (unit: UnitOptionProps) => {
        setUnitOptions(prev => {
            const nextOptions = prev.filter(option => option.value !== unit._id);
            return [{label: unit.name, value: unit._id}, ...nextOptions];
        });

        if (activeUnitField) {
            const {variantIndex, unitIndex} = activeUnitField;
            if (unitIndex === -1) {
                onChangeVariant(variantIndex, "baseUnit", unit.name);
            } else {
                variantListForm.setFieldValue(`variants[${variantIndex}].units[${unitIndex}].name`, unit.name);
            }
        }

        onCloseCreateUnitModal(false);
    }
    const getUnitSelectOptions = (variantIndex: number, unitIndex: number) => [
        ...unitOptions,
        {label: "Add new", icon: <Plus/>, value: "addNew", onAction: () => onOpenCreateUnitModal(variantIndex, unitIndex)}
    ];
    const getCompareUnitOptions = (variantIndex: number, unitIndex: number) => {
        return variantList[variantIndex].units
            .slice(0, unitIndex)
            .map(unit => ({label: unit.name, value: unit.name}))
            .filter(unit => !!unit.value);
    }
    const getSelectedUnitValue = (unitName: string) => unitOptions.find(option => option.label === unitName)?.value;

    const onCreateProduct = async () => {
        const payload = {...form.values, ...variantListForm.values, category: form.values.categoryId} as Record<string, any>;
        delete payload["categoryId"];
        payload.image = isProductImageRemoved ? "" : normalizeProductImage(form.values.image);
        payload.variants = payload.variants.map((variant: VariantProps) => {
            const image = variant.image;

            if (image !== null && typeof image !== "string")
                return {...variant, image: image.url}

            return variant;
        });
        payload.variants = payload.variants.map((variant: VariantProps) => ({
            ...variant,
            units: hydrateVariantUnits(variant.units, variant.baseUnit)
        }));

        await createProduct(payload as ProductProps & {variants: VariantProps[]}).then(() => {
            form.resetForm({values: InitialProduct});
            variantListForm.resetForm({values: InitialVariantValues});
            setIsProductImageRemoved(false);
            router.push("/products");
        })
    }

    const onImportProducts = async (files: File[]) => {
        const excelFile = files[0];
        if (!excelFile)
            return;

        const formData = new FormData();
        formData.append("file", excelFile);
        setIsImportingProducts(true);

        await importProducts(formData).then(() => {
            router.push("/products");
        }).finally(() => {
            setIsImportingProducts(false);
        })
    }

    const onUpdateProduct = async () => {
        const payload = {...form.values, category: form.values.categoryId} as Record<string, any>;
        delete payload["categoryId"];
        payload.image = isProductImageRemoved ? "" : normalizeProductImage(form.values.image);

        await updateProduct(payload as ProductProps).then(res => {
            form.resetForm({values: {...res, categoryId: res.category._id}});
            setIsProductImageRemoved(false);
        });
    }

    const onUpdateVariant = async (index: number, payload: VariantProps) => {
        const nextPayload = {
            ...payload,
            units: hydrateVariantUnits(payload.units, payload.baseUnit)
        };

        await updateProductVariant(String(id), nextPayload).then(data => {
            variantListForm.setFieldValue(`variants[${index}]`, data);
            cacheVariantList.current[index] = data;
        });
    }
    const validateUnits = (variant: VariantProps) => variant.units.every((unit, index) => unit.name && unit.value && (index === 0 || unit.compareUnit));
    const hasValidLowStockThreshold = (variant: VariantProps) => Number.isInteger(variant.lowStockThreshold) && Number(variant.lowStockThreshold) >= 0;
    const compareIfVariantEqual = (index: number) => _.isEqual(variantList[index], cacheVariantList.current[index]);

    useEffect(() => {
        getAllCategories({status: true, fetchAll: true}).then(options => setCategoryOptions(options));
        getAllUnits({fetchAll: true}).then(options => setUnitOptions(options ?? []));
        // eslint-disable-next-line
    }, []);

    useEffect(() => {
        if (isUpdated) {
            const productId = String(id);
            getProductDetail(productId).then(res => {
                form.resetForm({values: res});
                setIsProductImageRemoved(false);
                setFileId(undefined);
                getProductVariants(productId).then(data => {
                    const normalizedData = data.map((variant: VariantProps) => ({
                        ...variant,
                        units: hydrateVariantUnits(variant.units, variant.baseUnit)
                    }));
                    variantListForm.resetForm({values: {variants: normalizedData}});
                    cacheVariantList.current = normalizedData;
                })
            }).catch(() => router.push("/products"))
        }
        // eslint-disable-next-line
    }, [isUpdated]);

    return <React.Fragment>
        <div className="mb-5">
            <BackBtn/>
        </div>
        {!isUpdated && <Card className="mb-5 gap-0">
            <CardContent className="space-y-4 pt-6">
                <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 text-emerald-700 p-2">
                        <FileSpreadsheet className="size-5"/>
                    </div>
                    <div>
                        <h2 className="font-semibold text-base">Import Products From Excel</h2>
                        <p className="text-sm text-muted-foreground">
                            Drop `.xlsx` or `.xls` or `.csv` file here to create products and variants in bulk. Each row represents one variant.
                        </p>
                    </div>
                </div>
                <FileForm
                    id="product-import"
                    title="Excel File"
                    text="Columns: productName, category or categoryId, manufacturer, image, barcode, description, baseUnit, lowStockThreshold, then simplified unit columns like unit2, value2, unit3, value3. Imported variant name will use productName. Example: baseUnit=Tablet, unit2=Box, value2=10 means 1 Box = 10 Tablet. If category is a new name, it will be created automatically. Legacy `units` format is still supported."
                    className="w-full h-36"
                    type={{
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
                        "application/vnd.ms-excel": [".xls", ".csv"],
                    }}
                    maxSize={10}
                    autoUpload={false}
                    onDropFiles={onImportProducts}
                />
                <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <p>Repeated `productName` rows are grouped into one product. Product-level fields must match across those rows.</p>
                    {isImportingProducts && <div className="flex items-center gap-2 text-foreground">
                        <LoaderCircle className="size-4 animate-spin"/>
                        <span>Importing...</span>
                    </div>}
                </div>
            </CardContent>
        </Card>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <DashboardWrapper title={`${isUpdated ? "Update" : "Create"} Product`} action={isUpdated && <>
                <Button type="button" disabled={!form.dirty || !form.isValid} onClick={onUpdateProduct}><Check/> Save</Button>
            </>}>
                <form>
                    <div>
                        <div className="grid grid-cols-1 gap-3.5 items-start">
                            <InputForm id="name" title="Name" form={form} name="name" inputProps={{onChange: variantList.length === 1 ? onChangeProductName : undefined}} required/>
                            {categoryOptions.length > 0 && <SelectForm id="categoryId" name="categoryId" options={categoryOptions} form={form} placeholder="Select category" value={form.values.categoryId} title="Category" required/>}
                        </div>
                        <div className="grid grid-cols-1 gap-3.5 items-end">
                            {/*<InputForm id="barcode" title="Barcode" form={form} name="barcode" suffixLabel={<ScanBtn label="Scan barcode" size="sm" onClick={() => setScanOpen(true)}/>}/>*/}
                            <InputForm id="manufacturer" title="Manufacturer" form={form} name="manufacturer"/>
                            {isUpdated && <SelectForm id="status" name="status" options={Status} form={form} placeholder="table.columns.status" value={String(Number(form.values.status))} title="table.columns.status" onSelectChange={onChangeStatus} required/>}
                        </div>
                        {form.values.image ? <div className="relative w-25 h-25 rounded-md overflow-hidden mb-3.5">
                            <DeleteBtn showAlertConfirm={false} className="absolute top-0 right-0 z-1" onDelete={removeProductImage}/>
                            <ImageFallback src={form.values.image} alt="product-image" width={100} height={100} fill/>
                        </div> : <FileForm id="image" title="Image" callback={setProductImage}/>}
                        {/*<div className="mt-5">*/}
                        {/*    <Button className="rounded-[99rem]" onClick={onAddVariant} type="button"><Plus/> Add variant</Button>*/}
                        {/*</div>*/}
                    </div>
                </form>
            </DashboardWrapper>
            <DashboardWrapper title="Product Variants" className="pb-5">
                <div className="grid grid-cols-1 gap-3.5">
                    {variantList.map((variant, index) => (
                        <Card key={index} className="relative">
                            {variantList.length > 1 && <div className="absolute top-1 right-1">
                                <DeleteBtn showAlertConfirm={!!variant?._id} onDelete={() => removeVariant(index)}/>
                            </div>}
                            <CardContent>
                                <InputForm id="name" title="Name" name="name" inputProps={{disabled: variantList.length === 1, value: variant.name, onChange: e => onChangeVariant(index, "name", e.target.value)}} required/>
                                <div className="mb-3 5">
                                    <BarcodeControl title="Barcode" value={variant.barcode} onChange={barcode => onChangeVariant(index, "barcode", barcode)} onScan={updateProductBarcode}/>
                                </div>
                                <SelectForm
                                    id={`baseUnit-${index}`}
                                    name="baseUnit"
                                    options={[
                                        ...unitOptions,
                                        {label: "Add new", icon: <Plus/>, value: "addNew", onAction: () => onOpenCreateUnitModal(index, -1)}
                                    ]}
                                    placeholder="Select base unit"
                                    title="Base Unit"
                                    value={getSelectedUnitValue(variant.baseUnit)}
                                    onSelectChange={value => {
                                        const selectedUnit = unitOptions.find(option => option.value === value);
                                        onChangeVariant(index, "baseUnit", selectedUnit?.label ?? value);
                                    }}
                                    required
                                />
                                <InputForm id="lowStockThreshold" title="Low Stock Threshold" name="lowStockThreshold" inputProps={{type: "number", value: variant.lowStockThreshold, onChange: e => onChangeVariant(index, "lowStockThreshold", e.target.value ? Number(e.target.value) : "")}} isInteger required/>
                                <InputForm as="textarea" id="description" title="Description" name="description" inputProps={{value: variant.description}} textareaProps={{value: variant.description, onChange: e => onChangeVariant(index, "description", e.target.value)}}/>
                                {/*{variant.image ? <div className="relative mb-3 w-25 h-25 rounded-md overflow-hidden">*/}
                                {/*    <DeleteBtn showAlertConfirm={false} className="absolute top-0 right-0 z-1" onDelete={() => removeVariantImage(index)}/>*/}
                                {/*    <ImageFallback src={typeof variant.image === "string" ? variant.image : variant.image.url} alt="variant-img" width={100} height={100} fill/>*/}
                                {/*</div> : <FileForm id="image" title="Image" callback={urls => onChangeVariant(index, "image", urls[0])}/>}*/}
                                <div className="flex justify-between items-center mt-3.5 mb-0.5">
                                    <Label>Units</Label>
                                    <Button variant="outline" className="rounded-[99rem]" size="sm" onClick={() => onAddUnit(index)} type="button"><Plus/> Add unit</Button>
                                </div>
                                <div>
                                    {variant.units.map((unit, uIndex) => (
                                        <div key={uIndex} className="flex gap-3 items-end w-full">
                                            <div className="w-[calc(100%-48px)] grid grid-cols-3 gap-3 mt-3.5">
                                                {!uIndex ? (
                                                    <InputForm id="name" title="Name" name="name" className="grow mb-0" inputProps={{value: unit.name, disabled: !uIndex, onChange: e => onChangeUnit(e, "name", index, uIndex)}} required/>
                                                ) : (
                                                    <SelectForm
                                                        id={`unit-${index}-${uIndex}`}
                                                        name="unit"
                                                        options={getUnitSelectOptions(index, uIndex)}
                                                        placeholder="Select unit"
                                                        className="w-full"
                                                        title="Name"
                                                        value={getSelectedUnitValue(unit.name)}
                                                        onSelectChange={value => onSelectUnit(index, uIndex, value)}
                                                        required
                                                    />
                                                )}
                                                <InputForm
                                                    id="value"
                                                    title="Value"
                                                    name="value"
                                                    className="grow mb-0"
                                                    inputProps={{
                                                        value: !uIndex ? 1 : unit.value,
                                                        disabled: !uIndex,
                                                        type: "number",
                                                        onChange: e => onChangeUnit(e, "value", index, uIndex)
                                                    }}
                                                    isInteger
                                                    required
                                                />
                                                <SelectForm
                                                    id={`compareUnit-${index}-${uIndex}`}
                                                    name="compareUnit"
                                                    options={getCompareUnitOptions(index, uIndex)}
                                                    placeholder="Compared to"
                                                    className="w-full"
                                                    title="Compared To"
                                                    value={uIndex === 0 ? variant.baseUnit : unit.compareUnit}
                                                    onSelectChange={value => onSelectCompareUnit(index, uIndex, value)}
                                                    disabled={uIndex === 0}
                                                    required
                                                />
                                            </div>
                                            {variant.units.length && !!uIndex && <DeleteBtn showAlertConfirm={false} className="mb-4" onDelete={() => removeUnit(index, uIndex)}/>}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                            {isUpdated && <CardFooter className="justify-end">
                                <Button disabled={!variant.name || !variant.baseUnit || !hasValidLowStockThreshold(variant) || !validateUnits(variant) || compareIfVariantEqual(index)} onClick={() => onUpdateVariant(index, variant)}><Check/> Save</Button>
                            </CardFooter>}
                        </Card>
                    ))}
                </div>
            </DashboardWrapper>
        </div>
        {!isUpdated && <div className="flex gap-2 justify-end mt-4">
            <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
            <Button disabled={isImportingProducts || !(form.isValid && variantListForm.isValid)} onClick={onCreateProduct}>Create</Button>
        </div>}
        <UnitForm open={isUnitModalOpen} setOpen={onCloseCreateUnitModal} onSuccess={onCreateUnitSuccess}/>
    </React.Fragment>
}

export default ProductForm
