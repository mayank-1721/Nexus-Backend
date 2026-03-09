import { BaseApiRoutes } from "../common/base.routes.js";
import { MediaController } from "./media.controller.js";
import { mediaValidator } from "./media.validator.js";
class MediaRoutes extends BaseApiRoutes {
    constructor() {
        super("/media");
    }
    initializeRoutes() {
        if (!this.mediaController) {
            this.mediaController = new MediaController();
        }
        this.router.post(`${this.basePath}/bulk-validate`, [mediaValidator.middleware("bulkUpload", "body")], this.mediaController.bulkValidate.bind(this.mediaController));
        this.router.post(`${this.basePath}/bulk-upload`, [mediaValidator.middleware("bulkUpload", "body")], this.mediaController.bulkUpload.bind(this.mediaController));
        this.addRestRoutes(this.mediaController);
    }
}
export default MediaRoutes;
