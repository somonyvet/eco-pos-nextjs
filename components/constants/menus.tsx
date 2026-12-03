import {
    ArrowLeftFromLine,
    ArrowRightFromLine,
    Barcode,
    Box,
    Group,
    LayoutDashboardIcon,
    LucideTruck,
    SquaresUniteIcon
} from "lucide-react";
import {ReactElement} from "react";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

interface MenuItemProps {
    title: string;
    href?: string;
    icon?: ReactElement;
    permission?: string;
    isHeader?: boolean;
}

export const Menus: MenuItemProps[] = [
    {
        title: "គ្រប់គ្រងស្ដុក",
        isHeader: true
    },
    {
        title: "លក់ចេញ្",
        href: "/exports",
        icon: <ArrowRightFromLine/>,
        permission: PermissionEnum.CATEGORY.VIEW
    },
    {
        title: "គ្រប់គ្រងស្ដុក",
        href: "/batches",
        icon: <Box/>,
        permission: PermissionEnum.CATEGORY.VIEW
    },
    {
        title: "នាំចូល",
        href: "/imports",
        icon: <ArrowLeftFromLine/>,
        permission: PermissionEnum.CATEGORY.VIEW
    },
    {
        title: "ទូទៅ",
        isHeader: true
    },
    {
        title: "ផ្ទាំងគ្រប់គ្រង",
        href: "/dashboard",
        icon: <LayoutDashboardIcon/>,
        permission: ""
    },
    {
        title: "គ្រប់គ្រងប្រភេទ",
        href: "/categories",
        icon: <Group/>,
        permission: PermissionEnum.CATEGORY.VIEW
    },
    {
        title: "គ្រប់គ្រងអ្នកផ្គត់ផ្គង់",
        href: "/suppliers",
        icon: <LucideTruck/>,
        permission: PermissionEnum.SUPPLIER.VIEW
    },
    {
        title: "គ្រប់គ្រងខ្នាត",
        href: "/units",
        icon: <SquaresUniteIcon/>,
        permission: PermissionEnum.UNIT.VIEW
    },
    {
        title: "គ្រប់គ្រងទំនិញ",
        href: "/products",
        icon: <Barcode/>,
        permission: PermissionEnum.CATEGORY.VIEW
    }
]
