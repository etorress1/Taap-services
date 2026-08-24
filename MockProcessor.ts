import { v4 as uuidv4 } from "uuid";
import {
  PaymentProcessor,
  CreateChargeInput,
  Charge,
  RefundInput,
} from "../../types/processor";

/**
 * MockProcessor
 * =============
 * Simulador de un procesador de pagos real. Vive completamente en memoria.
 *
 * Reglas de simulación (para que las demos se vean realistas):
 * - Tokens que terminan en "0002" => siempre rechazados (fondos insuficientes)
 * - Tokens que terminan en "0003" => siempre fallan (error del emisor)
 * - Cualquier otro token => aprobado
 * - Se agrega un delay artificial para simular latencia de red real
 *
 * Ejemplo de token de prueba: "tok_test_4242424242420002"
 */
export class MockProcessor implements PaymentProcessor {
  readonly name = "mock-processor";
  private charges = new Map<string, Charge>();

  private async simulateNetworkDelay(): Promise<void> {
    const ms = 200 + Math.random() * 400;
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  async createCharge(input: CreateChargeInput): Promise<Charge> {
    await this.simulateNetworkDelay();

    const id = `ch_${uuidv4()}`;
    let status: Charge["status"] = "approved";
    let failureReason: string | undefined;

    if (input.cardToken.endsWith("0002")) {
      status = "declined";
      failureReason = "insufficient_funds";
    } else if (input.cardToken.endsWith("0003")) {
      status = "failed";
      failureReason = "issuer_error";
    }

    const charge: Charge = {
      id,
      merchantId: input.merchantId,
      amountCents: input.amountCents,
      currency: input.currency,
      status,
      cardToken: input.cardToken,
      description: input.description,
      createdAt: new Date().toISOString(),
      processorReference: `mock_ref_${uuidv4().slice(0, 8)}`,
      failureReason,
    };

    this.charges.set(id, charge);
    return charge;
  }

  async getCharge(chargeId: string): Promise<Charge | null> {
    await this.simulateNetworkDelay();
    return this.charges.get(chargeId) ?? null;
  }

  async refund(input: RefundInput): Promise<Charge> {
    await this.simulateNetworkDelay();

    const existing = this.charges.get(input.chargeId);
    if (!existing) {
      throw new Error(`Charge ${input.chargeId} not found`);
    }
    if (existing.status !== "approved") {
      throw new Error(`Solo se pueden reembolsar cobros aprobados (status actual: ${existing.status})`);
    }

    const refunded: Charge = { ...existing, status: "refunded" };
    this.charges.set(input.chargeId, refunded);
    return refunded;
  }
}
