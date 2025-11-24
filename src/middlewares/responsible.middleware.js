import jwt from "jsonwebtoken";
import { JWT_SECRET } from "#src/config.js";

export const authResponsibleMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ ok: false, error: "TOKEN_REQUIRED" });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({ ok: false, error: "TOKEN_MALFORMED" });
        }

        // Decodificar token
        const decoded = jwt.verify(token, JWT_SECRET);

        // Validar que contenga la información mínima
        if (!decoded.id || !decoded.role || !decoded.college) {
            return res.status(403).json({ 
                ok: false, 
                error: "TOKEN_MISSING_REQUIRED_FIELDS" 
            });
        }

        // Guardar la info para el siguiente paso en el controller
        req.user = {
            id: decoded.id,
            role: decoded.role,
            college: decoded.college
        };

        next();

    } catch (error) {
        console.error("JWT ERROR:", error);

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ ok: false, error: "TOKEN_EXPIRED" });
        }

        return res.status(401).json({ ok: false, error: "TOKEN_INVALID" });
    }
};
