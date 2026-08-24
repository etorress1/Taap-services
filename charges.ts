import { Router } from "express";
import { requireApiKey, AuthenticatedRequest } from "../middleware/auth";
import { getProcessor } from "../services/processor";

const router = Router();
const processor = getProcessor();

/**
 * POST /v1/charges
 * Crea un cobro. Requiere autenticación con la API key del comercio.
 *
 * Body esperado:
 * {
 *   "amountCents": 1500,
 *   "cardToken": "tok_test_4242424242424242",
 *   "description": "Venta en feria de comida"
 * }
 *
 * Tokens de prueba (ver MockProcessor.ts):
 *   - termina en 0002 -> rechazado (fondos insuficientes)
 *   - termina en 0003 -> falla (error del emisor)
 *   - cualquier otro   -> aprobado
 */
router.post("/", requireApiKey, async (req: AuthenticatedRequest, res) => {
  const { amountCents, cardToken, description } = req.body;

  if (!amountCents || !cardToken) {
    return res.status(400).json({
      error: "invalid_request",
      message: "amountCents y cardToken son requeridos",
    });
  }

  if (typeof amountCents !== "number" || amountCents <= 0) {
    return res.status(400).json({
      error: "invalid_request",
      message: "amountCents debe ser un entero positivo (en centavos)",
    });
  }

  try {
    const charge = await processor.createCharge({
      merchantId: req.merchant!.id,
      amountCents,
      currency: "USD",
      cardToken,
      description,
    });
    return res.status(201).json(charge);
  } catch (err) {
    return res.status(502).json({
      error: "processor_error",
      message: err instanceof Error ? err.message : "Error desconocido del procesador",
    });
  }
});

/**
 * GET /v1/charges/:id
 */
router.get("/:id", requireApiKey, async (req: AuthenticatedRequest, res) => {
  const charge = await processor.getCharge(req.params.id);

  if (!charge) {
    return res.status(404).json({ error: "not_found" });
  }
  if (charge.merchantId !== req.merchant!.id) {
    // Un comercio no puede ver cobros de otro comercio
    return res.status(404).json({ error: "not_found" });
  }

  return res.json(charge);
});

/**
 * POST /v1/charges/:id/refund
 */
router.post("/:id/refund", requireApiKey, async (req: AuthenticatedRequest, res) => {
  try {
    const charge = await processor.getCharge(req.params.id);
    if (!charge || charge.merchantId !== req.merchant!.id) {
      return res.status(404).json({ error: "not_found" });
    }

    const refunded = await processor.refund({
      chargeId: req.params.id,
      amountCents: req.body?.amountCents,
    });
    return res.json(refunded);
  } catch (err) {
    return res.status(400).json({
      error: "refund_failed",
      message: err instanceof Error ? err.message : "Error desconocido",
    });
  }
});

export default router;
