import { env } from "node:process";

export const JWT_CONSTANTS = {
  SECRET_KEY: env?.JWT_SECRET_KEY || "",
  EXP_TIME: env?.JWT_EXP_TIME || "",
  EXP_TIME_REMEMBER_ME: env?.JWT_EXP_TIME_REMEMBER_ME || "",
};
