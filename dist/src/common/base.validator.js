import { SomethingWentWrongError } from "../errors/index.js";
import ValidationError from "../errors/validationError.js";
class BaseValidator {
    constructor(schemas) {
        this.schemas = {};
        this.schemas = schemas;
    }
    middleware(operation, source = "body") {
        return async (req, res, next) => {
            try {
                const schema = this.schemas[operation];
                if (!schema) {
                    const errors = new SomethingWentWrongError(`Validation schema not defined for operation "${operation}"`);
                    res.status(errors.statusCode).json(errors.json());
                    return;
                }
                const data = req[source];
                const zodSchema = schema;
                const result = await zodSchema.safeParseAsync(data);
                if (!result.success) {
                    const errors = new ValidationError(result.error);
                    res.status(errors.statusCode).json(errors.json());
                    return;
                }
                req.validatedData = result.data;
                next();
            }
            catch (err) {
                next(err);
            }
        };
    }
    validate(operation, data) {
        const schema = this.schemas[operation];
        if (!schema) {
            throw new Error(`Validation schema not defined for operation "${operation}"`);
        }
        const result = schema.safeParse(data);
        if (!result.success) {
            throw new ValidationError(result.error);
        }
        return result.data;
    }
    async validateBulk(items, schema) {
        var _a, _b;
        var _c;
        const validation = await schema.safeParseAsync(items);
        if (validation.success) {
            return items.map((item) => ({ item, errors: {} }));
        }
        const groupedErrors = {};
        for (const issue of validation.error.issues) {
            const [index, field] = issue.path;
            if (typeof index !== "number")
                continue;
            const fieldKey = String(field !== null && field !== void 0 ? field : "");
            (_a = groupedErrors[index]) !== null && _a !== void 0 ? _a : (groupedErrors[index] = {});
            (_b = (_c = groupedErrors[index])[fieldKey]) !== null && _b !== void 0 ? _b : (_c[fieldKey] = []);
            groupedErrors[index][fieldKey].push(issue.message);
        }
        return items.map((item, idx) => {
            var _a;
            return ({
                item,
                errors: (_a = groupedErrors[idx]) !== null && _a !== void 0 ? _a : {},
            });
        });
    }
}
export { BaseValidator };
