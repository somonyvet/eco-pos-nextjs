// Dummy data for building the UI without MongoDB.
// Shapes follow the mongoose models in /models. Dates are relative to "today"
// so the dashboard (today's imports/exports, expiring stock) always has data.
import {format, subDays, addDays} from "date-fns";
import {cafeCategories, cafeMenu, cafeOrders, cafeTables} from "@/lib/mock/pos-data";

export type Doc = Record<string, any>;

// Changes every time this file (or a file it imports, like pos-data.ts) is
// reloaded, so the fake API rebuilds its data instead of keeping a stale copy.
export const SEED_ID = `${Date.now()}-${Math.random()}`;

export interface MockDb {
    users: Doc[];
    units: Doc[];
    categories: Doc[];
    suppliers: Doc[];
    products: Doc[];
    variants: Doc[];
    batches: Doc[];
    imports: Doc[];
    exports: Doc[];
    // POS (café & pub)
    menuItems: Doc[];
    tables: Doc[];
    orders: Doc[];
    // Orders sent by customers from the table QR code (for staff alerts)
    qrEvents: Doc[];
    files: Map<string, {buffer: Buffer; mimetype: string; name: string}>;
}

// Fake Mongo ObjectIds (24 hex chars) so ObjectId checks in the UI still work.
const oid = (prefix: string, n: number) => (prefix + n.toString(16)).padStart(24, "0");
let idCounter = 0;
export const newId = () => (Date.now().toString(16) + (++idCounter).toString(16).padStart(6, "0")).padStart(24, "0").slice(-24);

const day = (offset: number) => format(addDays(new Date(), offset), "yyyy-MM-dd");
const ts = (offset: number, hour = 9) => {
    const d = subDays(new Date(), -offset);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
};
const stamps = (offset: number, hour = 9) => ({createdAt: ts(offset, hour), updatedAt: ts(offset, hour), __v: 0});

