import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";
import DateUtils from "../dateUtils/date.utils";
import { JWT_CONSTANTS } from "./jwt.constants";
import { JwtError } from "./jwt.error";
import { TokenPayload } from "./jwt.types";

export class JwtUtils {
  static signToken(payload: TokenPayload, rememberMe: boolean = false) {
    const expiresIn = rememberMe
      ? JWT_CONSTANTS.EXP_TIME_REMEMBER_ME
      : JWT_CONSTANTS.EXP_TIME;

    return jwt.sign(payload, JWT_CONSTANTS.SECRET_KEY, {
      expiresIn,
    } as SignOptions);
  }

  static verifyJwtToken<T extends object = JwtPayload>(
    token: string,
  ): T | null {
    try {
      jwt.verify(token, JWT_CONSTANTS.SECRET_KEY);
      const decoded = jwt.decode(token) as (T & JwtPayload) | null;
      if (!decoded || !decoded.exp) {
        return null;
      }

      const now = DateUtils.getCurrentTime();
      if (decoded.exp < now) {
        return null;
      }

      return decoded as T;
    } catch (err) {
      JwtError.handleError(err as Error);
      return null;
    }
  }
}
