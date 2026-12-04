// Fake API used while building the UI (no MongoDB / ImageKit).
// It mirrors the real routes in /pages/api: same URLs, query params, response
// shape ({status, success, message, data, meta}) and populated fields.
// Data lives in memory and resets when the dev server restarts.
import {NextApiRequest, NextApiResponse} from "next";
import {StoreInfo} from "@constants/site-configs";
import jwt from "jsonwebtoken";
import formidable from "formidable";
import fs from "fs/promises";
import path from "path";
import PDFDocument from "pdfkit";
import * as XLSX from "xlsx";
import {format} from "date-fns";
import {createSeed, Doc, MockDb, newId, SEED_ID} from "@/lib/mock/data";
import {orderTotals} from "@/lib/mock/pos-data";
import {getSessionByHour} from "@constants/sessions";

const g = globalThis as any;
const db = (): MockDb => {
    // Rebuild when the seed files changed (hot reload keeps globalThis alive)
    if (!g.__mockDb || g.__mockSeedId !== SEED_ID) {
        g.__mockDb = createSeed();
        g.__mockSeedId = SEED_ID;
    }
    return g.__mockDb;
};

const clone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const isObjectId = (v: string) => /^[0-9a-fA-F]{24}$/.test(v);
const idOf = (v: any) => (v && typeof v === "object" ? v._id : v);
const now = () => new Date().toISOString();
const today = () => format(new Date(), "yyyy-MM-dd");

type Res = NextApiResponse;
const send = (res: Res, body: {status: number; success: boolean; message?: string; data?: any; meta?: any; error?: any}) =>
    res.status(body.status).json(body);
const notFoundRoute = (res: Res) => send(res, {status: 404, success: false, message: "Route not found"});
const notFound = (res: Res, name: string) => send(res, {status: 404, success: false, message: `${name} not found`});
const badRequest = (res: Res, message: string) => send(res, {status: 400, success: false, message});

// ---------- populate helpers ----------
const findById = (list: Doc[], id: any) => list.find(d => d._id === idOf(id));
const popCategory = (id: any) => clone(findById(db().categories, id)) ?? null;
const popSupplier = (id: any) => clone(findById(db().suppliers, id)) ?? null;
const popProduct = (id: any, withCategory = true) => {
    const p = clone(findById(db().products, id));
    if (!p) return null;
    if (withCategory) p.category = popCategory(p.category);
    return p;
};
const popVariant = (id: any, withCategory = true) => {
    const v = clone(findById(db().variants, id));
    if (!v) return null;
    v.product = popProduct(v.product, withCategory);
    return v;
};
const popBatch = (b: Doc, withSupplier = false) => {
    const out = clone(b);
    out.variant = popVariant(b.variant);
    if (withSupplier) out.supplier = popSupplier(b.supplier);
    return out;
};
const popImportList = (i: Doc): Doc => ({...clone(i), supplier: popSupplier(i.supplier)});
const popImportDetail = (i: Doc) => {
    const out = popImportList(i);
    out.items = out.items.map((it: Doc) => ({...it, variant: popVariant(it.variant)}));
    return out;
};
const popExportDetail = (e: Doc) => {
    const out = clone(e);
    out.items = out.items.map((it: Doc) => ({
        ...it,
        variant: popVariant(it.variant, false),
        allocations: (it.allocations ?? []).map((a: Doc) => ({...a, batch: clone(findById(db().batches, a.batch)) ?? null}))
    }));
    return out;
};
const stripPassword = (u: Doc) => {
    const {password, ...rest} = u;
    return rest;
};

// ---------- list (mirrors ApiCrudService.getMany) ----------
const getMany = (req: NextApiRequest, res: Res, items: Doc[], searchKeys: string[] = [], map: (d: Doc) => any = clone) => {
    const q = String(req.query.q || "");
    const size = Number(req.query.size) || 10;
    const page = Number(req.query.page) || 1;
    const [sortKey, sortDir] = String(req.query.sort || "createdAt:desc").split(":");
    const fetchAll = req.query.fetchAll === "true";

    let rows = items;
    if (q && searchKeys.length) {
        let re: RegExp;
        try { re = new RegExp(q, "i"); } catch { re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); }
        rows = rows.filter(d => searchKeys.some(k => re.test(String(d[k] ?? ""))));
    }
    rows = [...rows].sort((a, b) => {
        const x = a[sortKey], y = b[sortKey];
        if (x === y) return 0;
        const r = x > y ? 1 : -1;
        return sortDir === "desc" ? -r : r;
    });
    const total = rows.length;
    if (!fetchAll) rows = rows.slice((page - 1) * size, page * size);

    return send(res, {
        status: 200, success: true, data: rows.map(map),
        meta: fetchAll ? undefined : {size, page, totalPages: Math.ceil(total / size) || 1}
    });
};

const dateRange = (value: string, start?: any, end?: any) =>
    (!start || value >= String(start)) && (!end || value <= String(end));

// ---------- generic CRUD for simple collections ----------
interface Simple {list: () => Doc[]; name: string; searchKeys: string[]; unique?: string[]; statusFilter?: boolean; out?: (d: Doc) => any; canDelete?: (id: string) => string | null; updateMethod?: string}

const uniqueError = (list: Doc[], keys: string[] = [], payload: Doc, selfId?: string) => {
    for (const k of keys) {
        const v = payload[k];
        if (v === undefined || v === "") continue;
        if (list.some(d => d._id !== selfId && String(d[k]).toLowerCase() === String(v).toLowerCase()))
            return `${k} already exists`;
    }
    return null;
};
const clean = (p: Doc) => Object.fromEntries(Object.entries(p ?? {}).filter(([, v]) => v !== null && v !== undefined));

