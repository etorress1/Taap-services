import { PaymentProcessor } from "../../types/processor";
import { MockProcessor } from "./MockProcessor";

/**
 * Este es el ÚNICO lugar del proyecto donde se decide qué implementación
 * de procesador se usa. Cuando tengas acceso real a Kushki/Paymentez/etc,
 * creas KushkiProcessor.ts en esta misma carpeta y cambias la línea de abajo.
 * Nada más en el sistema necesita saber que el cambio ocurrió.
 */
export function getProcessor(): PaymentProcessor {
  // TODO: cuando haya un procesador real certificado, leer de una
  // variable de entorno (PROCESSOR=kushki) y devolver la implementación
  // correspondiente.
  return new MockProcessor();
}

export * from "../../types/processor";
