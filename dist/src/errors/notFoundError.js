import { CustomError } from "./customError.js";
export class NotFoundError extends CustomError {
    constructor(message = "Record not found.") {
        super(message, "NotFoundError");
        this.statusCode = 404;
    }
}