const simpleCollection = (req: NextApiRequest, res: Res, cfg: Simple, id?: string) => {
    const list = cfg.list();
    const out = cfg.out ?? clone;
    if (!id) {
        if (req.method === "GET") {
            const status = req.query.status;
            const rows = cfg.statusFilter && status ? list.filter(d => d.status === (status === "true")) : list;
            return getMany(req, res, rows, cfg.searchKeys, out);
        }
        if (req.method === "POST") {
            const payload = clean(req.body);
            const err = uniqueError(list, cfg.unique, payload);
            if (err) return badRequest(res, err);
            const doc = {status: true, ...payload, _id: newId(), createdAt: now(), updatedAt: now(), __v: 0};
            list.push(doc);
            return send(res, {status: 201, success: true, message: `${cfg.name} created successfully`, data: out(doc)});
        }
        return notFoundRoute(res);
    }

    if (!isObjectId(id)) return badRequest(res, "Invalid ID");
    const doc = list.find(d => d._id === id);
    if (req.method === "GET")
        return doc ? send(res, {status: 200, success: true, data: out(doc)}) : notFound(res, cfg.name);
    if (req.method === (cfg.updateMethod ?? "PUT")) {
        if (!doc) return notFound(res, cfg.name);
        const payload = clean(req.body);
        delete payload._id;
        const err = uniqueError(list, cfg.unique, payload, id);
        if (err) return badRequest(res, err);
        Object.assign(doc, payload, {updatedAt: now()});
        return send(res, {status: 200, success: true, message: `${cfg.name} updated successfully`, data: out(doc)});
    }
    if (req.method === "DELETE") {
        if (!doc) return notFound(res, cfg.name);
        const inUse = cfg.canDelete?.(id);
        if (inUse) return send(res, {status: 500, success: false, message: inUse});
        list.splice(list.indexOf(doc), 1);
        return send(res, {status: 204, success: true, message: `${cfg.name} deleted successfully`, data: doc});
    }
    return notFoundRoute(res);
};

// ---------- body / auth ----------
const readJson = async (req: NextApiRequest) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(typeof c === "string" ? Buffer.from(c) : c);
    const raw = Buffer.concat(chunks).toString("utf8");
    if (!raw) return {};
    try { return JSON.parse(raw); } catch { return {}; }
};
const parseFiles = (req: NextApiRequest) =>
    new Promise<formidable.File[]>((resolve, reject) => {
        formidable({multiples: true, keepExtensions: true}).parse(req, (err, _f, files) => {
            if (err) return reject(err);
            resolve(Object.values(files).flat().filter(Boolean) as formidable.File[]);
        });
    });

const checkToken = (req: NextApiRequest, res: Res) => {
    const bearer = req.headers["authorization"];
    if (!bearer) {
        send(res, {status: 401, success: false, message: "Token is required", error: {code: 401, message: "Unauthorized"}});
        return null;
    }
    try {
        return jwt.verify(bearer.split(" ").at(1) ?? "", process.env.JWT_SECRET!) as Doc;
    } catch (err: any) {
        send(res, {status: 401, success: false, message: err.message});
        return null;
    }
};

