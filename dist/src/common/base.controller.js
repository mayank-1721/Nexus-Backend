import { CustomError, NotFoundError, UnprocessableEntityError, } from "../errors/index.js";
import prisma from "../models/prismaClient.js";
import responseMessages from "./base.messages.js";
export class BaseController {
    constructor(model) {
        this.prisma = prisma;
        this.model = model;
        this.responseMessages = responseMessages;
    }
    /**
     * Fetch all records for the model with pagination and filtering.
     */
    async index(req, res) {
        var _a, _b;
        try {
            const page = Number.parseInt((_a = req.body) === null || _a === void 0 ? void 0 : _a.page) || 1;
            const limit = Number.parseInt((_b = req.body) === null || _b === void 0 ? void 0 : _b.limit) || 10;
            const skip = (page - 1) * limit;
            const filters = this.getFilters(req);
            const include = this.getInclude(req);
            const orderBy = this.getOrderBy(req);
            const records = await this.model.findMany({
                where: filters,
                skip,
                take: limit,
                include: include || undefined,
                orderBy: orderBy || undefined,
            });
            const totalRecords = await this.model.count({ where: filters });
            const data = this.useTransformData()
                ? await this.transformData(records, "index", req)
                : records;
            const totalPages = Math.ceil(totalRecords / limit);
            const isNextPage = page + 1 <= totalPages;
            const isPrevPage = page - 1 > 0;
            res.status(200).json({
                status: "success",
                pagination: {
                    page,
                    limit,
                    totalRecords,
                    totalPages: Math.ceil(totalRecords / limit),
                    nextPage: isNextPage,
                    prevPage: isPrevPage,
                },
                data: data,
            });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    /**
     * Fetch all records for the model without pagination.
     * Dynamically handles filters from both params and body.
     */
    async showAll(req, res) {
        try {
            const include = this.getInclude(req);
            const bodyFilters = this.getFilters(req);
            const paramFilters = {};
            Object.keys(req.params).forEach((key) => {
                if (key !== "id" && req.params[key]) {
                    paramFilters[key] = req.params[key];
                }
            });
            const whereClause = Object.assign(Object.assign({}, bodyFilters), paramFilters);
            const [records, totalRecords] = await Promise.all([
                this.model.findMany({
                    where: whereClause,
                    include: include || undefined,
                }),
                this.model.count({ where: whereClause }),
            ]);
            res
                .status(200)
                .json({ status: "success", totalCount: totalRecords, data: records });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    /**
     * Fetch a single record by ID for the model.
     */
    async show(req, res) {
        const id = req.params.id || "";
        try {
            const include = this.getInclude(req);
            const record = await this.model.findUnique({
                where: { id },
                include: include || undefined,
            });
            if (!record) {
                throw new NotFoundError(this.responseMessages.NOT_FOUND(this.model.name, id));
            }
            res.status(200).json({ status: "success", data: record });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    /**
     * Create a new record for the model.
     */
    async create(req, res) {
        try {
            const data = req.validatedData || req.body;
            const transformData = await this.transformData(data, "create", req);
            const include = this.getInclude(req);
            const record = await this.model.create({
                data: Object.assign({}, transformData),
                include: include || undefined,
            });
            await this.afterSave("create", record, req);
            res.status(201).json({
                status: "success",
                message: this.responseMessages.CREATED_SUCCESSFULLY(this.model.name),
                data: record,
            });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    /**
     * Update a record for the model.
     */
    async update(req, res) {
        const id = req.params.id;
        try {
            const data = req.validatedData || req.body;
            const transformData = await this.transformData(data, "update", req);
            const include = this.getInclude(req);
            const record = await this.model.findUnique({ where: { id } });
            if (!record) {
                throw new NotFoundError(this.responseMessages.NOT_FOUND(this.model.name, id));
            }
            const updatedRecord = await this.model.update({
                where: { id },
                data: Object.assign({}, transformData),
                include: include || undefined,
            });
            res.status(200).json({
                status: "success",
                message: this.responseMessages.UPDATED_SUCCESSFULLY(this.model.name),
                data: updatedRecord,
            });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    /**
     * Delete a record for the model.
     */
    async destroy(req, res) {
        const id = req.params.id;
        try {
            const record = await this.model.findUnique({ where: { id } });
            if (!record) {
                throw new NotFoundError(this.responseMessages.NOT_FOUND(this.model.name, id));
            }
            await this.model.delete({ where: { id } });
            res.status(204).send();
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    /**
     * Handle errors gracefully.
     */
    handleError(error, res) {
        if (error instanceof CustomError) {
            res.status(error.statusCode).json(error.json());
        }
        else {
            const internalError = new UnprocessableEntityError(error.message);
            res.status(internalError.statusCode).json(internalError.json());
        }
    }
    getFilters(req) {
        var _a;
        const filters = {};
        const query = (_a = req.body) === null || _a === void 0 ? void 0 : _a.filterConditions;
        if (!query)
            return filters;
        const relationFilters = this.getRelationFilters();
        Object.keys(query).forEach((key) => {
            if (relationFilters[key] && Array.isArray(query[key])) {
                const targetField = relationFilters[key];
                filters[key] = {
                    some: {
                        [targetField]: { in: query[key] },
                    },
                };
            }
            else if (key !== "search") {
                filters[key] = query[key];
            }
        });
        if (query.search) {
            const searchableFields = this.getSearchableFields();
            if (searchableFields.length > 0) {
                filters.OR = searchableFields.map((field) => ({
                    [field]: { contains: query.search, mode: "insensitive" },
                }));
            }
        }
        return filters;
    }
    /**
     * Override this in child controllers to define searchable fields.
     */
    getSearchableFields() {
        return [];
    }
    /**
     * Extract include relations from request body.
     */
    getInclude(req) {
        var _a;
        const include = (_a = req.body) === null || _a === void 0 ? void 0 : _a.include;
        return include && typeof include === "object" ? include : null;
    }
    /**
     * Check if transformData should be called for 'index' method.
     * Override in child controllers that need special handling for 'index'.
     */
    useTransformData() {
        return false;
    }
    /**
     * Transform data before sending the response.
     * Override in child controllers to inject extra fields.
     */
    transformData(data, _method, _req) {
        return data;
    }
    getOrderBy(req) {
        var _a;
        const orderBy = (_a = req.body) === null || _a === void 0 ? void 0 : _a.orderBy;
        const order = this.getOrder(req);
        if (orderBy && typeof orderBy === "object") {
            this.validateOrderByKeys(Object.keys(orderBy));
            return orderBy;
        }
        if (typeof orderBy === "string" && order) {
            this.validateOrderByKeys([orderBy]);
            return { [orderBy]: order };
        }
        return { createdAt: "desc" };
    }
    getOrder(req) {
        var _a;
        const order = (_a = req.body) === null || _a === void 0 ? void 0 : _a.order;
        if (order && order !== "asc" && order !== "desc") {
            throw new UnprocessableEntityError(`Invalid order value '${order}'. Allowed values are: 'asc', 'desc'`);
        }
        return order === "asc" || order === "desc" ? order : undefined;
    }
    /**
     * Validate that orderBy keys exist in the model schema.
     * Throws UnprocessableEntityError if any key doesn't exist.
     */
    validateOrderByKeys(keys) {
        const validFields = this.getValidOrderByFields();
        for (const key of keys) {
            if (!validFields.includes(key)) {
                throw new UnprocessableEntityError(`Invalid orderBy key '${key}'. Valid keys are: ${validFields.join(", ")}`);
            }
        }
    }
    /**
     * Get valid fields that can be used for ordering.
     * Override in child controllers to customize valid fields.
     */
    getValidOrderByFields() {
        return ["id", "createdAt", "updatedAt"];
    }
    async afterSave(_method, _record, _req) {
        // Override in child controllers to add post-save logic
    }
    /**
     * Override in child controllers to define relation filters.
     * Key = filter name in request, Value = target field inside the relation.
     * Example: { roles: "roleId" }
     */
    getRelationFilters() {
        return {};
    }
}
