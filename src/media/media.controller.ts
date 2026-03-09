import { Request, Response } from "express";
import { BaseController } from "../common/base.controller.js";
import prisma from "../models/prismaClient.js";
import { mediaHelper } from "./media.helper.js";
import { mediaValidator, bulkMediaItemSchema } from "./media.validator.js";
import { JwtUtils } from "../utils/jwt/jwt.utils.js";

export class MediaController extends BaseController {
  constructor() {
    super(prisma.mediaItem);
  }

  // Uses the default CRUD from BaseController
  // Since we use req.body/req.validatedData in BaseController,
  // Custom transformations can go inside overriden methods here if needed

  public async bulkValidate(req: Request, res: Response): Promise<void> {
    try {
      const items = req.body.items || [];
      const validationResults = await mediaValidator.validateBulk(
        items,
        bulkMediaItemSchema,
      );

      const response = validationResults.map((v) => ({
        ...v.item,
        errors: v.errors,
      }));
      res.status(200).json({
        status: "success",
        message: "The media items have been validated successfully",
        data: response,
      });
    } catch (error: any) {
      this.handleError(error, res);
    }
  }

  public async bulkUpload(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({ status: "error", message: "Unauthorized" });
        return;
      }

      const token = authHeader.split(" ")[1];
      const decoded = JwtUtils.verifyJwtToken<{ id: string }>(token);

      if (!decoded) {
        res.status(401).json({ status: "error", message: "Invalid token" });
        return;
      }

      const items = (req.validatedData as any)?.items || [];

      const result = await mediaHelper.bulkCreate(decoded.id, items);
      res
        .status(201)
        .json({
          status: "success",
          message: "Bulk upload successful",
          data: result,
        });
    } catch (error: any) {
      this.handleError(error, res);
    }
  }

  protected getSearchableFields(): string[] {
    return ["title", "review"];
  }

  protected getValidOrderByFields(): string[] {
    return ["id", "createdAt", "updatedAt", "title", "rating"];
  }
}
