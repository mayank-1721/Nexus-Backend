import cors from "cors";
import express from "express";
import morgan from "morgan";
import multer from "multer";
import MailService from "./config/nodemailer.config.js";
import { swaggerService } from "./config/swagger.config.js";
import Router from "./routes/index.js";
class App {
    constructor() {
        this.app = express();
        this.router = new Router(this.app);
        this.initializeMiddlewares();
        this.mailService = MailService.getInstance();
    }
    initializeMiddlewares() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use(morgan("dev"));
        this.app.use(multer().any());
    }
    /**
     * Initializes the routes asynchronously before starting the server.
     */
    async initialize() {
        await this.mailService.initialize();
        swaggerService.register(this.app);
        await this.router.initializeRoutes();
    }
}
const appInstance = new App();
export default appInstance;
