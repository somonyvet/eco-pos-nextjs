import {verifyToken} from "@/validators/token-validator";
import {PermissionEnum} from "@/components/types/enums/permission.enum";
import Product from "@/models/product";
import {ApiCrudService} from "@/pages/api/services/crud.service";
import {ProductProps} from "@/components/types/product";
import {NextApiRequest, NextApiResponse} from "next";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import Variant from "@/models/variant";
import mongoose, {PopulateOptions} from "mongoose";
import {UnitProps, VariantProps} from "@/components/types/variant";
import {ensureVariantNotUsedInBatch} from "@/pages/api/utils/variant-delete-guard";
import formidable, {File as FormidableFile} from "formidable";
import fs from "fs/promises";
import * as XLSX from "xlsx";
import Category from "@/models/category";
import {hydrateVariantUnits} from "@/components/utils/unitHelper";

interface CreateProductPayload extends Omit<ProductProps, "categoryId" | "category"> {
    category: string;
    variants: VariantProps[];
}

export class ProductService extends ApiCrudService {
    private readonly req: NextApiRequest;
    private readonly res: NextApiResponse;
    private readonly populate: PopulateOptions = {path: "category"};

    constructor(req: NextApiRequest, res: NextApiResponse) {
        super("Product");
        this.req = req;
        this.res = res;
    }

    private escapeRegExp(value: string) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    private normalizeCell(value: any) {
        return typeof value === "string" ? value.trim() : value;
    }

    private getCellValue(row: Record<string, any>, keys: string[]) {
        for (const key of keys) {
            if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== "")
                return row[key];
        }

