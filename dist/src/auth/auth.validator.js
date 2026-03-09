import { z } from "zod";
export const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
});
export const verifyEmailSchema = z.object({
    token: z.string().min(1, "Verification token is required"),
});
export const completeRegistrationSchema = z.object({
    token: z.string().min(1, "Registration token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});
export const signinSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});
export const forgotPasswordSchema = z.object({
    email: z.string().email("Invalid email address"),
});
export const resetPasswordSchema = z.object({
    token: z.string().min(1, "Reset token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});
