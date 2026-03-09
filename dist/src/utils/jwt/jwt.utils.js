import jwt from "jsonwebtoken";
import DateUtils from "../dateUtils/date.utils.js";
import { JWT_CONSTANTS } from "./jwt.constants.js";
import { JwtError } from "./jwt.error.js";
export class JwtUtils {
    static signToken(payload, rememberMe = false) {
        const expiresIn = rememberMe
            ? JWT_CONSTANTS.EXP_TIME_REMEMBER_ME
            : JWT_CONSTANTS.EXP_TIME;
        return jwt.sign(payload, JWT_CONSTANTS.SECRET_KEY, {
            expiresIn,
        });
    }
    static verifyJwtToken(token) {
        try {
            jwt.verify(token, JWT_CONSTANTS.SECRET_KEY);
            const decoded = jwt.decode(token);
            if (!decoded || !decoded.exp) {
                return null;
            }
            const now = DateUtils.getCurrentTime();
            if (decoded.exp < now) {
                return null;
            }
            return decoded;
        }
        catch (err) {
            JwtError.handleError(err);
            return null;
        }
    }
}