        return "";
    }

    private normalizeBoolean(value: any, defaultValue: boolean = true) {
        if (value === undefined || value === null || value === "")
            return defaultValue;

        if (typeof value === "boolean")
            return value;

        if (typeof value === "number")
            return value !== 0;

        const normalizedValue = String(value).trim().toLowerCase();

        if (["true", "1", "yes", "active"].includes(normalizedValue))
            return true;
        if (["false", "0", "no", "inactive"].includes(normalizedValue))
            return false;

        throw new Error(`Invalid status value "${value}"`);
    }

    private normalizeInteger(value: any, fieldName: string) {
        if (value === undefined || value === null || value === "")
            return 0;

        const parsedValue = Number(value);
        if (!Number.isInteger(parsedValue) || parsedValue < 0)
            throw new Error(`${fieldName} must be a non-negative integer`);

        return parsedValue;
    }

    private parseUnitEntry(unit: string, normalizedBaseUnit: string) {
        const bracketMatch = unit.match(/^(.+?)\s*\[\s*(\d+)\s*(?:,\s*([^\]]+?)\s*)?\]$/);
        if (bracketMatch) {
            const [, rawName, rawValue, rawCompareUnit] = bracketMatch;
            const name = rawName.trim();
            const parsedValue = Number(rawValue);
            const compareUnit = rawCompareUnit?.trim() || normalizedBaseUnit;

            if (!name)
                throw new Error(`Invalid units format "${unit}"`);
            if (!Number.isInteger(parsedValue) || parsedValue <= 0)
                throw new Error(`Invalid unit value "${rawValue}" for unit "${name}"`);

            return {
                name,
                value: parsedValue,
                compareUnit
            };
        }

        const [name, value, compareUnit] = unit.split(":").map(item => item.trim());
        if (!name || !value)
            throw new Error(`Invalid units format "${unit}"`);

        const parsedValue = Number(value);
        if (!Number.isInteger(parsedValue) || parsedValue <= 0)
            throw new Error(`Invalid unit value "${value}" for unit "${name}"`);

        return {
            name,
            value: parsedValue,
            compareUnit: compareUnit || normalizedBaseUnit
        };
    }

    private parseUnitsFromColumns(row: Record<string, any>, baseUnit: string) {
        const normalizedBaseUnit = String(baseUnit || "").trim();
        const unitIndexes = Array.from(new Set(
            Object.keys(row)
                .map(key => {
                    const match = key.match(/^(?:unit|value)(\d+)$/i);
                    return match ? Number(match[1]) : null;
                })
                .filter((value): value is number => value !== null)
        )).sort((a, b) => a - b);

        if (!unitIndexes.length)
            return null;

        const parsedUnits: UnitProps[] = [];
        let hasSimplifiedUnitData = false;

        for (const [index, unitIndex] of unitIndexes.entries()) {
            const name = String(this.normalizeCell(this.getCellValue(row, [`unit${unitIndex}`])) || "");
            const rawValue = this.getCellValue(row, [`value${unitIndex}`]);
            const hasName = !!name;
            const hasValue = !(rawValue === undefined || rawValue === null || String(rawValue).trim() === "");

            if (!hasName && !hasValue)
                continue;

            hasSimplifiedUnitData = true;
            const compareUnit = index === 0 ? normalizedBaseUnit : parsedUnits[index - 1].name;

            if (!hasName)
                throw new Error(`unit${unitIndex} is required when simplified unit columns are used`);
            if (!hasValue)
                throw new Error(`value${unitIndex} is required when simplified unit columns are used`);

            const parsedValue = Number(rawValue);
            if (!Number.isInteger(parsedValue) || parsedValue <= 0)
                throw new Error(`Invalid value${unitIndex} "${rawValue}" for unit "${name}"`);

            parsedUnits.push({
                name,
                value: parsedValue,
                compareUnit
            });
        }

        if (!hasSimplifiedUnitData)
            return null;

        return hydrateVariantUnits([{
            name: normalizedBaseUnit,
            value: 1,
            compareUnit: normalizedBaseUnit
        }, ...parsedUnits], normalizedBaseUnit);
    }

    private parseUnits(unitsValue: any, baseUnit: string): UnitProps[] {
        const normalizedBaseUnit = String(baseUnit || "").trim();
        if (!normalizedBaseUnit)
            throw new Error("Base unit is required");

        if (unitsValue === undefined || unitsValue === null || String(unitsValue).trim() === "")
            return hydrateVariantUnits([{name: normalizedBaseUnit, value: 1, compareUnit: normalizedBaseUnit}], normalizedBaseUnit);

        const parsedUnits = String(unitsValue)
            .split("|")
            .map(unit => unit.trim())
            .filter(Boolean)
            .map(unit => this.parseUnitEntry(unit, normalizedBaseUnit));

        const baseUnitIndex = parsedUnits.findIndex(unit => unit.name.toLowerCase() === normalizedBaseUnit.toLowerCase());
        const units = parsedUnits.filter((_, index) => index !== baseUnitIndex);

        units.unshift({
            name: normalizedBaseUnit,
            value: 1,
            compareUnit: normalizedBaseUnit
        });

        return hydrateVariantUnits(units, normalizedBaseUnit);
    }

    private resolveVariantUnits(row: Record<string, any>, baseUnit: string) {
        const unitsFromColumns = this.parseUnitsFromColumns(row, baseUnit);
        if (unitsFromColumns)
            return unitsFromColumns;

        return this.parseUnits(this.getCellValue(row, ["units"]), baseUnit);
    }

    private async parseImportFile() {
        const form = formidable({multiples: false, keepExtensions: true});

        return await new Promise<FormidableFile>((resolve, reject) => {
            form.parse(this.req, (err, _fields, files) => {
                if (err)
                    return reject(err);

                const uploadedFile = this.toArray(files.file)[0] ?? this.toArray(files.files)[0];
                if (!uploadedFile)
                    return reject(new Error("Excel file is required"));

                resolve(uploadedFile);
            });
        });
    }

    private async resolveImportCategory(
        row: Record<string, any>,
        rowNumber: number,
        categoriesById: Map<string, string>,
        categoriesByName: Map<string, string>,
        createdCategoryIds: Set<string>
    ) {
        const categoryIdValue = String(this.normalizeCell(this.getCellValue(row, ["categoryId"])) || "");
        if (categoryIdValue) {
            if (!categoriesById.has(categoryIdValue))
                throw new Error(`Row ${rowNumber}: categoryId "${categoryIdValue}" does not exist`);

            return categoryIdValue;
        }

        const categoryNameValue = String(this.normalizeCell(this.getCellValue(row, ["categoryName", "category"])) || "");
        if (!categoryNameValue)
            throw new Error(`Row ${rowNumber}: category is required`);

        const normalizedCategoryName = categoryNameValue.trim().toLowerCase();
        const existingCategoryId = categoriesByName.get(normalizedCategoryName);
        if (existingCategoryId)
            return existingCategoryId;

        const createdCategory = await Category.create({
            name: categoryNameValue.trim(),
            status: true
        });
        const createdCategoryId = String(createdCategory._id);

        categoriesById.set(createdCategoryId, createdCategory.name);
        categoriesByName.set(normalizedCategoryName, createdCategoryId);
        createdCategoryIds.add(createdCategoryId);

        return createdCategoryId;
    }

    private async buildImportPayloads(file: FormidableFile) {
        const buffer = await fs.readFile(file.filepath);
        const workbook = XLSX.read(buffer, {type: "buffer"});
        const sheetName = workbook.SheetNames[0];

        if (!sheetName)
            throw new Error("Excel file is empty");

        const worksheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {defval: ""});
        if (!rows.length)
            throw new Error("Excel file does not contain any product rows");

        const categories = await Category.find({}).select("_id name").lean();
        const categoriesById = new Map(categories.map(category => [String(category._id), String(category.name)]));
        const categoriesByName = new Map(categories.map(category => [String(category.name).trim().toLowerCase(), String(category._id)]));
        const payloadByProduct = new Map<string, CreateProductPayload>();
        const fileBarcodes = new Set<string>();
        const createdCategoryIds = new Set<string>();

        for (const [index, row] of rows.entries()) {
            const rowNumber = index + 2;
            const productName = String(this.normalizeCell(this.getCellValue(row, ["productName", "name"])) || "");
            const barcode = String(this.normalizeCell(this.getCellValue(row, ["barcode"])) || "");
            const baseUnit = String(this.normalizeCell(this.getCellValue(row, ["baseUnit"])) || "");

            if (!productName)
                throw new Error(`Row ${rowNumber}: productName is required`);
            if (!barcode)
                throw new Error(`Row ${rowNumber}: barcode is required`);
            if (!baseUnit)
                throw new Error(`Row ${rowNumber}: baseUnit is required`);
            if (fileBarcodes.has(barcode))
                throw new Error(`Row ${rowNumber}: barcode "${barcode}" is duplicated in the file`);

            fileBarcodes.add(barcode);

            const normalizedCategoryId = await this.resolveImportCategory(row, rowNumber, categoriesById, categoriesByName, createdCategoryIds);

            const variant: VariantProps = {
                name: productName,
                barcode,
                description: String(this.normalizeCell(this.getCellValue(row, ["description"])) || ""),
                image: null,
                baseUnit,
                lowStockThreshold: this.normalizeInteger(this.getCellValue(row, ["lowStockThreshold"]), "lowStockThreshold"),
                units: this.resolveVariantUnits(row, baseUnit)
            };
            const productKey = productName.trim().toLowerCase();
            const nextProductPayload = {
                name: productName,
                category: normalizedCategoryId,
                manufacturer: String(this.normalizeCell(this.getCellValue(row, ["manufacturer"])) || ""),
                image: String(this.normalizeCell(this.getCellValue(row, ["image"])) || ""),
                status: true,
                barcode: "",
                variants: [variant]
            } as CreateProductPayload;
            const existingPayload = payloadByProduct.get(productKey);

            if (!existingPayload) {
                payloadByProduct.set(productKey, nextProductPayload);
                continue;
            }

            if (
                existingPayload.category !== nextProductPayload.category ||
                existingPayload.manufacturer !== nextProductPayload.manufacturer ||
                existingPayload.image !== nextProductPayload.image ||
                existingPayload.status !== nextProductPayload.status
            ) {
                throw new Error(`Row ${rowNumber}: repeated product "${productName}" must use the same product-level values`);
            }

            existingPayload.variants.push(variant);
        }

        const payloads = Array.from(payloadByProduct.values());
        const existingBarcodes = await Variant.find({barcode: {$in: Array.from(fileBarcodes)}}).select("barcode").lean();
        if (existingBarcodes.length)
            throw new Error(`Barcode already exists: ${existingBarcodes.map(item => item.barcode).join(", ")}`);

        for (const payload of payloads) {
            const {exists} = await this.findProductByName(payload.name);
            if (exists)
                throw new Error(`Product name already exists: ${payload.name}`);
        }

        return {
            payloads,
            createdCategoryIds: Array.from(createdCategoryIds)
        };
    }

    private async findProductByName(name?: string, excludeId?: string) {
        const normalizedName = name?.trim();
        if (!normalizedName)
            return {exists: false, normalizedName};

        const existingProduct = await Product.findOne({
            name: {
                $regex: `^${this.escapeRegExp(normalizedName)}$`,
                $options: "i"
            },
            ...(excludeId ? {_id: {$ne: excludeId}} : {})
        }).select("_id").lean();

        return {
            exists: !!existingProduct,
            normalizedName
        };
    }

    private async ensureUniqueProductName(name?: string, excludeId?: string) {
        const {exists, normalizedName} = await this.findProductByName(name, excludeId);
        if (exists) {
            responseHelper(this.res, {
                status: 400,
                success: false,
                message: "Product name already exists"
            });

            return {isValid: false, normalizedName};
        }

        return {isValid: true, normalizedName};
    }

    private async persistProduct(payload: CreateProductPayload) {
        const {variants, ...productPayload} = payload;
        const createdProduct = await Product.create(productPayload);

        try {
            const product = await Product.findById(createdProduct._id).populate("category").lean();
            const variantsPayload = variants.map(variant => ({product: createdProduct._id, ...variant}));
            const createdVariants = await Variant.insertMany(variantsPayload);

            return {
                ...product,
                variants: createdVariants
            };
        } catch (err) {
            await Variant.deleteMany({product: createdProduct._id});
            await Product.findByIdAndDelete(createdProduct._id);
            throw err;
        }
    }

    private toArray<T>(value: T | T[] | undefined) {
        if (!value) return [];
        return Array.isArray(value) ? value : [value];
    }

    async getAllProducts() {
        verifyToken({req: this.req, res: this.res, verifyAuth: true, permission: PermissionEnum.PRODUCT.VIEW});

        const {status, category} = this.req.query;
        const params: Record<string, any> = {};
        if (status)
            params.status = status === "true";
        else if (category)
            params.category = category;

        return super.getMany({req: this.req, res: this.res, searchKeys: ["name"], CollectionModel: Product, populate: this.populate, params});
    }

    async createProduct(payload: ProductProps & {variants: VariantProps[]}) {
        const {variants, ...productPayload} = payload!;
        const nextProductPayload = productPayload as Record<string, any>;

        verifyToken({req: this.req, res: this.res, verifyAuth: true, permission: PermissionEnum.PRODUCT.CREATE});

        const {isValid, normalizedName} = await this.ensureUniqueProductName(nextProductPayload.name);
        if (!isValid)
            return;

        nextProductPayload.name = normalizedName!;

        if (!variants.length)
            return responseHelper(this.res, {
                status: 400,
                success: false,
                message: "At least one variant is required"
            })

        await this.persistProduct({
            ...nextProductPayload,
            category: String(nextProductPayload.category),
            variants: variants.map(variant => ({
                ...variant,
                units: hydrateVariantUnits(variant.units as UnitProps[], variant.baseUnit)
            }))
        } as CreateProductPayload).then(data => {
            return responseHelper(this.res, {
                status: 201,
                success: true,
                data
            })
        }).catch(err => {
            if (err?.code === 11000) {
                const keyError = Object.keys(err.keyValue)[0];
                return responseHelper(this.res, {
                    status: 400,
                    success: false,
                    message: `${keyError} already exists`
                })
            }

            return responseHelper(this.res, {
                status: 400,
                success: false,
                message: err.message
            })
        })
    }

    async importProductsFromExcel() {
        verifyToken({req: this.req, res: this.res, verifyAuth: true, permission: PermissionEnum.PRODUCT.CREATE});

        const createdProductIds: string[] = [];
        let createdCategoryIds: string[] = [];

        try {
            const file = await this.parseImportFile();
            const importData = await this.buildImportPayloads(file);
            const payloads = importData.payloads;
            createdCategoryIds = importData.createdCategoryIds;
            const products = [];

            for (const payload of payloads) {
                const product = await this.persistProduct(payload);
                createdProductIds.push(String(product?._id));
                products.push(product);
            }

            return responseHelper(this.res, {
                status: 201,
                success: true,
                message: `${products.length} product${products.length > 1 ? "s" : ""} imported successfully`,
                data: {
                    totalProducts: products.length,
                    totalVariants: products.reduce((count, product) => count + (product.variants?.length ?? 0), 0),
                    products
                }
            })
        } catch (err: any) {
            if (createdProductIds.length) {
                await Variant.deleteMany({product: {$in: createdProductIds}});
                await Product.deleteMany({_id: {$in: createdProductIds}});
            }
            if (createdCategoryIds.length)
                await Category.deleteMany({_id: {$in: createdCategoryIds}});

            return responseHelper(this.res, {
                status: 400,
                success: false,
                message: err.message
            })
        }
    }

    async getProductDetail(_id: string) {
        verifyToken({req: this.req, res: this.res, verifyAuth: true, permission: PermissionEnum.PRODUCT.VIEW});

        if (mongoose.Types.ObjectId.isValid(_id))
            return super.getById({res: this.res, _id, CollectionModel: Product, populate: this.populate});
        else
            return super.getOne({res: this.res, CollectionModel: Variant, populate: {path: "product", populate: {path: "category", model: "Category"}}, params: {barcode: _id}});
    }

    async updateProduct(_id: string, payload: Record<string, any>) {
        verifyToken({req: this.req, res: this.res, verifyAuth: true, permission: PermissionEnum.PRODUCT.UPDATE});

        if (typeof payload?.name === "string") {
            const {isValid, normalizedName} = await this.ensureUniqueProductName(payload.name, _id);
            if (!isValid)
                return;

            payload.name = normalizedName;
        }

        return super.updateOne({res: this.res, _id, CollectionModel: Product, payload, populate: this.populate});
    }

    async deleteProduct(_id: string) {
        verifyToken({req: this.req, res: this.res, verifyAuth: true, permission: PermissionEnum.PRODUCT.DELETE})

        const variants = await Variant.find({product: _id}).select("_id").lean();
        for (const variant of variants) {
            const canDelete = await ensureVariantNotUsedInBatch(this.res, String(variant._id));
            if (!canDelete)
                return;
        }

        const param = {product: _id};
        await Variant.deleteMany(param).then(() => {
            super.deleteOne({res: this.res, _id, CollectionModel: Product});
        }).catch(err => {
            return errorHandler(this.res, err);
        })
    }
}
