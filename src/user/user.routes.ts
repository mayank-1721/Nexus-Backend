import { BaseApiRoutes } from "../common/base.routes.js";
import { UserController } from "./user.controller.js";

class UserRoutes extends BaseApiRoutes {
  public userController!: UserController;

  constructor() {
    super("/users");
  }

  protected initializeRoutes(): void {
    if (!this.userController) {
      this.userController = new UserController();
    }
    
    // Mount specific routes BEFORE dynamic param routes from `addRestRoutes`
    this.router.get(`${this.basePath}/me`, this.userController.getMe.bind(this.userController));
    this.router.patch(`${this.basePath}/me`, this.userController.patchMe.bind(this.userController));
    
    // This adds /users/:id 
    this.addRestRoutes(this.userController);
  }
}

export default UserRoutes;
