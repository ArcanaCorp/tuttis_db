import { pool } from "#src/db/db.js";
import { ERROR_CODES } from "#src/helpers/errores.helper.js";
import { messageAssitence } from "#src/helpers/messages.helper.js";
import { serviceNotifyOrder } from "#src/services/notifications.js";

export const registerAssistence = async (req, res) => {

    try {
    
        // 1) Obtener info del auxiliar autenticado (del JWT)
        const { id, role, college } = req.user; // <-- viene del middleware auth
        if (role !== "AUXILIAR") return res.status(403).json({ ok: false, message: 'No tienes permiso para realizar esta acción', error: ERROR_CODES.UNAUTHORIZED, code: 403 });

            // 2) Obtener token enviado desde el QR escaneado
            const { token, dia, hora } = req.body;
            if (!token || !dia || !hora) return res.status(400).json({ ok: false, message: 'No se recibieron los datos necesarios.', error: ERROR_CODES.TOKEN_REQUIRED, code: 400 });

            // 3) Buscar estudiante por su token_student
            const [studentRows] = await pool.query("SELECT st.*, clle.* FROM student st INNER JOIN college clle ON clle.code = st.college_code WHERE token_student = ? LIMIT 1", [token]);
            if (studentRows.length === 0) return res.status(404).json({ ok: false, message: 'No se encontró al usuario', error: "STUDENT_NOT_FOUND", code: 404 });

                const student = studentRows[0];
                // 4) Validar que el auxiliar es del mismo colegio
                if (student.college_code !== college) return res.status(403).json({ ok: false, message: 'El estudiante con corresponde a este colegio.', error: "DIFFERENT_COLLEGE", code: 403 });

                    // 5) Verificar si ya registró asistencia hoy
                    const [existRows] = await pool.query("SELECT id FROM attendance WHERE student_id = ? AND attendance_date = ?", [student.id, dia]);
                    if (existRows.length > 0) return res.status(400).json({ ok: false, message: 'Ya se registró su asistencia del alumno.', error: "ALREADY_REGISTERED", code: 400 });

                        // 👉 6) Clasificación por rango horario (optimizado)
                        const ranges = [
                            { start: "06:45:00", end: "07:45:00", status: "present" },
                            { start: "07:45:01", end: "08:00:00", status: "late" }
                        ];

                        const asistencia = ranges.find(r => hora >= r.start && hora <= r.end);
                        if (!asistencia) return res.status(400).json({ok: false, message: "La hora está fuera del rango permitido para asistencia.", error: "INVALID_TIME_RANGE", code: 400});
                        
                            // 6) Registrar asistencia
                            await pool.query(`INSERT INTO attendance (student_id, token_student, attendance_date, attendance_time, status, scanned_by) VALUES (?, ?, CURDATE(), CURTIME(), 'present', ?)`, [student.id, token, id]);
                            // 7) Send Message
                            const message = messageAssitence(student);
                            await serviceNotifyOrder(student.guardian_phone, message)

                            return res.status(200).json({ok: true, message: "Se registró la asistencia", error: '', status: ERROR_CODES.SUCCESS, code: 200});

    } catch (error) {
        console.error(error);
        return res.status(500).json({ ok: false, error: ERROR_CODES.SERVER_ERROR, message: error, status: ERROR_CODES.SERVER_ERROR, code: 500 });
    }
};