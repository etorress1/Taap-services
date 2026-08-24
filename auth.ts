import { Request, Response, NextFunction } from "express";
import { getMerchantByApiKey } from "../models/store";
import { Merchant } from "../types/merchant";

// Extendemos el tipo Request de Express para adjuntar el merchant autenticado
export interface AuthenticatedRequest extends Request {
  merchant?: Merchant;
}

/**
 * Espera un header: Authorization: Bearer sk_test_xxxxx
 * (Mismo patrón que usa Stripe — es un estándar reconocible para
 * cualquier desarrollador que integre tu API.)
 */
export function requireApiKey(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "unauthorized",
      message: "Falta el header Authorization: Bearer <api_key>",
    });
  }

  const apiKey = authHeader.replace("Bearer ", "").trim();
  const merchant = getMerchantByApiKey(apiKey);

  if (!merchant) {
    return res.status(401).json({
      error: "unauthorized",
      message: "API key inválida",
    });
  }

  req.merchant = merchant;
  next();
}
