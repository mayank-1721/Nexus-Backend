import prisma from "../models/prismaClient.js";
import CryptoUtils from "../utils/crypto/crypto.utils.js";
import { JwtUtils } from "../utils/jwt/jwt.utils.js";
import MailService from "../config/nodemailer.config.js";
import { signupSchema, verifyEmailSchema, completeRegistrationSchema, signinSchema, forgotPasswordSchema, resetPasswordSchema, } from "./auth.validator.js";
const cryptoUtils = new CryptoUtils();
const mailService = MailService.getInstance();
export class AuthController {
    // 1. User signs up with Name and Email (No password yet)
    async signup(req, res) {
        try {
            const { name, email } = signupSchema.parse(req.body);
            let user = await prisma.user.findUnique({ where: { email } });
            if (user && user.isEmailVerified && user.passwordHash) {
                res.status(400).json({ status: "error", message: "Email already registered" });
                return;
            }
            // Generate verification token
            const verificationToken = cryptoUtils.generateSecureRandomToken();
            if (!user) {
                user = await prisma.user.create({
                    data: {
                        name,
                        email,
                        verificationToken,
                    },
                });
            }
            else {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { name, verificationToken },
                });
            }
            // TODO: Send Email (for this MVP we will mock the console log if Mailer isn't fully configured by User)
            const verifyLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify-email?token=${verificationToken}`;
            console.log(`[MAIL MOCK] Verification Email to ${email}. Link: ${verifyLink}`);
            try {
                await mailService.sendMail({
                    to: email,
                    subject: "Verify your email - Nexus",
                    html: `<p>Please <a href="${verifyLink}">click here</a> to verify your email.</p>`,
                });
            }
            catch (e) {
                console.log("Mail not sent, maybe env vars aren't setup yet.");
            }
            res.status(200).json({ status: "success", message: "Verification email sent!" });
        }
        catch (error) {
            if (error.name === "ZodError") {
                res.status(400).json({ status: "error", errors: error.errors });
                return;
            }
            res.status(500).json({ status: "error", message: "Internal Server Error" });
        }
    }
    // 2. User clicks verification link = Issue short-lived JWT registration token
    async verifyEmail(req, res) {
        try {
            const { token } = verifyEmailSchema.parse(req.body);
            const user = await prisma.user.findFirst({
                where: { verificationToken: token },
            });
            if (!user) {
                res.status(400).json({ status: "error", message: "Invalid or expired token" });
                return;
            }
            // Mark email as verified and wipe verification token
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    isEmailVerified: true,
                    verificationToken: null,
                },
            });
            // Issue a registration token specifically for completing the profile
            const registrationToken = JwtUtils.signToken({ id: user.id, email: user.email }, false);
            const completeLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/complete-registration?token=${registrationToken}`;
            console.log(`[MAIL MOCK] Registration Email to ${user.email}. Link: ${completeLink}`);
            try {
                await mailService.sendMail({
                    to: user.email,
                    subject: "Finalize your Nexus account",
                    html: `<p>Please <a href="${completeLink}">click here</a> to complete your setup.</p>`,
                });
            }
            catch (e) { }
            res.status(200).json({ status: "success", message: "Email verified. Completing registration link sent to email." });
        }
        catch (error) {
            res.status(500).json({ status: "error", message: "Internal Server Error" });
        }
    }
    // 3. User sets password
    async completeRegistration(req, res) {
        try {
            const { token, password } = completeRegistrationSchema.parse(req.body);
            // Verify JWT registration token
            const decoded = JwtUtils.verifyJwtToken(token);
            if (!decoded) {
                res.status(401).json({ status: "error", message: "Invalid or expired registration token" });
                return;
            }
            const passwordHash = await cryptoUtils.hashPasswordScrypt(password);
            const user = await prisma.user.update({
                where: { id: decoded.id },
                data: { passwordHash },
            });
            // Issue final authentication token
            const authToken = JwtUtils.signToken({ id: user.id, email: user.email, role: user.role });
            res.status(200).json({ status: "success", data: { token: authToken, user: { id: user.id, name: user.name, email: user.email } } });
        }
        catch (error) {
            res.status(500).json({ status: "error", message: "Internal Server Error" });
        }
    }
    // 4. Sign in
    async signin(req, res) {
        try {
            const { email, password } = signinSchema.parse(req.body);
            const user = await prisma.user.findUnique({ where: { email } });
            if (!user || (!user.passwordHash && !user.isEmailVerified)) {
                res.status(401).json({ status: "error", message: "Invalid credentials or unverified account" });
                return;
            }
            if (user.passwordHash) {
                const isValid = await cryptoUtils.verifyPasswordScrypt(password, user.passwordHash);
                if (!isValid) {
                    res.status(401).json({ status: "error", message: "Invalid credentials" });
                    return;
                }
            }
            const authToken = JwtUtils.signToken({ id: user.id, email: user.email, role: user.role }, true);
            res.status(200).json({ status: "success", data: { token: authToken, user } });
        }
        catch (error) {
            if (error.name === "ZodError") {
                res.status(400).json({ status: "error", errors: error.errors });
                return;
            }
            res.status(500).json({ status: "error", message: "Internal Server Error" });
        }
    }
    // 5. Forgot Password
    async forgotPassword(req, res) {
        try {
            const { email } = forgotPasswordSchema.parse(req.body);
            const user = await prisma.user.findUnique({ where: { email } });
            if (!user) {
                // Obscure whether email exists or not
                res.status(200).json({ status: "success", message: "If that email is in our database, we will send a password reset link." });
                return;
            }
            const resetToken = cryptoUtils.generateSecureRandomToken();
            await prisma.user.update({
                where: { id: user.id },
                data: { resetPasswordToken: resetToken },
            });
            const resetLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${resetToken}`;
            console.log(`[MAIL MOCK] Password Reset Email to ${email}. Link: ${resetLink}`);
            try {
                await mailService.sendMail({
                    to: email,
                    subject: "Reset your Nexus password",
                    html: `<p>Please <a href="${resetLink}">click here</a> to reset your password.</p>`,
                });
            }
            catch (e) { }
            res.status(200).json({ status: "success", message: "If that email is in our database, we will send a password reset link." });
        }
        catch (error) {
            if (error.name === "ZodError") {
                res.status(400).json({ status: "error", errors: error.errors });
                return;
            }
            res.status(500).json({ status: "error", message: "Internal Server Error" });
        }
    }
    // 6. Reset Password
    async resetPassword(req, res) {
        try {
            const { token, password } = resetPasswordSchema.parse(req.body);
            const user = await prisma.user.findFirst({
                where: { resetPasswordToken: token },
            });
            if (!user) {
                res.status(400).json({ status: "error", message: "Invalid or expired reset token" });
                return;
            }
            const passwordHash = await cryptoUtils.hashPasswordScrypt(password);
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    passwordHash,
                    resetPasswordToken: null,
                },
            });
            res.status(200).json({ status: "success", message: "Password has been successfully reset." });
        }
        catch (error) {
            if (error.name === "ZodError") {
                res.status(400).json({ status: "error", errors: error.errors });
                return;
            }
            res.status(500).json({ status: "error", message: "Internal Server Error" });
        }
    }
}
