import { Router } from "express";
import { ApiRouteNotFoundError, SomethingWentWrongError, } from "../errors/index.js";
class ErrorHandler {
    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.use((req, res, next) => {
            next(new ApiRouteNotFoundError(`Route ${req === null || req === void 0 ? void 0 : req.originalUrl} not found`));
        });
        this.router.use((err, req, res, next) => {
            if (err instanceof ApiRouteNotFoundError) {
                res.status(err.statusCode).json(err.json());
            }
            else if (err instanceof Error) {
                const genericError = new SomethingWentWrongError();
                res.status(genericError.statusCode).json(genericError.json());
            }
            else {
                next(err);
            }
        });
    }
}
export default new ErrorHandler().router;
