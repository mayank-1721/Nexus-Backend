import { env } from "node:process";
export const JWT_CONSTANTS = {
    SECRET_KEY: (env === null || env === void 0 ? void 0 : env.JWT_SECRET_KEY) || "",
    EXP_TIME: (env === null || env === void 0 ? void 0 : env.JWT_EXP_TIME) || "",
    EXP_TIME_REMEMBER_ME: (env === null || env === void 0 ? void 0 : env.JWT_EXP_TIME_REMEMBER_ME) || "",
};
