import { Router } from "express";
class HealthCheckRoutes {
    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.get("/health-check", (_, res) => {
            res.status(200).send({ message: "APIs are working fine" });
        });
    }
}
export default new HealthCheckRoutes().router;
