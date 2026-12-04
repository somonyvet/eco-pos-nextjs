import {useEffect, useState} from "react";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import CreateBtn from "@/components/modules/widgets/CreateBtn";
import SearchField from "@/components/partials/forms/SearchField";
import SelectForm from "@/components/partials/forms/SelectForm";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import {useTranslate} from "@redux/hooks/langHook";
import {useMenuItem} from "@redux/hooks/menuItemHook";
import {useCategory} from "@redux/hooks/categoryHook";
import {InitialMenuItem} from "@/components/types/menu-item";
import {SelectProps} from "@/components/types/select";
import {SessionOptions} from "@constants/options";
import {menuItemColumns} from "@/components/modules/menu/table/menuItemColumns";
import MenuItemForm from "@/components/modules/menu/components/MenuItemForm";

const ALL = "all";

const MenuPage = () => {
    const [open, setOpen] = useState<boolean>(false);
    const [categories, setCategories] = useState<SelectProps[]>([]);
    const [filters, setFilters] = useState<Record<string, string>>({category: ALL, session: ALL});
    const {menuItems, onSetMenuItemObj, getAllMenuItems, getMenuItemById, deleteMenuItem} = useMenuItem();
    const {getAllCategories} = useCategory();
    const {t} = useTranslate();

    useEffect(() => {
        getAllCategories({fetchAll: true}).then(options => setCategories(options ?? []));
        // eslint-disable-next-line
    }, []);

    const toParams = (values: Record<string, string>) => Object.fromEntries(Object.entries(values).filter(([, value]) => value && value !== ALL));
    const fetchMenu = (params: Record<string, any> = {}) => getAllMenuItems({...toParams(filters), ...params});

    const onFilter = (key: string, value: string) => {
        const next = {...filters, [key]: value};
        setFilters(next);
        getAllMenuItems({...toParams(next), page: 1});
    }

    const onCreate = () => {
        onSetMenuItemObj(InitialMenuItem);
        setOpen(true);
    }

    const onGetById = (_id: string) => getMenuItemById(_id).then(() => setOpen(true));

    return <DashboardWrapper
        title="menus.menu"
        subTitle="pos.menuSubTitle"
        action={<div className="flex flex-wrap gap-2 justify-end [&>div]:mb-0">
            <SelectForm id="category" name="category" className="w-44" options={[{label: "pos.allCategories", value: ALL}, ...categories]} value={filters.category} onSelectChange={value => onFilter("category", value)}/>
            <SelectForm id="session" name="session" className="w-40" options={[{label: "pos.allTimes", value: ALL}, ...SessionOptions]} value={filters.session} onSelectChange={value => onFilter("session", value)}/>
            <SearchField className="w-56 h-10" onSearch={params => fetchMenu(params)} placeholder="pos.searchMenu"/>
            <PermissionRenderer permission={PermissionEnum.MENU.CREATE}>
                <CreateBtn title="pos.menuForm.createText" onClick={onCreate}/>
            </PermissionRenderer>
        </div>}>
        <TableContainer columns={menuItemColumns(t, onGetById, deleteMenuItem)} data={menuItems.data ?? []} meta={menuItems.meta} fetchMethod={fetchMenu}/>
        <MenuItemForm open={open} setOpen={setOpen}/>
    </DashboardWrapper>
}

export default MenuPage
