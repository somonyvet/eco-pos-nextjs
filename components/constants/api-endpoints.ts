export const ApiEndpoints = {
    auth: {
        profile: "/api/auth/profile",
        login: "/api/auth/login"
    },
    file: {
        upload: "/api/files/upload",
        delete: "/api/files/delete"
    },
    dashboard: {
        sales: "/api/dashboard/sales",
        overview: "/api/dashboard/overview",
        import: "/api/dashboard/imports",
        export: "/api/dashboard/exports",
        alert: {
            lowStock: "/api/dashboard/alert/low-stock",
            expiring: "/api/dashboard/alert/expiring"
        }
    },
    category: "/api/categories",
    unit: "/api/units",
    supplier: "/api/suppliers",
    product: "/api/products",
    productImport: "/api/products/import",
    productImportTemplate: "/api/products/import-template",
    import: "/api/imports",
    batch: "/api/batches",
    export: "/api/exports",
    // POS
    menuItem: "/api/menu-items",
    table: "/api/tables",
    order: "/api/orders"
}
