import dotenv from "dotenv";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import apiRoutes from "../docs/index.js";
import { SWAGGER_CONSTANTS } from "./config.constants.js";
dotenv.config();
export class SwaggerService {
    constructor() {
        var _a;
        this.options = {
            definition: {
                openapi: SWAGGER_CONSTANTS.OPENAPI_VERSION,
                info: {
                    title: SWAGGER_CONSTANTS.API_TITLE,
                    version: SWAGGER_CONSTANTS.API_VERSION,
                    description: SWAGGER_CONSTANTS.API_DESCRIPTION,
                },
                servers: [
                    {
                        url: (_a = process.env) === null || _a === void 0 ? void 0 : _a.SWAGGER_BASE_URL,
                    },
                ],
            },
            apis: apiRoutes,
        };
        this.specs = swaggerJSDoc(this.options);
    }
    /**
     * Registers Swagger UI middleware on the given Express app
     * @param app Express application instance
     */
    register(app) {
        app.use(SWAGGER_CONSTANTS.UI_PATH, swaggerUi.serve, swaggerUi.setup(this.specs, {
            customSiteTitle: SWAGGER_CONSTANTS.CUSTOM_SITE_TITLE,
            swaggerOptions: {
                filter: SWAGGER_CONSTANTS.FILTER_ENABLED,
                displayOperationId: SWAGGER_CONSTANTS.DISPLAY_OPERATION_ID,
                docExpansion: SWAGGER_CONSTANTS.DOC_EXPANSION,
            },
        }));
    }
}
export const swaggerService = new SwaggerService();
