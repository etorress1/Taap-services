import express from "express";
import cors from "cors";
import path from "path";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";

import merchantsRouter from "./routes/merchants";
import chargesRouter from "./routes/charges";

const app = express();

app.use(cors());
app.use(express.json());

// Documentación interactiva en /docs
const openapiDocument = YAML.load(path.join(__dirname, "..", "docs", "openapi.yaml"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "taap-api" });
});

app.use("/v1/merchants", merchantsRouter);
app.use("/v1/charges", chargesRouter);

// Manejo de rutas no encontradas
app.use((_req, res) => {
  res.status(404).json({ error: "not_found", message: "Ruta no existe" });
});

export default app;
