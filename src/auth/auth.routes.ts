import { BaseApiRoutes } from "../common/base.routes.js";
import { AuthController } from "./auth.controller.js";

class AuthRoutes extends BaseApiRoutes {
  public authController!: AuthController;

  constructor() {
    super("/auth");
  }

  protected initializeRoutes(): void {
    if (!this.authController) {
      this.authController = new AuthController();
    }
    this.router.post(`${this.basePath}/signup`, this.authController.signup.bind(this.authController));
    this.router.post(`${this.basePath}/verify-email`, this.authController.verifyEmail.bind(this.authController));
    this.router.post(`${this.basePath}/complete-registration`, this.authController.completeRegistration.bind(this.authController));
    this.router.post(`${this.basePath}/signin`, this.authController.signin.bind(this.authController));
    this.router.post(`${this.basePath}/forgot-password`, this.authController.forgotPassword.bind(this.authController));
    this.router.post(`${this.basePath}/reset-password`, this.authController.resetPassword.bind(this.authController));
  }
}

export default AuthRoutes;
