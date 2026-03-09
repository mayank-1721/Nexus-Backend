import apiRoutes, { initializeApiRoutes } from "./api.routes.js";
import healthCheckRoutes from "./healthCheck.routes.js";
import notFoundRoutes from "./notFound.routes.js";
class Router {
    constructor(app) {
        this.app = app;
    }
    async initializeRoutes() {
        await initializeApiRoutes();
        this.app.use("/api", apiRoutes);
        this.app.use(healthCheckRoutes);
        this.app.use(notFoundRoutes);
    }
}
export default Router;
