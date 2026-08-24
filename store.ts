import { v4 as uuidv4 } from "uuid";
import { Merchant } from "../types/merchant";

/**
 * Store en memoria. Se reinicia cada vez que reinicias el servidor.
 *
 * Es intencionalmente simple: cuando quieras persistencia real, reemplaza
 * estas funciones por consultas a Postgres (recomendado: usar Prisma como
 * ORM). Las firmas de las funciones (nombres y tipos) pueden quedarse
 * iguales para minimizar el cambio en el resto del código.
 */

const merchants = new Map<string, Merchant>();
const merchantsByApiKey = new Map<string, string>(); // apiKey -> merchantId

export function createMerchant(businessName: string, email: string, ruc?: string): Merchant {
  const id = `merch_${uuidv4()}`;
  const apiKey = `sk_test_${uuidv4().replace(/-/g, "")}`;

  const merchant: Merchant = {
    id,
    businessName,
    ruc,
    email,
    apiKey,
    createdAt: new Date().toISOString(),
  };

  merchants.set(id, merchant);
  merchantsByApiKey.set(apiKey, id);
  return merchant;
}

export function getMerchantById(id: string): Merchant | null {
  return merchants.get(id) ?? null;
}

export function getMerchantByApiKey(apiKey: string): Merchant | null {
  const id = merchantsByApiKey.get(apiKey);
  if (!id) return null;
  return getMerchantById(id);
}
