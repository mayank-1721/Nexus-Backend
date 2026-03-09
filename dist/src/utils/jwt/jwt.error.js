import jwt from "jsonwebtoken";
const { TokenExpiredError } = jwt;
export class JwtError {
    static handleError(err) {
        if (err instanceof TokenExpiredError) {
            console.error("JWT expired:", err.message);
        }
        else if (err instanceof jwt.JsonWebTokenError) {
            console.error("Invalid JWT:", err.message);
        }
        else if (err instanceof jwt.NotBeforeError) {
            console.error("JWT not active yet:", err.message);
        }
        else {
            console.error("JWT verification failed:", err.message);
        }
    }
}