export const createSeed = (): MockDb => {
    const users = [
        {_id: oid("a1", 1), name: "Axiom", username: "Axiom", role: "admin", email: "axiom@example.com", phone: "012345678", active: true, ...stamps(-120)},
        {_id: oid("a1", 2), name: "Sokha Chan", username: "sokha", role: "user", email: "sokha@example.com", phone: "015222333", active: true, ...stamps(-90)},
        {_id: oid("a1", 3), name: "Dara Kim", username: "dara", role: "user", email: "", phone: "", active: false, ...stamps(-60)},
    ];

    const units = ["Tablet", "Capsule", "Strip", "Box", "Bottle", "Tube", "Sachet", "Carton", "Pack", "Vial"]
        .map((name, i) => ({_id: oid("a2", i + 1), name, ...stamps(-120 + i)}));

    const categoryList: [string, string, boolean][] = [
        ["Pain Relief", "Analgesics and fever reducers", true],
        ["Antibiotics", "Prescription antibacterial medicines", true],
        ["Vitamins & Supplements", "Daily vitamins and minerals", true],
        ["Cough & Cold", "Syrups, antihistamines and decongestants", true],
        ["Digestive Health", "Antacids and rehydration", true],
        ["First Aid", "Bandages, antiseptics and dressings", true],
        ["Skin Care", "Creams and ointments", false],
    ];
    // Old pharmacy categories are no longer served; the café categories replace them.
    const pharmacyCategories = categoryList.map(([name, description, status], i) => ({
        _id: oid("a3", i + 1), name, description, status, ...stamps(-110 + i)
    }));
    const cat = (name: string) => pharmacyCategories.find(c => c.name === name)!._id;
    const categories = cafeCategories();
    const menuItems = cafeMenu(categories);
    const tables = cafeTables();
    const orders = cafeOrders(menuItems, tables);

    const supplierList: [string, string, string, string, boolean][] = [
        ["Mekong Medical Supply", "sales@mekongmedical.example", "012111222", "St. 271, Phnom Penh", true],
        ["Angkor Health Distribution", "order@angkorhealth.example", "017333444", "Siem Reap City", true],
        ["Sunrise Pharma Trading", "contact@sunrisepharma.example", "010555666", "Battambang", true],
        ["Asia Pharm Co., Ltd.", "info@asiapharm.example", "016777888", "Sihanoukville", true],
        ["Green Cross Wholesale", "", "", "Kampong Cham", false],
    ];
    const suppliers = supplierList.map(([name, email, phone, address, status], i) => ({
        _id: oid("a4", i + 1), name, email, phone, address, status, ...stamps(-100 + i)
    }));

    // [productName, category, manufacturer, productActive, variants[]]
    // variant: [name, barcode, baseUnit, lowStockThreshold, units chain [[name, value, compareUnit]]]
    type V = [string, string, string, number, [string, number][]];
    const productList: [string, string, string, boolean, V[]][] = [
        ["Paracetamol", "Pain Relief", "GPO Pharma", true, [
            ["Paracetamol 500mg", "8850000000011", "Tablet", 100, [["Strip", 10], ["Box", 10]]],
            ["Paracetamol Syrup 120ml", "8850000000028", "Bottle", 10, [["Carton", 24]]],
        ]],
        ["Ibuprofen", "Pain Relief", "Medica Labs", true, [
            ["Ibuprofen 400mg", "8850000000035", "Tablet", 100, [["Strip", 10], ["Box", 10]]],
        ]],
        ["Amoxicillin", "Antibiotics", "Siam Pharmaceutical", true, [
            ["Amoxicillin 500mg", "8850000000042", "Capsule", 50, [["Strip", 10], ["Box", 10]]],
            ["Amoxicillin 250mg", "8850000000059", "Capsule", 50, [["Strip", 10], ["Box", 10]]],
        ]],
        ["Azithromycin", "Antibiotics", "Pfizer", true, [
            ["Azithromycin 250mg", "8850000000066", "Tablet", 30, [["Strip", 6], ["Box", 5]]],
        ]],
        ["Vitamin C", "Vitamins & Supplements", "Blackmores", true, [
            ["Vitamin C 1000mg", "8850000000073", "Tablet", 60, [["Bottle", 30]]],
        ]],
        ["Multivitamin", "Vitamins & Supplements", "Centrum", true, [
            ["Multivitamin Adult", "8850000000080", "Capsule", 60, [["Bottle", 60]]],
        ]],
        ["Cough Syrup", "Cough & Cold", "Prospan", true, [
            ["Cough Syrup 100ml", "8850000000097", "Bottle", 12, [["Carton", 24]]],
        ]],
        ["Loratadine", "Cough & Cold", "Medica Labs", true, [
            ["Loratadine 10mg", "8850000000103", "Tablet", 40, [["Strip", 10], ["Box", 3]]],
        ]],
        ["Omeprazole", "Digestive Health", "AstraZeneca", true, [
            ["Omeprazole 20mg", "8850000000110", "Capsule", 56, [["Strip", 14], ["Box", 2]]],
        ]],
        ["Oral Rehydration Salts", "Digestive Health", "GPO Pharma", true, [
            ["ORS Sachet", "8850000000127", "Sachet", 40, [["Box", 20]]],
        ]],
        ["Elastic Bandage", "First Aid", "3M", true, [
            ["Elastic Bandage 3in", "8850000000134", "Pack", 10, [["Box", 12]]],
        ]],
        ["Antiseptic Cream", "Skin Care", "Bepanthen", false, [
            ["Antiseptic Cream 30g", "8850000000141", "Tube", 10, [["Box", 12]]],
        ]],
    ];

    const products: Doc[] = [];
    const variants: Doc[] = [];
    let vIndex = 0;
    productList.forEach(([name, category, manufacturer, status, vs], pi) => {
        const productId = oid("a5", pi + 1);
        products.push({_id: productId, name, category: cat(category), manufacturer, image: "", status, ...stamps(-95 + pi)});
        vs.forEach(([vName, barcode, baseUnit, lowStockThreshold, chain]) => {
            vIndex++;
            const units = [{name: baseUnit, value: 1, compareUnit: baseUnit}];
            chain.forEach(([uName, value], i) => units.push({name: uName, value, compareUnit: i === 0 ? baseUnit : chain[i - 1][0]}));
            variants.push({_id: oid("a6", vIndex), product: productId, name: vName, barcode, description: "", baseUnit, lowStockThreshold, units, __v: 0});
        });
    });
    const variant = (barcode: string) => variants.find(v => v.barcode === barcode)!;

    // Base-unit quantity in one "top" unit, e.g. Box = 10 Strip x 10 Tablet = 100.
    const topUnit = (v: Doc) => {
        const top = v.units[v.units.length - 1];
        const value = v.units.slice(1).reduce((acc: number, u: Doc) => acc * u.value, 1);
        return {name: top.name, value};
    };
    const priceFor = (v: Doc, basePriceUsd: number) => {
        const top = topUnit(v);
        return [
            {unitName: v.baseUnit, currency: "khr", price: Math.round(basePriceUsd * 4000 / 100) * 100 || 100},
            ...(v.units.length > 1 ? [{unitName: top.name, currency: "usd", price: +(basePriceUsd * top.value * 0.9).toFixed(2)}] : []),
        ];
    };

    // Imports -> batches. [importOffsetDays, supplierIndex, status, items[[barcode, batchNo, expiryOffsetDays, importQty, costUsdPerTopUnit, basePriceUsd, currentStockBase|null]]]
    type Item = [string, string, number, number, number, number, number | null];
    const importList: [number, number, string, Item[]][] = [
        [-60, 0, "confirmed", [
            ["8850000000011", "PCM-2401", 540, 20, 4.5, 0.08, 1450],
            ["8850000000035", "IBU-2401", 400, 10, 6, 0.1, 80],
            ["8850000000042", "AMX-2401", 300, 10, 12, 0.18, 620],
        ]],
        [-45, 1, "confirmed", [
            ["8850000000073", "VTC-2402", 365, 12, 5, 0.25, 210],
            ["8850000000080", "MVT-2402", 20, 6, 9, 0.2, 140],
            ["8850000000097", "CGH-2402", -5, 2, 48, 2.5, 18],
        ]],
        [-30, 2, "confirmed", [
            ["8850000000103", "LRT-2403", 250, 10, 3, 0.12, 25],
            ["8850000000110", "OMP-2403", 10, 8, 7, 0.15, 64],
            ["8850000000127", "ORS-2403", 200, 10, 4, 0.25, 0],
        ]],
        [-14, 3, "confirmed", [
            ["8850000000066", "AZM-2404", 420, 6, 15, 0.6, 150],
            ["8850000000028", "PCS-2404", -12, 1, 30, 1.6, 6],
            ["8850000000134", "BDG-2404", 700, 3, 18, 1.8, 30],
        ]],
        [0, 0, "confirmed", [
            ["8850000000011", "PCM-2412", 720, 30, 4.4, 0.08, 3000],
            ["8850000000059", "AMX-2412", 540, 5, 10, 0.15, 500],
        ]],
        [0, 1, "drafted", [
            ["8850000000141", "ATC-2412", 600, 4, 20, 2.2, null],
            ["8850000000080", "MVT-2412", 500, 5, 9, 0.2, null],
        ]],
        [-3, 2, "cancelled", [
            ["8850000000103", "LRT-2412", 365, 5, 3, 0.12, null],
        ]],
    ];

    const batches: Doc[] = [];
    const imports: Doc[] = [];
    let batchIndex = 0;
    importList.forEach(([offset, supplierIndex, status, items], ii) => {
        const importNo = `IMP-${(Date.parse(ts(offset)) + ii).toString()}`;
        const importDate = day(offset);
        const supplier = suppliers[supplierIndex]._id;
        const importItems = items.map(([barcode, batchNumber, expiryOffset, importQty, cost, basePrice, stock]) => {
            const v = variant(barcode);
            const top = topUnit(v);
            const sellingPrices = priceFor(v, basePrice);
            const expiryDate = day(expiryOffset);
            if (status === "confirmed") {
                batchIndex++;
                batches.push({
                    _id: oid("a7", batchIndex), importNo, importDate, supplier, variant: v._id,
                    batchNumber, expiryDate, exchangeRate: 4000,
                    baseUnit: {name: v.baseUnit, value: top.value},
                    qtyBase: stock ?? importQty * top.value,
                    lowStockThreshold: v.lowStockThreshold,
                    sellingPrices, status: true, ...stamps(offset, 10)
                });
            }
            return {
                variant: v._id, batchNumber, expiryDate, importUnit: top.name, importQty,
                baseUnit: {name: v.baseUnit, value: top.value},
                importUnitCurrency: "usd", costPerImportUnit: cost,
                totalCost: {total: +(cost * importQty).toFixed(2), currency: "usd"},
                sellingPrices, batchId: ""
            };
        });
        const usd = +importItems.reduce((s, it) => s + it.totalCost.total, 0).toFixed(2);
        imports.push({
            _id: oid("a8", ii + 1), supplier, importNo, importDate, exchangeRate: 4000,
            items: importItems, totalAmount: {usd, khr: 0},
            note: status === "cancelled" ? "Wrong supplier, re-ordered" : "",
            status, ...stamps(offset, 9)
        });
    });

    // Exports (sales). [offsetDays, customer, items[[batchIndex(0-based), unitIsTop, qty]]]
    const exportList: [number, string, [number, boolean, number][]][] = [
        [-20, "Walk-in customer", [[0, false, 20], [2, false, 10]]],
        [-12, "Sunshine Clinic", [[0, true, 2], [3, true, 1]]],
        [-7, "", [[6, false, 15]]],
        [-4, "Dr. Vannak", [[9, true, 1], [11, false, 4]]],
        [-1, "Walk-in customer", [[1, false, 12], [4, false, 30]]],
        [0, "Happy Family Pharmacy", [[12, true, 3], [13, true, 1]]],
        [0, "", [[0, false, 10]]],
    ];
    const exports = exportList.map(([offset, customer, items], ei) => {
        const exportItems = items.map(([bi, useTop, exportQty]) => {
            const b = batches[bi];
            const v = variants.find(x => x._id === b.variant)!;
            const unit = useTop ? topUnit(v) : {name: v.baseUnit, value: 1};
            const sellingPrice = b.sellingPrices.find((p: Doc) => p.unitName === unit.name) ?? b.sellingPrices[0];
            const baseQty = exportQty * unit.value;
            return {
                variant: v._id, exportUnit: unit, exportQty, baseQty, sellingPrice,
                totalPrice: {currency: sellingPrice.currency, price: +(sellingPrice.price * exportQty).toFixed(2)},
                allocations: [{batch: b._id, deductedQty: baseQty}]
            };
        });
        const sum = (cur: string) => +exportItems.filter(i => i.totalPrice.currency === cur).reduce((s, i) => s + i.totalPrice.price, 0).toFixed(2);
        return {
            _id: oid("a9", ei + 1), exportNo: `EXP-${(Date.parse(ts(offset, 14)) + ei).toString()}`,
            totalAmount: {usd: sum("usd"), khr: sum("khr")}, items: exportItems,
            customer, exportDate: day(offset), note: "", status: "confirmed", ...stamps(offset, 14)
        };
    });

    return {users, units, categories, suppliers, products, variants, batches, imports, exports, menuItems, tables, orders, qrEvents: [], files: new Map()};
};
