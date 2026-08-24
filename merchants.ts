import { Router } from "express";
import { createMerchant, getMerchantById } from "../models/store";

const router = Router();

/**
 * POST /v1/merchants
 * Registra un nuevo comercio y le genera su API key.
 * En un sistema real, esto estaría detrás de un flujo de KYC/onboarding.
 */
router.post("/", (req, res) => {
  const { businessName, email, ruc } = req.body;

  if (!businessName || !email) {
    return res.status(400).json({
      error: "invalid_request",
      message: "businessName y email son requeridos",
    });
  }

  const merchant = createMerchant(businessName, email, ruc);
  return res.status(201).json(merchant);
});

/**
 * GET /v1/merchants/:id
 * Consulta pública de datos básicos (en producción, restringir esto).
 */
router.get("/:id", (req, res) => {
  const merchant = getMerchantById(req.params.id);
  if (!merchant) {
    return res.status(404).json({ error: "not_found" });
  }
  return res.json(merchant);
});

export default router;
