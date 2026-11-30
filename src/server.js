import obrasRoutes from "./routes/obrasRoutes.js";
import express from "express";
import "dotenv/config";
import cors from 'cors'
import rateLimit from "express-rate-limit";
import erroMiddleware from "./middlewares/erroMiddleware.js";
import filosofosRoutes from "./routes/filosofosRoutes.js";
import noticiasRoutes from "./routes/noticiasRoutes.js";
import usuariosRoutes from "./routes/usuariosRoutes.js";
import correntesRoutes from "./routes/correntesFilosoficasRoutes.js";
import videosRoutes from "./routes/videosRoutes.js";
import questoesRoutes from "./routes/questoesRoutes.js";

const app = express();
app.set('trust proxy', 1);
app.use(express.json());

const porta = process.env.PORT || 3001;

app.get("/", (req, res) => {
    res.send("Servidor ligado");
});

app.use(cors({
    origin: [
        "http://localhost:3000", 
        "https://filodevs-backend.onrender.com" 
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

const limiterGeral = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Muitas requisições vindas deste IP. Tente novamente mais tarde." }
});

app.use(limiterGeral);

app.get("/", (req, res) => {
    res.send("Servidor ligado");
});

app.use("/api/filosofos", filosofosRoutes);
app.use("/api/obras", obrasRoutes);
app.use("/api/noticias", noticiasRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/correntes-filosoficas", correntesRoutes);
app.use("/api/videos", videosRoutes);
app.use("/api/questoes", questoesRoutes);

app.use((req, res) => {
    res.status(404).json({
        mensagem: "Rota não encontrada"
    });
});

app.use(erroMiddleware);

app.listen(porta, () => {
    console.log(`🚀 http://localhost:${porta}`);
});