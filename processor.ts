/**
 * ProcessorInterface
 * ===================
 * Este es el contrato central de Taap.
 *
 * CUALQUIER procesador de pagos (el simulador de hoy, o Kushki / Paymentez /
 * un adquirente real mañana) tiene que implementar esta interfaz. El resto
 * del sistema (rutas, dashboard, webhooks) SOLO habla contra esta interfaz,
 * nunca contra un proveedor específico.
 *
 * Cuando consigas acceso real a un procesador certificado, creas una clase
 * nueva (ej. KushkiProcessor implements PaymentProcessor) y la conectas en
 * un solo lugar (src/services/processor/index.ts). Nada más cambia.
 */

export type ChargeStatus = "pending" | "approved" | "declined" | "failed" | "refunded";

export interface CreateChargeInput {
  merchantId: string;
  amountCents: number; // siempre en centavos para evitar errores de punto flotante
  currency: "USD";
  cardToken: string; // NUNCA un número de tarjeta real, siempre un token
  description?: string;
}

export interface Charge {
  id: string;
  merchantId: string;
  amountCents: number;
  currency: "USD";
  status: ChargeStatus;
  cardToken: string;
  description?: string;
  createdAt: string;
  processorReference?: string; // id que devolvería el procesador real
  failureReason?: string;
}

export interface RefundInput {
  chargeId: string;
  amountCents?: number; // si no se especifica, es reembolso total
}

/**
 * Contrato que debe cumplir cualquier implementación de procesador.
 */
export interface PaymentProcessor {
  /** Nombre del procesador, útil para logs y para el dashboard */
  readonly name: string;

  createCharge(input: CreateChargeInput): Promise<Charge>;

  getCharge(chargeId: string): Promise<Charge | null>;

  refund(input: RefundInput): Promise<Charge>;
}
