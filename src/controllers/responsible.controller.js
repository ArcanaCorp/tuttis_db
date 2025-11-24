import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'
import { pool } from "#src/db/db.js";
import { JWT_SECRET } from "#src/config.js";
import { ERROR_CODES } from "#src/helpers/errores.helper.js";

export const loginResponsible = async (req, res) => {

    const { email, passw } = req.body;

    if (!email || !passw) return res.status(404).json({ok: false, message: `Falta datos importantes`, error: ERROR_CODES.NOT_FOUND, code: 404})

    try {

        // 1. Buscar el usuario
        const [rows] = await pool.query("SELECT * FROM responsible_college WHERE email = ? LIMIT 1", [email]);

        if (rows.length === 0) {
            return res.status(401).json({ ok: false, message: "Credenciales inválidas.", error: ERROR_CODES.UNAUTHORIZED, code: 401});
        }

        const user = rows[0];

        // 2. Validar estado activo
        if (user.status !== 1) {
            return res.status(403).json({ok: false, message: "Usuario deshabilitado.", error: ERROR_CODES.FORBIDDEN, code: 403});
        }

        // 3. Verificar contraseña
        const isMatch = await bcrypt.compare(passw, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ok: false, message: "Credenciales inválidas.", error: ERROR_CODES.UNAUTHORIZED, code: 401});
        }

        // 4. Generar token (opcional, pero empresarialmente obligatorio 😉)
        const payload = {
            id: user.id,
            college: user.college_code,
            dni: user.dni,
            name: user.first_name,
            lastname: user.last_name,
            email: user.email,
            phone: user.phone,
            role: user.role,
        }

        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });

        // 5. Respuesta final
        return res.status(200).json({ok: true, message: "Inicio de sesión exitoso.", data: token, error: '', code: 200});

    } catch (error) {
        console.error("Error loginResponsible:", error);
        return res.status(500).json({
            ok: false,
            message: "Error interno.",
            error: ERROR_CODES.SERVER_ERROR,
            code: 500
        });
    }

}

export const updatePasswordResponsible = async (req, res) => {

    const { newPass } = req.body;

    if (!newPass) {
        return res.status(400).json({
            ok: false,
            message: "La nueva contraseña es obligatoria.",
            error: ERROR_CODES.NOT_FOUND,
            code: 400
        });
    }

    try {
        // 1. Generar hash
        const hash = await bcrypt.hash(newPass, 10);

        // 2. Actualizar contraseña del usuario con id = 1
        const [result] = await pool.query(
            "UPDATE responsible_college SET password_hash = ? WHERE id = 1",
            [hash]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                ok: false,
                message: "Usuario no encontrado.",
                error: ERROR_CODES.NOT_FOUND,
                code: 404
            });
        }

        return res.json({
            ok: true,
            message: "Contraseña actualizada correctamente."
        });

    } catch (error) {
        console.error("Error updatePasswordResponsible:", error);
        return res.status(500).json({
            ok: false,
            message: "Error interno.",
            error: ERROR_CODES.SERVER_ERROR,
            code: 500
        });
    }
};

export const getInfoResponsible = async () => {}