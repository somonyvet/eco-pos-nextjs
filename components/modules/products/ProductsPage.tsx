import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import {productColumns} from "@/components/modules/products/table/productColumns";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import React, {useEffect, useState} from "react";
import {useProduct} from "@redux/hooks/productHook";
import {InitialProduct} from "@/components/types/product";
import {useTranslate} from "@redux/hooks/langHook";
import SearchField from "@/components/partials/forms/SearchField";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {useCategory} from "@redux/hooks/categoryHook";
import SelectForm from "@/components/partials/forms/SelectForm";
import {InitialMeta} from "@/components/types/pagination";
import {SelectProps} from "@/components/types/select";
import {useRouter} from "next/router";
import {Button} from "@ui/button";
import {ScanText} from "lucide-react";
import {Command, CommandDialog, CommandEmpty, CommandList} from "@ui/command";
import BarcodeControl from "@/components/modules/widgets/BarcodeControl";
import {useSearchParams} from "next/navigation";

const ProductsPage = () => {
    const [barcodeValue, setBarcodeValue] = useState<string>("");
    const [categoryOptions, setCategoryOptions] = useState<SelectProps[]>([]);
    const [open, setOpen] = useState<boolean>(false);
    const [category, setCategory] = useState<string>("all");
    const {products, onSetProductObj, getAllProducts, getProductDetail, deleteProduct} = useProduct();
    const {getAllCategories} = useCategory();
    const {t} = useTranslate();
    const filterCateOptions: SelectProps[] = [{label: "All", value: "all"}, ...categoryOptions];
    const router = useRouter();
    const searchParams = useSearchParams();

    const onCreate = () => {
        onSetProductObj(InitialProduct);
        return router.push("/products/create")
    }
    const onScanBarcode = () => {
        setBarcodeValue("");
        setOpen(true);
    }
    const onGetProductDetail = (_id: string) => router.push(`/products/${_id}`);
    const scanProductBarcode = async (barcode: string) => {
        await getProductDetail(barcode).then(res => onGetProductDetail(res.product._id)).catch(() => setBarcodeValue(""));
    }

    useEffect(() => {
        getAllCategories({status: true, fetchAll: true}).then(options => setCategoryOptions(options));
        // eslint-disable-next-line
    }, []);

    useEffect(() => {
        const page = Number(searchParams.get("page") || 1);
        if (category === "all")
            getAllProducts({size: InitialMeta.size, page});
        else
            getAllProducts({size: InitialMeta.size, category, page});
        // eslint-disable-next-line
    }, [category, searchParams]);

    return <DashboardWrapper
        title="Products"
        subTitle="Manage products"
        action={<div className="flex gap-2 justify-end flex-wrap">
            <SelectForm id="category" name="category" options={filterCateOptions} placeholder="Filtered by category" value={category} onSelectChange={setCategory}/>
            <Button variant="outline" onClick={onScanBarcode}><ScanText/> Scan barcode</Button>
            <SearchField onSearch={getAllProducts} placeholder="Search product name..." className="w-auto"/>
            <PermissionRenderer permission={PermissionEnum.SUPPLIER.CREATE}>
                <CreateBtn title="New Product" onClick={onCreate}/>
            </PermissionRenderer>
        </div>}>
        <TableContainer columns={productColumns(t, onGetProductDetail, deleteProduct)} data={products.data ?? []} meta={products.meta}/>
        <CommandDialog open={open} onOpenChange={setOpen}>
            <Command>
                <div className="px-4 pt-10">
                    <BarcodeControl title="Product barcode" placeholder="Scan product barcode to search..." value={barcodeValue} onChange={setBarcodeValue} onScan={scanProductBarcode}/>
                </div>
                <CommandList className="mb-3">
                    <CommandEmpty>No results found.</CommandEmpty>
                </CommandList>
            </Command>
        </CommandDialog>
    </DashboardWrapper>
}

export default ProductsPage