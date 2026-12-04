import {
    // ArrowLeftFromLine,
    // ArrowRightFromLine,
    // Barcode,
    // Box,
    // LucideTruck,
    // SquaresUniteIcon,
    Armchair,
    Coffee,
    Group,
    LayoutDashboardIcon,
    MonitorSmartphone,
    QrCode,
    ReceiptText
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
    // ---------- POS (café & pub) ----------
    {
        title: "menus.salesHeader",
        isHeader: true
    },
    {
        title: "menus.pos",
        href: "/pos",
        icon: <MonitorSmartphone/>,
        permission: PermissionEnum.ORDER.CREATE
    },
    {
        title: "menus.tables",
        href: "/tables",
        icon: <Armchair/>,
        permission: PermissionEnum.TABLE.VIEW
    },
    {
        title: "menus.orders",
        href: "/orders",
        icon: <ReceiptText/>,
        permission: PermissionEnum.ORDER.VIEW
    },
    {
        title: "menus.qrMenu",
        href: "/qr-menu",
        icon: <QrCode/>,
        permission: PermissionEnum.MENU.VIEW
    },
    {
        title: "menus.manageHeader",
        isHeader: true
    },
    {
        title: "menus.dashboard",
        href: "/dashboard",
        icon: <LayoutDashboardIcon/>,
        permission: ""
    },
    {
        title: "menus.menu",
        href: "/menu",
        icon: <Coffee/>,
        permission: PermissionEnum.MENU.VIEW
    },
    {
        title: "menus.categories",
        href: "/categories",
        icon: <Group/>,
        permission: PermissionEnum.CATEGORY.VIEW
    }

    // ---------- Old pharmacy stock menus (hidden) ----------
    // {
    //     title: "គ្រប់គ្រងស្ដុក",
    //     isHeader: true
    // },
    // {
    //     title: "លក់ចេញ្",
    //     href: "/exports",
    //     icon: <ArrowRightFromLine/>,
    //     permission: PermissionEnum.CATEGORY.VIEW
    // },
    // {
    //     title: "គ្រប់គ្រងស្ដុក",
    //     href: "/batches",
    //     icon: <Box/>,
    //     permission: PermissionEnum.CATEGORY.VIEW
    // },
    // {
    //     title: "នាំចូល",
    //     href: "/imports",
    //     icon: <ArrowLeftFromLine/>,
    //     permission: PermissionEnum.CATEGORY.VIEW
    // },
    // {
    //     title: "ទូទៅ",
    //     isHeader: true
    // },
    // {
    //     title: "ផ្ទាំងគ្រប់គ្រង",
    //     href: "/dashboard",
    //     icon: <LayoutDashboardIcon/>,
    //     permission: ""
    // },
    // {
    //     title: "គ្រប់គ្រងប្រភេទ",
    //     href: "/categories",
    //     icon: <Group/>,
    //     permission: PermissionEnum.CATEGORY.VIEW
    // },
    // {
    //     title: "គ្រប់គ្រងអ្នកផ្គត់ផ្គង់",
    //     href: "/suppliers",
    //     icon: <LucideTruck/>,
    //     permission: PermissionEnum.SUPPLIER.VIEW
    // },
    // {
    //     title: "គ្រប់គ្រងខ្នាត",
    //     href: "/units",
    //     icon: <SquaresUniteIcon/>,
    //     permission: PermissionEnum.UNIT.VIEW
    // },
    // {
    //     title: "គ្រប់គ្រងទំនិញ",
    //     href: "/products",
    //     icon: <Barcode/>,
    //     permission: PermissionEnum.CATEGORY.VIEW
    // }
]
