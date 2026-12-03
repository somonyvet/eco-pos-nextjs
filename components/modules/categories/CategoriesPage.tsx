import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import {categoryColumns} from "@/components/modules/categories/table/categoryColumns";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import {useState} from "react";
import CategoryForm from "@/components/modules/categories/components/CategoryForm";
import {useCategory} from "@redux/hooks/categoryHook";
import {InitialCategory} from "@/components/types/category";
import {useTranslate} from "@redux/hooks/langHook";
import SearchField from "@/components/partials/forms/SearchField";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

const CategoriesPage = () => {
    const [open, setOpen] = useState<boolean>(false);
    const {categories, onSetCategoryObj, getAllCategories, getCategoryById, deleteCategory} = useCategory();
    const {t} = useTranslate();

    const onCreate = () => {
        onSetCategoryObj(InitialCategory);
        setOpen(true);
    }

    const onGetCategoryById = (_id: string) => getCategoryById(_id).then(() => setOpen(true));

    return <DashboardWrapper
        title="menus.categories"
        subTitle="manageCategories"
        action={<div className="flex gap-2 justify-end">
            <SearchField onSearch={getAllCategories} placeholder="crud.category.searchText"/>
            <PermissionRenderer permission={PermissionEnum.CATEGORY.CREATE}>
                <CreateBtn title="New Category" onClick={onCreate}/>
            </PermissionRenderer>
        </div>}>
        <TableContainer columns={categoryColumns(t, onGetCategoryById, deleteCategory)} data={categories.data ?? []} meta={categories.meta} fetchMethod={getAllCategories}/>
        <CategoryForm open={open} setOpen={setOpen}/>
    </DashboardWrapper>
}

export default CategoriesPage