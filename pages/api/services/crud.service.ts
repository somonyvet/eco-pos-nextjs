import {NextApiRequest, NextApiResponse} from "next";
import {Model, PopulateOptions} from "mongoose";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import {cleanData, validateMongoId} from "@/validators/validations";
import {MongoServerError} from "mongodb";
import {InitialMeta} from "@/components/types/pagination";

interface CrudServiceParams {
    req?: NextApiRequest;
    res: NextApiResponse;
    message?: string;
    payload?: any;
    searchKeys?: string[];
    _id?: string;
    CollectionModel: Model<any>;
    select?: string;
    params?: Record<string, any>;
    populate?: PopulateOptions | (string | PopulateOptions)[];
}

export class ApiCrudService {
    name: string;

    constructor(name: string) {
        this.name = name;
    }

    async getMany({req, res, searchKeys = [], CollectionModel, select = "-password", params = {}, populate}: CrudServiceParams) {
        try {
            if (!req)
                responseHelper(res, {
                    status: 500,
                    success: false,
                    message: "Invalid request"
                })
            const {query} = req!;

            const size = Number(query.size) || InitialMeta.size;
            const page = Number(query.page) || InitialMeta.page;
            const q = String(query.q || "");
            const sort = String(query.sort || "createdAt:desc");
            const sortKeys = sort.split(":");
            const filterOptions: Array<{[key: string]: {$regex: string, $options: string}}> = [];
            const fetchAll = query?.fetchAll === "true";

            if (searchKeys) {
                searchKeys?.forEach(searchKey => {
                    filterOptions.push({[searchKey]: {$regex: q, $options: "i"}});
                })
            }
            const filter = searchKeys ? {
                $or: filterOptions
            } : {};
            const totals = await CollectionModel.find({...filter, ...params}).countDocuments();

            const mongooseQuery = CollectionModel.find({...filter, ...params}).select(select).sort({[sortKeys[0]]: sortKeys[1] === "desc" ? -1 : 1}).lean();

            if (!fetchAll)
                mongooseQuery.limit(size).skip((page - 1) * size);
            if (populate)
                mongooseQuery.populate(populate);

            const data = await mongooseQuery.exec();

            responseHelper(res, {
                status: 200,
                success: true,
                data,
                meta: fetchAll ? undefined : {
                    size,
                    page,
                    totalPages: Math.ceil(totals / size) || 1
                }
            })
        } catch (err) {
            errorHandler(res, err);
        }
    }

    async insertOne({res, message, payload, CollectionModel, populate}: CrudServiceParams) {
        try {
            const data = cleanData(payload);

            await CollectionModel.create(data).then(async result => {
                const response = CollectionModel.findById(result._id);

                if (populate)
                    response.populate(populate).lean();

                const data = await response.exec();
                delete data.password;

                responseHelper(res, {
                    status: 201,
                    success: true,
                    message: message || `${this.name} created successfully`,
                    data
                })
            }).catch((err: MongoServerError) => {
                if (err?.code === 11000) {
                    const keyError = Object.keys(err.keyValue)[0];
                    responseHelper(res, {
                        status: 400,
                        success: false,
                        message: `${keyError} already exists`
                    })
                }

                responseHelper(res, {
                    status: 400,
                    success: false,
                    message: err.message
                })
            })
        } catch (err) {
            errorHandler(res, err);
        }
    }

    async getById({res, _id, CollectionModel, select = "-password", populate}: CrudServiceParams) {
        try {
            validateMongoId(res, String(_id));

            const mongooseQuery = CollectionModel.findById(_id).select(select).lean();

            if (populate)
                mongooseQuery.populate(populate);

            const data = await mongooseQuery.exec();
            if (!data)
                responseHelper(res, {
                    status: 404,
                    success: false,
                    message: `${this.name} not found`
                })

            responseHelper(res, {
                status: 200,
                success: true,
                data
            })
        } catch (err) {
            errorHandler(res, err)
        }
    }

    async getOne({res, CollectionModel, select = "-password", populate, params = {}}: CrudServiceParams) {
        try {
            const mongooseQuery = CollectionModel.findOne(params).select(select).lean();

            if (populate)
                mongooseQuery.populate(populate);

            const data = await mongooseQuery.exec();
            if (!data)
                return responseHelper(res, {
                    status: 404,
                    success: false,
                    message: `${this.name} not found`
                })

            responseHelper(res, {
                status: 200,
                success: true,
                data
            })
        } catch (err) {
            errorHandler(res, err)
        }
    }

    async updateOne({res, _id, payload, message, CollectionModel, populate}: CrudServiceParams) {
        try {
            const data = cleanData(payload);

            validateMongoId(res, String(_id));

            await CollectionModel.findByIdAndUpdate(_id, data).then(async  () => {
                const response = CollectionModel.findById(_id).select("-password").lean();

                if (populate)
                    response.populate(populate);

                const data = await response.exec();

                responseHelper(res, {
                    status: 200,
                    success: true,
                    message: message || `${this.name} updated successfully`,
                    data
                })
            }).catch((err: MongoServerError) => {
                if (err?.code === 11000) {
                    const keyError = Object.keys(err.keyValue)[0];
                    responseHelper(res, {
                        status: 400,
                        success: false,
                        message: `${keyError} already exists`
                    })
                }

                responseHelper(res, {
                    status: 400,
                    success: false,
                    message: err.message
                })
            })
        } catch (err) {
            errorHandler(res, err)
        }
    }

    async deleteOne({res, _id, message, CollectionModel}: CrudServiceParams) {
        try {
            validateMongoId(res, String(_id));

            const data = await CollectionModel.findOneAndDelete({_id});
            if (!data)
                responseHelper(res, {
                    status: 404,
                    success: false,
                    message: message || `${this.name} not found`
                })

            responseHelper(res, {
                status: 204,
                success: true,
                message: `${this.name} deleted successfully`,
                data
            })
        } catch (err: any) {
            errorHandler(res, err);
        }
    }
}