// ---------- PDF reports (same layout as /api/*/export) ----------
const pdfReport = (req: NextApiRequest, res: Res, header: any[][], columnStyles: any[], rows: any[][]) => {
    const {title, startDate, endDate} = req.query;
    const fileTitle = (title as string) || "Report";
    const fileName = fileTitle.toLowerCase().split(" ").join("_");
    const doc = new PDFDocument({size: "A4", margin: 20, layout: "portrait"});
    doc.registerFont("Inter", path.join(process.cwd(), "components", "assets", "fonts", "GoogleSans-Regular.ttf"));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${fileName || "report"}.pdf`);
    doc.pipe(res);
    doc.fontSize(20).font("Times-Roman").text(fileTitle, {align: "center"}).moveDown();
    doc.font("Inter").fontSize(11);
    doc.text(`Export Date: ${today()}`).moveDown(0.5);
    doc.text(`From: ${startDate || "NA"}`).moveDown(0.5);
    doc.text(`To: ${endDate || "NA"}`).moveDown(0.5);
    (doc.moveDown(0.5) as any).table({columnStyles, data: [...header, ...rows]});
    doc.end();
};

const batchStatusFilter = (b: Doc, status: any) =>
    status === "available" ? b.qtyBase > 0 : status === "out_of_stock" ? b.qtyBase === 0 : true;

// ---------- import totals (mirrors imports/index.ts) ----------
const buildImportPayload = (body: Doc) => {
    const p = {...body};
    if (p.supplierId !== undefined) p.supplier = p.supplierId || null;
    delete p.supplierId;
    p.exchangeRate = Number(p.exchangeRate) || 4000;
    p.items = (p.items ?? []).map((item: Doc) => {
        const it: Doc = {...item, variant: idOf(item.variant)};
        delete it.variantId;
        return {...it, totalCost: {total: Number(it.costPerImportUnit) * Number(it.importQty), currency: it.importUnitCurrency}};
    });
    const sum = (cur: string) => p.items.filter((i: Doc) => i.totalCost.currency === cur).reduce((s: number, i: Doc) => s + (i.totalCost.total ?? 0), 0);
    p.totalAmount = {usd: sum("usd"), khr: sum("khr")};
    return p;
};

const groupImportItems = (items: Doc[]) => {
    const groups = new Map<string, Doc>();
    for (const item of items) {
        const variant = String(item.variant);
        const batchNumber = String(item.batchNumber ?? "").trim();
        const expiryDate = String(item.expiryDate ?? "").trim();
        const qtyBase = Number(item.importQty) * Number(item.baseUnit?.value ?? 0);
        const key = `${variant}::${batchNumber}::${expiryDate}`;
        const existing = groups.get(key);
        if (existing) existing.qtyBase += qtyBase;
        else groups.set(key, {variant, batchNumber, expiryDate, baseUnit: item.baseUnit, sellingPrices: item.sellingPrices, qtyBase});
    }
    return [...groups.values()];
};

// ---------- product helpers ----------
const productNameTaken = (name: string, excludeId?: string) =>
    db().products.some(p => p._id !== excludeId && p.name.toLowerCase() === name.trim().toLowerCase());
const hydrateUnits = (units: Doc[] = [], baseUnit: string) =>
    units.map((u, i) => ({...u, value: i === 0 ? 1 : Number(u.value ?? 0), compareUnit: i === 0 ? baseUnit : u.compareUnit || baseUnit}));
const variantInBatch = (variantId: string) => {
    if (!db().batches.some(b => b.variant === variantId)) return null;
    const v = findById(db().variants, variantId);
    return `Cannot delete variant${v?.name ? ` "${v.name}"` : ""} because it exists in batch records`;
};
const createProduct = (payload: Doc) => {
    const {variants = [], ...productPayload} = payload;
    const product = {
        status: true, manufacturer: "", image: "", ...clean(productPayload),
        name: String(productPayload.name).trim(), category: idOf(productPayload.category ?? productPayload.categoryId),
        _id: newId(), createdAt: now(), updatedAt: now(), __v: 0
    };
    delete (product as Doc).categoryId;
    delete (product as Doc).barcode;
    db().products.push(product);
    const created = variants.map((v: Doc) => {
        const variant = {description: "", barcode: "", lowStockThreshold: null, ...clean(v), units: hydrateUnits(v.units, v.baseUnit), product: product._id, _id: newId(), __v: 0};
        delete (variant as Doc).image;
        db().variants.push(variant);
        return clone(variant);
    });
    return {...popProduct(product._id), variants: created};
};

const importProductsFromExcel = async (req: NextApiRequest, res: Res) => {
    const createdCategoryIds: string[] = [];
    try {
        const file = (await parseFiles(req))[0];
        if (!file) throw new Error("Excel file is required");
        const workbook = XLSX.read(await fs.readFile(file.filepath), {type: "buffer"});
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!sheet) throw new Error("Excel file is empty");
        const rows = XLSX.utils.sheet_to_json<Doc>(sheet, {defval: ""});
        if (!rows.length) throw new Error("Excel file does not contain any product rows");

        const byName = new Map<string, Doc>();
        const barcodes = new Set<string>();
        rows.forEach((row, index) => {
            const n = index + 2;
            const name = String(row.productName || row.name || "").trim();
            const barcode = String(row.barcode || "").trim();
            const baseUnit = String(row.baseUnit || "").trim();
            if (!name) throw new Error(`Row ${n}: productName is required`);
            if (!barcode) throw new Error(`Row ${n}: barcode is required`);
            if (!baseUnit) throw new Error(`Row ${n}: baseUnit is required`);
            if (barcodes.has(barcode)) throw new Error(`Row ${n}: barcode "${barcode}" is duplicated in the file`);
            if (db().variants.some(v => v.barcode === barcode)) throw new Error(`Barcode already exists: ${barcode}`);
            barcodes.add(barcode);

            let categoryId = String(row.categoryId || "").trim();
            if (categoryId && !findById(db().categories, categoryId)) throw new Error(`Row ${n}: categoryId "${categoryId}" does not exist`);
            if (!categoryId) {
                const catName = String(row.categoryName || row.category || "").trim();
                if (!catName) throw new Error(`Row ${n}: category is required`);
                let c = db().categories.find(x => x.name.toLowerCase() === catName.toLowerCase());
                if (!c) {
                    c = {_id: newId(), name: catName, description: "", status: true, createdAt: now(), updatedAt: now(), __v: 0};
                    db().categories.push(c);
                    createdCategoryIds.push(c._id);
                }
                categoryId = c._id;
            }

            const units: Doc[] = [{name: baseUnit, value: 1, compareUnit: baseUnit}];
            Object.keys(row).map(k => k.match(/^unit(\d+)$/i)?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b).forEach(i => {
                const uName = String(row[`unit${i}`] || "").trim();
                if (!uName) return;
                units.push({name: uName, value: Number(row[`value${i}`]) || 1, compareUnit: units[units.length - 1].name});
            });
            const variant = {name, barcode, description: String(row.description || ""), baseUnit, lowStockThreshold: Number(row.lowStockThreshold) || 0, units};
            const key = name.toLowerCase();
            if (byName.has(key)) byName.get(key)!.variants.push(variant);
            else {
                if (productNameTaken(name)) throw new Error(`Product name already exists: ${name}`);
                byName.set(key, {name, category: categoryId, manufacturer: String(row.manufacturer || ""), image: String(row.image || ""), status: true, variants: [variant]});
            }
        });

        const products = [...byName.values()].map(createProduct);
        return send(res, {
            status: 201, success: true,
            message: `${products.length} product${products.length > 1 ? "s" : ""} imported successfully`,
            data: {totalProducts: products.length, totalVariants: products.reduce((c, p) => c + p.variants.length, 0), products}
        });
    } catch (err: any) {
        // Same as the real import: undo categories created by a failed import.
        db().categories = db().categories.filter(x => !createdCategoryIds.includes(x._id));
        return badRequest(res, err.message);
    }
};

// ---------- router ----------
export const mockApiHandler = async (req: NextApiRequest, res: Res) => {
    // After the middleware rewrite req.url is still the original "/api/..." URL.
    const pathname = (req.url ?? "").split("?")[0].replace(/^\/api(\/mock)?\/?/, "");
    const segs = pathname.split("/").filter(Boolean).map(decodeURIComponent);
    const [resource, a, b, c] = segs;
    const isMultipart = String(req.headers["content-type"] ?? "").includes("multipart/form-data");
    if (!isMultipart && !["GET", "HEAD"].includes(req.method ?? "GET"))
        (req as any).body = await readJson(req);

    const d = db();

    // --- public routes (no token in the real API either) ---
    if (resource === "files" && a === "raw" && b) {
        const f = d.files.get(b);
        if (!f) return notFound(res, "File");
        res.setHeader("Content-Type", f.mimetype);
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        return res.status(200).send(f.buffer);
    }
    if (resource === "batches" && a === "export") {
        const {status, startDate, endDate} = req.query;
        const rows = d.batches.filter(x => batchStatusFilter(x, status) && dateRange(x.importDate, startDate, endDate))
            .sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1))
            .map((x, i) => [i + 1, x.importNo, x.importDate, popVariant(x.variant)?.product?.name ?? "", x.expiryDate, `${x.qtyBase} ${x.baseUnit.name}`]);
        return pdfReport(req, res, [["No", "Import No", "Import Date", "Product Name", "Expiry Date", "Quantity"]], [50, "*", "*", 200, "*", "*"], rows);
    }
    if (resource === "imports" && a === "export") {
        const {status, startDate, endDate} = req.query;
        const rows = d.imports.filter(x => (!status || x.status === status) && dateRange(x.importDate, startDate, endDate))
            .sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1))
            .map((x, i) => [i + 1, x.importNo, x.importDate, popSupplier(x.supplier)?.name ?? "", x.totalAmount.usd, x.totalAmount.khr, String(x.status).toUpperCase()]);
        return pdfReport(req, res, [
            [{rowSpan: 2, text: "No"}, {rowSpan: 2, text: "Import No"}, {rowSpan: 2, text: "Import Date"}, {rowSpan: 2, text: "Supplier"}, {colSpan: 2, text: "Total Amount"}, {rowSpan: 2, text: "Status"}],
            ["USD($)", "KHR(៛)"]
        ], [50, "*", "*", "*", "*", "*", "*"], rows);
    }
    if (resource === "exports" && a === "export") {
        const {startDate, endDate} = req.query;
        const rows = d.exports.filter(x => dateRange(x.exportDate, startDate, endDate))
            .sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1))
            .map((x, i) => [i + 1, x.exportNo, format(new Date(x.createdAt), "yyyy-MM-dd"), x.customer || "NA", x.totalAmount.usd, x.totalAmount.khr]);
        return pdfReport(req, res, [
            [{rowSpan: 2, text: "No"}, {rowSpan: 2, text: "Export No"}, {rowSpan: 2, text: "Export Date"}, {rowSpan: 2, text: "Customer"}, {colSpan: 2, text: "Total Amount"}],
            ["USD($)", "KHR(៛)"]
        ], [50, "*", "*", "*", "*", "*"], rows);
    }
    if (resource === "batches" && a === "products" && b && req.method === "GET") {
        const v = d.variants.find(x => x.barcode === b);
        if (!v) return send(res, {status: 404, success: false, message: "Product not found in stock"});
        const data = d.batches.filter(x => x.variant === v._id && x.qtyBase > 0).map(x => ({...clone(x), variant: popVariant(x.variant, false)}));
        return send(res, {status: 200, success: true, data});
    }

    // QR menu for customers: read-only, active items only, no login
    if (resource === "public" && a === "menu" && req.method === "GET") {
        const items = d.menuItems.filter(m => m.status)
            .map(m => {
                const {_id, name, nameKh, emoji, image, price, sizes, sessions, category, hasDrinkOptions} = clone(m);
                return {_id, name, nameKh, emoji, image, price, sizes, sessions, category, hasDrinkOptions};
            });
        const used = new Set(items.map(m => m.category));
        const categories = d.categories.filter(c => c.status && used.has(c._id)).map(c => ({_id: c._id, name: c.name}));
        // ?table=<id> comes from the table QR code
        const t = isObjectId(String(req.query.table ?? "")) ? findById(d.tables, String(req.query.table)) : null;
        const table = t ? {_id: t._id, name: t.name, zone: t.zone, canOrder: !!t.status} : null;
        return send(res, {status: 200, success: true, data: {store: StoreInfo, categories, items, table, session: getSessionByHour(new Date().getHours())}});
    }

    // Customer orders from the table QR code (no login)
    if (resource === "public" && a === "orders") {
        const tableId = String((req.method === "GET" ? req.query.table : req.body?.table) ?? "");
        const t = isObjectId(tableId) ? findById(d.tables, tableId) : null;
        if (!t) return badRequest(res, "Table not found. Please scan the QR code on your table again.");
        const open = d.orders.find(o => o.status === "open" && o.table === t._id);

        // What this table has ordered so far
        if (req.method === "GET") {
            if (!open) return send(res, {status: 200, success: true, data: null});
            const {orderNo, items, subtotal, discount, total, createdAt} = clone(open);
            return send(res, {status: 200, success: true, data: {orderNo, items, subtotal, discount, total, createdAt}});
        }
        if (req.method !== "POST") return notFoundRoute(res);
        if (!t.status) return badRequest(res, "This table is closed. Please ask our staff.");

        // Simple guard against double taps / spam: one order per table every 5 seconds
        const lastEvent = [...d.qrEvents].reverse().find(e => e.tableId === t._id);
        if (lastEvent && Date.now() - new Date(lastEvent.at).getTime() < 5000)
            return badRequest(res, "Your order was just sent. Please wait a moment.");

        const session = getSessionByHour(new Date().getHours());
        const body: Doc[] = Array.isArray(req.body?.items) ? req.body.items : [];
        if (!body.length || body.length > 30) return badRequest(res, "Please add 1 to 30 items");
        const at = now();
        const lines: Doc[] = [];
        for (const line of body) {
            const m = findById(d.menuItems, String(line.menuItem ?? ""));
            if (!m || !m.status) return badRequest(res, "An item is no longer available. Please refresh the menu.");
            if (!m.sessions.includes(session)) return badRequest(res, `${m.name} is not sold at this time`);
            const qty = Math.floor(Number(line.qty));
            if (!(qty >= 1 && qty <= 50)) return badRequest(res, "Quantity must be 1 to 50");
            const size = m.sizes?.length ? m.sizes.find((s: Doc) => s.name === line.size) ?? m.sizes[0] : null;
            const sugar = m.hasDrinkOptions ? String(line.sugar ?? "100%").slice(0, 10) : undefined;
            const ice = m.hasDrinkOptions ? String(line.ice ?? "Normal ice").slice(0, 20) : undefined;
            const note = String(line.note ?? "").trim().slice(0, 120);
            // Prices always come from the menu, never from the phone
            lines.push({
                key: [m._id, size?.name, sugar, ice, note].join("|"), menuItem: m._id, name: m.name, nameKh: m.nameKh ?? "", emoji: m.emoji ?? "",
                size: size?.name, sugar, ice, note, qty, unitPrice: Number(size?.price ?? m.price), source: "qr", addedAt: at
            });
        }

        let order = open;
        if (order) {
            lines.forEach(line => {
                const same = order!.items.find((item: Doc) => item.key === line.key);
                if (same) same.qty += line.qty; else order!.items.push({...line});
            });
            Object.assign(order, orderTotals(order.items, order.discount), {updatedAt: at});
        } else {
            const createdAt = new Date(at);
            const todayCount = d.orders.filter(o => format(new Date(o.createdAt), "yyyy-MM-dd") === format(createdAt, "yyyy-MM-dd")).length;
            order = {
                _id: newId(), orderNo: `${format(createdAt, "yyMMdd")}-${String(todayCount + 1).padStart(3, "0")}`,
                type: "dine_in", table: t._id, session, items: lines.map(line => ({...line})), discount: 0, ...orderTotals(lines, 0),
                note: "", status: "open", payment: null, cashier: "QR", source: "qr", qrNew: 0, qrLog: [],
                createdAt: at, updatedAt: at, __v: 0
            };
            d.orders.push(order);
        }
        const itemCount = lines.reduce((sum, line) => sum + line.qty, 0);
        order.qrNew = (order.qrNew ?? 0) + itemCount;
        // Remember what came from the phone, so a staff save made from an older copy keeps it
        order.qrLog = [...(order.qrLog ?? []), ...lines.map(line => ({...line}))];
        const note = String(req.body?.note ?? "").trim().slice(0, 200);
        if (note) order.note = [order.note, `📱 ${note}`].filter(Boolean).join(" · ");

        d.qrEvents.push({
            _id: newId(), at, tableId: t._id, tableName: t.name, orderId: order._id, orderNo: order.orderNo, itemCount,
            total: Number(lines.reduce((sum, line) => sum + line.qty * line.unitPrice, 0).toFixed(2)),
            items: lines.map(line => `${line.qty} x ${line.name}${line.size ? ` (${line.size})` : ""}`)
        });
        d.qrEvents = d.qrEvents.slice(-200);
        return send(res, {status: 201, success: true, message: "Order sent", data: {orderNo: order.orderNo, itemCount, total: order.total}});
    }

    // --- everything below needs a valid token ---
    const user = checkToken(req, res);
    if (!user) return;

    switch (resource) {
        case "categories":
            return simpleCollection(req, res, {
                list: () => d.categories, name: "Category", searchKeys: ["name"], unique: ["name"], statusFilter: true,
                canDelete: id => (d.products.some(p => p.category === id) || d.menuItems.some(m => m.category === id) ? "Category is in use" : null)
            }, a);
        case "units":
            return simpleCollection(req, res, {list: () => d.units, name: "Unit", searchKeys: ["name"], unique: ["name"]}, a);
        case "suppliers":
            return simpleCollection(req, res, {list: () => d.suppliers, name: "Supplier", searchKeys: ["name"], unique: ["email", "phone"], statusFilter: true}, a);
        case "users": {
            if (!a && req.method === "POST") {
                if (!req.body?.password) return badRequest(res, "password is required");
                delete req.body.password; // dummy: passwords are not stored
                if (req.body.active === undefined) req.body.active = true;
            }
            return simpleCollection(req, res, {
                list: () => d.users, name: "User", searchKeys: ["name", "username"], unique: ["username", "email", "phone"],
                out: u => clone(stripPassword(u)), updateMethod: "PATCH"
            }, a);
        }

        case "products": {
            if (a === "import" && req.method === "POST") return importProductsFromExcel(req, res);

            // /products
            if (!a) {
                if (req.method === "GET") {
                    const {status, category} = req.query;
                    const rows = status ? d.products.filter(p => p.status === (status === "true"))
                        : category ? d.products.filter(p => p.category === category) : d.products;
                    return getMany(req, res, rows, ["name"], p => popProduct(p._id));
                }
                if (req.method === "POST") {
                    const payload = req.body ?? {};
                    if (productNameTaken(String(payload.name ?? ""))) return badRequest(res, "Product name already exists");
                    if (!payload.variants?.length) return badRequest(res, "At least one variant is required");
                    const dup = payload.variants.find((v: Doc) => v.barcode && d.variants.some(x => x.barcode === v.barcode));
                    if (dup) return badRequest(res, "barcode already exists");
                    return send(res, {status: 201, success: true, data: createProduct(payload)});
                }
                return notFoundRoute(res);
            }

            // /products/:id/variants[/:variantId]
            if (b === "variants") {
                if (!c) {
                    if (req.method === "GET")
                        return getMany(req, res, d.variants.filter(v => v.product === a));
                    if (req.method === "POST") {
                        const payload = clean(req.body);
                        if (payload.barcode && d.variants.some(x => x.barcode === payload.barcode)) return badRequest(res, "barcode already exists");
                        const variant = {description: "", barcode: "", lowStockThreshold: null, ...payload, product: a, _id: newId(), __v: 0};
                        d.variants.push(variant);
                        return send(res, {status: 201, success: true, message: "Variant created successfully", data: clone(variant)});
                    }
                    return notFoundRoute(res);
                }
                const variant = findById(d.variants, c);
                if (req.method === "PUT") {
                    if (!variant) return notFound(res, "Variant");
                    const payload = clean(req.body);
                    delete payload._id;
                    if (payload.barcode && d.variants.some(x => x._id !== c && x.barcode === payload.barcode)) return badRequest(res, "barcode already exists");
                    Object.assign(variant, payload, {product: idOf(payload.product) ?? variant.product});
                    return send(res, {status: 200, success: true, message: "Variant updated successfully", data: clone(variant)});
                }
                if (req.method === "DELETE") {
                    const inUse = variantInBatch(c);
                    if (inUse) return badRequest(res, inUse);
                    if (!variant) return notFound(res, "Variant");
                    d.variants.splice(d.variants.indexOf(variant), 1);
                    return send(res, {status: 204, success: true, message: "Variant deleted successfully", data: variant});
                }
                return notFoundRoute(res);
            }

            // /products/:id  (id or barcode)
            if (req.method === "GET") {
                if (isObjectId(a)) {
                    const p = popProduct(a);
                    return p ? send(res, {status: 200, success: true, data: p}) : notFound(res, "Product");
                }
                const v = d.variants.find(x => x.barcode === a);
                return v ? send(res, {status: 200, success: true, data: popVariant(v._id)}) : notFound(res, "Product");
            }
            const product = findById(d.products, a);
            if (req.method === "PUT") {
                const payload = clean(req.body);
                if (typeof payload.name === "string") {
                    if (productNameTaken(payload.name, a)) return badRequest(res, "Product name already exists");
                    payload.name = payload.name.trim();
                }
                if (!product) return notFound(res, "Product");
                if (payload.categoryId !== undefined || payload.category !== undefined)
                    payload.category = idOf(payload.category ?? payload.categoryId);
                delete payload._id;
                delete payload.categoryId;
                delete payload.variants;
                Object.assign(product, payload, {updatedAt: now()});
                return send(res, {status: 200, success: true, message: "Product updated successfully", data: popProduct(a)});
            }
            if (req.method === "DELETE") {
                for (const v of d.variants.filter(x => x.product === a)) {
                    const inUse = variantInBatch(v._id);
                    if (inUse) return badRequest(res, inUse);
                }
                d.variants = d.variants.filter(x => x.product !== a);
                if (!product) return notFound(res, "Product");
                d.products.splice(d.products.indexOf(product), 1);
                return send(res, {status: 204, success: true, message: "Product deleted successfully", data: product});
            }
            return notFoundRoute(res);
        }

        case "batches": {
            if (!a) {
                if (req.method === "GET") {
                    const {status, startDate, endDate, categoryId, q} = req.query;
                    let rows = d.batches.filter(x => batchStatusFilter(x, status) && dateRange(x.importDate, startDate, endDate));
                    const productOf = (x: Doc) => findById(d.products, findById(d.variants, x.variant)?.product);
                    if (categoryId) rows = rows.filter(x => productOf(x)?.category === categoryId);
                    if (q) {
                        const kw = String(q).trim().toLowerCase();
                        rows = rows.filter(x => String(productOf(x)?.name ?? "").toLowerCase().includes(kw));
                    }
                    return getMany(req, res, rows, [], x => popBatch(x));
                }
                if (req.method === "POST") {
                    const doc = {status: true, ...clean(req.body), _id: newId(), createdAt: now(), updatedAt: now(), __v: 0};
                    d.batches.push(doc);
                    return send(res, {status: 201, success: true, message: "Batch created successfully", data: popBatch(doc)});
                }
                return notFoundRoute(res);
            }
            const batch = findById(d.batches, a);
            if (req.method === "GET")
                return batch ? send(res, {status: 200, success: true, data: popBatch(batch, true)}) : notFound(res, "Batch");
            if (req.method === "PATCH") {
                if (!batch) return notFound(res, "Batch");
                const payload = clean(req.body);
                delete payload._id;
                if (payload.variant) payload.variant = idOf(payload.variant);
                if (payload.supplier) payload.supplier = idOf(payload.supplier);
                Object.assign(batch, payload, {updatedAt: now()});
                return send(res, {status: 200, success: true, message: "Batch updated successfully", data: popBatch(batch, true)});
            }
            return notFoundRoute(res);
        }

        case "imports": {
            if (!a) {
                if (req.method === "GET") {
                    const {status, startDate, endDate} = req.query;
                    const rows = d.imports.filter(x => (!status || x.status === status) && dateRange(x.importDate, startDate, endDate));
                    return getMany(req, res, rows, [], popImportList);
                }
                if (req.method === "POST") {
                    const payload = buildImportPayload(req.body ?? {});
                    if (!payload.items.length) return badRequest(res, "Import validation failed: items: At least one item is required");
                    const doc = {note: "", status: "drafted", ...payload, importNo: `IMP-${Date.now()}`, _id: newId(), createdAt: now(), updatedAt: now(), __v: 0};
                    d.imports.push(doc);
                    return send(res, {status: 201, success: true, message: "Import created successfully", data: clone(doc)});
                }
                return notFoundRoute(res);
            }
            if (!isObjectId(a)) return badRequest(res, "Invalid ID");
            const imp = findById(d.imports, a);

            if (b === "confirm" && req.method === "PATCH") {
                if (!imp) return notFound(res, "Import");
                if (imp.status !== "drafted") return badRequest(res, "Only drafted import can be confirmed");
                const {importNo, importDate, supplier, exchangeRate} = imp;
                for (const item of groupImportItems(imp.items)) {
                    const existing = d.batches.find(x => x.variant === item.variant && x.batchNumber === item.batchNumber && x.expiryDate === item.expiryDate);
                    if (existing)
                        Object.assign(existing, {qtyBase: existing.qtyBase + item.qtyBase, exchangeRate, sellingPrices: item.sellingPrices, updatedAt: now()});
                    else
                        d.batches.push({
                            importNo, importDate, supplier, exchangeRate, ...item,
                            lowStockThreshold: findById(d.variants, item.variant)?.lowStockThreshold ?? null,
                            status: true, _id: newId(), createdAt: now(), updatedAt: now(), __v: 0
                        });
                }
                imp.status = "confirmed";
                imp.updatedAt = now();
                return send(res, {status: 200, success: true, message: "Import confirmed successfully"});
            }
            if (b === "cancel" && req.method === "PATCH") {
                if (!imp) return notFound(res, "Import");
                const isAdminCancel = user.role === "admin" && imp.status === "confirmed";
                if (imp.status !== "drafted" && !isAdminCancel) return badRequest(res, "Only drafted import can be cancelled");
                if (isAdminCancel) {
                    for (const item of groupImportItems(imp.items)) {
                        const existing = d.batches.find(x => x.variant === item.variant && x.batchNumber === item.batchNumber && x.expiryDate === item.expiryDate);
                        if (existing) existing.qtyBase = Math.max(0, existing.qtyBase - item.qtyBase);
                    }
                }
                imp.status = "cancelled";
                imp.updatedAt = now();
                return send(res, {status: 200, success: true, message: "Import cancelled successfully"});
            }
            if (b) return notFoundRoute(res);

            if (req.method === "GET")
                return imp ? send(res, {status: 200, success: true, data: popImportDetail(imp)}) : notFound(res, "Import");
            if (req.method === "PUT") {
                if (!imp) return notFound(res, "Import");
                const payload = clean(buildImportPayload(req.body ?? {}));
                delete payload._id;
                Object.assign(imp, payload, {updatedAt: now()});
                return send(res, {status: 200, success: true, message: "Import updated successfully", data: popImportDetail(imp)});
            }
            return notFoundRoute(res);
        }

        case "exports": {
            if (!a) {
                if (req.method === "GET") {
                    const {startDate, endDate} = req.query;
                    return getMany(req, res, d.exports.filter(x => dateRange(x.exportDate, startDate, endDate)));
                }
                if (req.method === "POST") {
                    const payload = {...req.body};
                    const items: Doc[] = payload.items ?? [];
                    const sum = (cur: string) => items.filter(i => i.totalPrice?.currency === cur).reduce((s, i) => s + (i.totalPrice?.price ?? 0), 0);
                    items.forEach(item => {
                        const batch = findById(d.batches, item.batchId);
                        if (batch) batch.qtyBase = item.qtyBase - item.baseQty;
                    });
                    const doc = {
                        customer: "", note: "", status: "drafted", ...payload,
                        items: items.map(i => ({...i, variant: idOf(i.variant)})),
                        totalAmount: {usd: sum("usd"), khr: sum("khr")}, exportDate: today(),
                        exportNo: `EXP-${Date.now()}`, _id: newId(), createdAt: now(), updatedAt: now(), __v: 0
                    };
                    d.exports.push(doc);
                    return send(res, {status: 201, success: true, message: "Export created successfully", data: clone(doc)});
                }
                return notFoundRoute(res);
            }
            if (b) return notFoundRoute(res); // real API has no /exports/:id/:status route
            if (req.method === "GET") {
                if (!isObjectId(a)) return badRequest(res, "Invalid ID");
                const exp = findById(d.exports, a);
                return exp ? send(res, {status: 200, success: true, data: popExportDetail(exp)}) : notFound(res, "Export");
            }
            return notFoundRoute(res);
        }

        case "dashboard": {
            if (a === "sales") {
                const date = String(req.query.date || today());
                const dayOrders = d.orders.filter(o => format(new Date(o.createdAt), "yyyy-MM-dd") === date);
                const paid = dayOrders.filter(o => o.status === "paid");
                const sum = (list: Doc[]) => Number(list.reduce((s, o) => s + o.total, 0).toFixed(2));
                const totalSales = sum(paid);
                const best = new Map<string, Doc>();
                paid.forEach(o => o.items.forEach((item: Doc) => {
                    const row = best.get(item.menuItem) ?? {name: item.name, nameKh: item.nameKh, emoji: item.emoji, qty: 0, total: 0};
                    row.qty += item.qty;
                    row.total = Number((row.total + item.qty * item.unitPrice).toFixed(2));
                    best.set(item.menuItem, row);
                }));
                const openOrders = d.orders.filter(o => o.status === "open");
                return send(res, {status: 200, success: true, data: {
                    date, totalSales, orderCount: paid.length,
                    averageOrder: paid.length ? Number((totalSales / paid.length).toFixed(2)) : 0,
                    openTables: openOrders.filter(o => o.table).length,
                    openTabsTotal: sum(openOrders),
                    bySession: ["morning", "afternoon", "evening"].map(session => {
                        const list = paid.filter(o => o.session === session);
                        return {session, total: sum(list), count: list.length};
                    }),
                    byPayment: ["cash", "khqr"].map(method => {
                        const list = paid.filter(o => o.payment?.method === method);
                        return {method, total: sum(list), count: list.length};
                    }),
                    bestSellers: [...best.values()].sort((x, y) => y.qty - x.qty).slice(0, 6),
                    byHour: Array.from({length: 24}, (_, hour) => ({hour, total: sum(paid.filter(o => new Date(o.createdAt).getHours() === hour))}))
                }});
            }
            if (a === "overview")
                return send(res, {status: 200, success: true, data: {overview: {
                    totalCategories: d.categories.length, totalSuppliers: d.suppliers.length,
                    totalProducts: d.products.length, totalBatches: d.batches.length
                }}});
            if (a === "imports") {
                const {importDate} = req.query;
                return getMany(req, res, d.imports.filter(x => !importDate || x.importDate === importDate), [], popImportList);
            }
            if (a === "exports") {
                const {exportDate} = req.query;
                return getMany(req, res, d.exports.filter(x => !exportDate || x.exportDate === exportDate));
            }
            if (a === "alert" && b === "low-stock")
                return getMany(req, res, d.batches.filter(x => x.lowStockThreshold != null && x.qtyBase <= x.lowStockThreshold), [], x => popBatch(x));
            if (a === "alert" && b === "expiring")
                return getMany(req, res, d.batches.filter(x => x.expiryDate <= today() && x.qtyBase > 0), [], x => popBatch(x));
            return notFoundRoute(res);
        }

        case "files": {
            if (a === "upload" && req.method === "POST") {
                const files = await parseFiles(req).catch(() => null);
                if (!files) return badRequest(res, "Invalid upload");
                if (!files.length) return badRequest(res, "Files are required");
                const data = await Promise.all(files.map(async f => {
                    const fileId = newId();
                    d.files.set(fileId, {buffer: await fs.readFile(f.filepath), mimetype: f.mimetype || "application/octet-stream", name: f.originalFilename || fileId});
                    return {fileId, url: `/api/files/raw/${fileId}`};
                }));
                return send(res, {status: 201, success: true, message: "File uploaded successfully", data});
            }
            if (a === "delete" && b && req.method === "DELETE") {
                d.files.delete(b);
                return send(res, {status: 204, success: true, message: "File deleted successfully"});
            }
            return notFoundRoute(res);
        }


        // ================= POS (café & pub) =================
        case "menu-items": {
            const out = (m: Doc) => ({...clone(m), category: popCategory(m.category)});
            if (!a && req.method === "GET") {
                const {category, session, status} = req.query;
                const rows = d.menuItems.filter(m =>
                    (!category || m.category === category) &&
                    (!session || m.sessions.includes(session)) &&
                    (!status || m.status === (status === "true")));
                return getMany(req, res, rows, ["name", "nameKh"], out);
            }
            if (!a && req.method === "POST") {
                if (!req.body?.category) return badRequest(res, "Category is required");
                req.body = {image: "", emoji: "🍽️", sizes: [], sessions: [], hasDrinkOptions: false, nameKh: "", ...req.body};
            }
            return simpleCollection(req, res, {list: () => d.menuItems, name: "Menu item", searchKeys: ["name", "nameKh"], unique: ["name"], out}, a);
        }

        case "tables": {
            const openOrderOf = (tableId: string) => d.orders.find(o => o.status === "open" && o.table === tableId);
            const out = (t: Doc) => {
                const order = openOrderOf(t._id);
                return {
                    ...clone(t),
                    currentOrder: order ? {
                        _id: order._id, orderNo: order.orderNo, total: order.total, createdAt: order.createdAt,
                        itemCount: order.items.reduce((sum: number, item: Doc) => sum + item.qty, 0),
                        qrNew: order.qrNew ?? 0
                    } : null
                };
            };
            if (a && req.method === "DELETE" && openOrderOf(a)) return badRequest(res, "Table has an open order");
            return simpleCollection(req, res, {list: () => d.tables, name: "Table", searchKeys: ["name"], unique: ["name"], statusFilter: true, out}, a);
        }

        case "orders": {
            const popOrder = (o: Doc) => {
                const t = findById(d.tables, o.table);
                return {...clone(o), table: t ? {_id: t._id, name: t.name, zone: t.zone} : null};
            };
            const tableBusy = (tableId: string, exceptOrderId?: string) =>
                d.orders.some(o => o.status === "open" && o.table === tableId && o._id !== exceptOrderId);
            const cleanItems = (items: Doc[] = []) => items
                .filter(item => Number(item.qty) > 0)
                .map(item => ({
                    key: item.key, menuItem: item.menuItem, name: item.name, nameKh: item.nameKh ?? "", emoji: item.emoji ?? "",
                    size: item.size, sugar: item.sugar, ice: item.ice, note: item.note ?? "",
                    qty: Number(item.qty), unitPrice: Number(item.unitPrice),
                    ...(item.source ? {source: item.source, addedAt: item.addedAt} : {})
                }));

            // New QR orders since "after" (staff alerts)
            if (a === "qr-feed" && req.method === "GET") {
                const after = String(req.query.after ?? "");
                return send(res, {status: 200, success: true, data: d.qrEvents.filter(e => !after || e.at > after), meta: {now: now()}});
            }

            if (!a) {
                if (req.method === "GET") {
                    const {date, session, status, type, table} = req.query;
                    const rows = d.orders.filter(o =>
                        (!date || format(new Date(o.createdAt), "yyyy-MM-dd") === date) &&
                        (!session || o.session === session) &&
                        (!status || o.status === status) &&
                        (!type || o.type === type) &&
                        (!table || o.table === table));
                    return getMany(req, res, rows, ["orderNo"], popOrder);
                }
                if (req.method === "POST") {
                    const body = req.body ?? {};
                    const items = cleanItems(body.items);
                    if (!items.length) return badRequest(res, "At least one item is required");
                    const isDineIn = body.type === "dine_in";
                    const tableId = isDineIn ? idOf(body.table) : null;
                    if (isDineIn && !findById(d.tables, tableId)) return badRequest(res, "Please choose a table");
                    if (isDineIn && tableBusy(tableId)) return badRequest(res, "This table already has an open order");
                    const createdAt = new Date();
                    const todayCount = d.orders.filter(o => format(new Date(o.createdAt), "yyyy-MM-dd") === format(createdAt, "yyyy-MM-dd")).length;
                    const discount = Number(body.discount || 0);
                    const order = {
                        _id: newId(), orderNo: `${format(createdAt, "yyMMdd")}-${String(todayCount + 1).padStart(3, "0")}`,
                        type: isDineIn ? "dine_in" : "takeaway", table: tableId, session: getSessionByHour(createdAt.getHours()),
                        items, discount, ...orderTotals(items, discount), note: body.note ?? "",
                        status: "open", payment: null, cashier: user.name ?? user.username ?? "",
                        createdAt: createdAt.toISOString(), updatedAt: createdAt.toISOString(), __v: 0
                    };
                    d.orders.push(order);
                    return send(res, {status: 201, success: true, message: "Order created successfully", data: popOrder(order)});
                }
                return notFoundRoute(res);
            }

            if (!isObjectId(a)) return badRequest(res, "Invalid ID");
            const order = findById(d.orders, a);
            if (!order) return notFound(res, "Order");

            if (!b && req.method === "GET")
                return send(res, {status: 200, success: true, data: popOrder(order)});
            if (!b && req.method === "PUT") {
                if (order.status !== "open") return badRequest(res, "Only open orders can be changed");
                const body = req.body ?? {};
                const items = body.items ? cleanItems(body.items) : order.items;
                // Staff edited an older copy of this tab: add back what customers ordered by QR since then
                const base = String(body.baseUpdatedAt ?? "");
                if (base && body.items)
                    (order.qrLog ?? []).filter((line: Doc) => line.addedAt > base).forEach((line: Doc) => {
                        const same = items.find((item: Doc) => item.key === line.key);
                        if (same) same.qty += line.qty; else items.push({...line});
                    });
                if (!items.length) return badRequest(res, "At least one item is required");
                const discount = body.discount !== undefined ? Number(body.discount || 0) : order.discount;
                Object.assign(order, {items, discount, ...orderTotals(items, discount), note: body.note ?? order.note, updatedAt: now()});
                return send(res, {status: 200, success: true, message: "Order updated successfully", data: popOrder(order)});
            }
            if (b === "pay" && req.method === "PATCH") {
                if (order.status !== "open") return badRequest(res, "Only open orders can be paid");
                const payment = req.body?.payment;
                if (!payment?.method) return badRequest(res, "Payment is required");
                // A customer may have ordered more by QR while the cashier was taking payment
                const expected = req.body?.expectedTotal;
                if (expected !== undefined && Number(expected) !== Number(order.total))
                    return send(res, {status: 409, success: false, message: "pos.alert.totalChanged", data: popOrder(order)});
                Object.assign(order, {status: "paid", payment, paidAt: now(), updatedAt: now()});
                return send(res, {status: 200, success: true, message: "Payment complete", data: popOrder(order)});
            }
            if (b === "seen" && req.method === "PATCH") {
                order.qrNew = 0;
                return send(res, {status: 200, success: true, data: popOrder(order)});
            }
            if (b === "cancel" && req.method === "PATCH") {
                if (order.status !== "open") return badRequest(res, "Only open orders can be cancelled");
                Object.assign(order, {status: "cancelled", updatedAt: now()});
                return send(res, {status: 200, success: true, message: "Order cancelled", data: popOrder(order)});
            }
            return notFoundRoute(res);
        }

        default:
            return notFoundRoute(res);
    }
};
