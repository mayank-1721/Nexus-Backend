import { CustomError } from "./customError.js";
export class ApiRouteNotFoundError extends CustomError {
    constructor(message = "API Route does not found.") {
        super(message, "ApiRouteNotFoundError");
        this.statusCode = 404;
    }
}
