import dotenv from "dotenv";
dotenv.config();

import app from "./app";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Taap API corriendo en http://localhost:${PORT}`);
  console.log(`📄 Documentación interactiva en http://localhost:${PORT}/docs`);
});
