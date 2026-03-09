import { CustomError } from "./customError.js";
export class UnprocessableEntityError extends CustomError {
    constructor(message = "Something went wrong. Please check back again") {
        super(message, "UnprocessableEntityError");
        this.statusCode = 422;
    }
}
