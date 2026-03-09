import { BaseController } from "../common/base.controller.js";
import prisma from "../models/prismaClient.js";
import { JwtUtils } from "../utils/jwt/jwt.utils.js";
import CryptoUtils from "../utils/crypto/crypto.utils.js";
const cryptoUtils = new CryptoUtils();
export class UserController extends BaseController {
    constructor() {
        super(prisma.user);
    }
    // Inherits standard CRUD (index, show, create, update, destroy)
    async getMe(req, res) {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                res.status(401).json({ status: "error", message: "Unauthorized" });
                return;
            }
            const token = authHeader.split(" ")[1];
            const decoded = JwtUtils.verifyJwtToken(token);
            if (!decoded) {
                res.status(401).json({ status: "error", message: "Invalid or expired token" });
                return;
            }
            const user = await prisma.user.findUnique({
                where: { id: decoded.id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    isEmailVerified: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            if (!user) {
                res.status(404).json({ status: "error", message: "User not found" });
                return;
            }
            res.status(200).json({ status: "success", data: user });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
    async patchMe(req, res) {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                res.status(401).json({ status: "error", message: "Unauthorized" });
                return;
            }
            const token = authHeader.split(" ")[1];
            const decoded = JwtUtils.verifyJwtToken(token);
            if (!decoded) {
                res.status(401).json({ status: "error", message: "Invalid or expired token" });
                return;
            }
            const { name, email, currentPassword, newPassword } = req.body;
            // Verify the user exists
            const user = await prisma.user.findUnique({
                where: { id: decoded.id },
            });
            if (!user) {
                res.status(404).json({ status: "error", message: "User not found" });
                return;
            }
            const updateData = {};
            if (name)
                updateData.name = name;
            if (email)
                updateData.email = email;
            // Password modification protocol
            if (newPassword) {
                if (!currentPassword) {
                    res.status(400).json({ status: "error", message: "Current password is required to set a new password" });
                    return;
                }
                if (!user.passwordHash) {
                    res.status(400).json({ status: "error", message: "User does not have a password set" });
                    return;
                }
                const isPasswordValid = await cryptoUtils.verifyPasswordScrypt(currentPassword, user.passwordHash);
                if (!isPasswordValid) {
                    res.status(401).json({ status: "error", message: "Invalid current password" });
                    return;
                }
                updateData.passwordHash = await cryptoUtils.hashPasswordScrypt(newPassword);
            }
            if (Object.keys(updateData).length === 0) {
                res.status(400).json({ status: "error", message: "No updatable fields provided" });
                return;
            }
            const updatedUser = await prisma.user.update({
                where: { id: decoded.id },
                data: updateData,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    isEmailVerified: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            res.status(200).json({ status: "success", data: updatedUser });
        }
        catch (error) {
            this.handleError(error, res);
        }
    }
}
