import { CustomError } from "./customError.js";
export class SomethingWentWrongError extends CustomError {
    constructor(message = "Something went wrong. Please check back again") {
        super(message, "SomethingWentWrongError");
        this.statusCode = 422;
    }
}
