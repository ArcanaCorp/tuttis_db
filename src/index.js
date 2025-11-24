import express from "express";
import http from 'http';
import cors from 'cors';
import { PORT } from "./config.js";

// ========================================
// 🔧 Configuración base del servidor
// ========================================
const app = express();
const server = http.createServer(app);

// ========================================
// 🌐 Configuración de CORS
// ========================================
const allowedOrigins = [
    "http://localhost:3000",        // desarrollo
    "http://192.168.18.12:3000",
    "https://ttutis.com"
];

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 200,
}));

app.options("*", cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// === Rutas base ===
import routes from '#src/routes/index.routes.js'
app.use("/api/v1", routes);

// === Manejo de rutas no encontradas ===
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ ok: false, message: "Ruta no encontrada", error: err });
});

// === Inicio del servidor ===
server.listen(PORT, () => console.log(`✅ Servidor corriendo en puerto ${PORT}`));