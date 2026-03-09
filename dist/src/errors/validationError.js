import { CustomError } from "./customError.js";
class ValidationError extends CustomError {
    constructor(zodError) {
        super("Validation failed", "ValidationError");
        this.statusCode = 422;
        this.name = "ValidationError";
        this.errors = zodError.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message,
        }));
    }
    json() {
        return {
            status: "error",
            statusCode: this.statusCode,
            errors: this.errors,
        };
    }
}
export default ValidationError;
