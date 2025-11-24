import dotenv from 'dotenv';

dotenv.config();

export const {
    PORT,
    DB_HOST,
    DB_USER,
    DB_PASS,
    DB_PORT,
    DB_NAME,
    JWT_SECRET,
    INSTANCIA_FACTILIZA,
    API_FACTILIZA_WHATSAPP
} = process.env;