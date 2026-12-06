import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { pathToFileURL } from "node:url";
import erroMiddleware from "./middlewares/erroMiddleware.js";
import filosofosRoutes from "./routes/filosofosRoutes.js";
import noticiasRoutes from "./routes/noticiasRoutes.js";
import usuariosRoutes from "./routes/usuariosRoutes.js";
import correntesRoutes from "./routes/correntesFilosoficasRoutes.js";
import videosRoutes from "./routes/videosRoutes.js";
import questoesRoutes from "./routes/questoesRoutes.js";
import obrasRoutes from "./routes/obrasRoutes.js";
import carreirasEstagiosRoutes from "./routes/carreirasEstagiosRoutes.js";
import { responderErro } from "./utils/apiResponse.js";
import swaggerUi from "swagger-ui-express";
import openApiSpec from "./openapi.js";

const porta = process.env.PORT || 3000;

const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.disable('x-powered-by')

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
    message: {
        sucesso: false,
        mensagem: "Muitas requisições vindas deste IP. Tente novamente mais tarde.",
        dados: null
    }
});

app.use(helmet());
app.get("/", (req, res) => {
    res.json({ status: "ok" });
});
app.use(limiterGeral);

app.use("/api-docs", (req, res, next) => {
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'"
    );
    next();
});
app.get("/api-docs.json", (req, res) => res.json(openApiSpec));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec, { explorer: true }));

app.use("/api/filosofos", filosofosRoutes);
app.use("/api/obras", obrasRoutes);
app.use("/api/noticias", noticiasRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/correntes-filosoficas", correntesRoutes);
app.use("/api/videos", videosRoutes);
app.use("/api/questoes", questoesRoutes);
app.use("/api/carreiras-estagios", carreirasEstagiosRoutes);

app.use((req, res) => {
    responderErro(res, "Rota não encontrada.", 404);
});

app.use(erroMiddleware);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    app.listen(porta, () => {
        console.log(`🚀 http://localhost:${porta}`);
    });
}

export default app;
