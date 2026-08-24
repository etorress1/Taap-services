# Taap API

API de infraestructura para aceptar pagos tap-to-phone en Ecuador.

Este repo es el **punto de partida técnico**, no el producto final. Corre
sobre un procesador de pagos simulado (`MockProcessor`) para que puedas
construir y demostrar todo el sistema — endpoints, autenticación,
documentación — sin depender todavía de un procesador certificado real
(Kushki, Paymentez, etc).

## Idea central de la arquitectura

Todo el sistema habla contra `PaymentProcessor`, una interfaz definida en
`src/types/processor.ts`. Hoy esa interfaz la implementa `MockProcessor`
(datos en memoria, respuestas simuladas). El día que consigas acceso a un
procesador certificado, escribes una clase nueva que implemente la misma
interfaz (ej. `KushkiProcessor`) y la conectas en un solo lugar:
`src/services/processor/index.ts`. Ninguna otra parte del código cambia.

```
Cliente/Dashboard → API REST (Express) → PaymentProcessor (interfaz)
                                              ├── MockProcessor (hoy)
                                              └── KushkiProcessor (futuro)
```

## Requisitos

- Node.js 18+
- npm

## Instalación y arranque

```bash
npm install
cp .env.example .env
npm run dev
```

El servidor arranca en `http://localhost:3000`.
Documentación interactiva (Swagger) en `http://localhost:3000/docs`.

## Flujo de prueba rápido

**1. Crear un comercio (obtienes tu API key):**

```bash
curl -X POST http://localhost:3000/v1/merchants \
  -H "Content-Type: application/json" \
  -d '{"businessName": "Tienda Doña Rosa", "email": "rosa@example.com"}'
```

Guarda el `apiKey` que te devuelve (algo como `sk_test_...`).

**2. Crear un cobro:**

```bash
curl -X POST http://localhost:3000/v1/charges \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk_test_TU_API_KEY_AQUI" \
  -d '{"amountCents": 1500, "cardToken": "tok_test_4242424242424242", "description": "Venta feria"}'
```

**3. Probar un rechazo (token que termina en 0002):**

```bash
curl -X POST http://localhost:3000/v1/charges \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk_test_TU_API_KEY_AQUI" \
  -d '{"amountCents": 1500, "cardToken": "tok_test_4242424242420002"}'
```

**4. Consultar un cobro:**

```bash
curl http://localhost:3000/v1/charges/CHARGE_ID \
  -H "Authorization: Bearer sk_test_TU_API_KEY_AQUI"
```

## Estructura del proyecto

```
src/
├── app.ts                        # Configuración de Express
├── server.ts                     # Punto de entrada
├── types/
│   ├── processor.ts              # ★ La interfaz central del sistema
│   └── merchant.ts
├── services/processor/
│   ├── MockProcessor.ts          # Simulador (implementación actual)
│   └── index.ts                  # Único lugar donde se elige el procesador
├── models/
│   └── store.ts                  # Almacenamiento en memoria (reemplazar por Postgres)
├── middleware/
│   └── auth.ts                   # Autenticación por API key
└── routes/
    ├── merchants.ts
    └── charges.ts
docs/
└── openapi.yaml                  # Documentación de la API
```

## Próximos pasos técnicos (en orden sugerido)

1. **Persistencia real**: reemplazar `src/models/store.ts` por Postgres
   (recomendado: [Prisma](https://www.prisma.io/) como ORM). Las firmas de
   las funciones pueden quedarse iguales.
2. **Webhooks**: cuando un cobro cambia de estado, notificar a una URL que
   registre el comercio (esto es estándar en cualquier API de pagos y lo
   van a pedir tus primeros clientes B2B).
3. **Tests**: agregar Jest o Vitest, empezando por `MockProcessor` y las
   rutas de `charges`.
4. **Rate limiting y logging estructurado** antes de exponer esto a
   terceros reales.
5. **Implementación real del procesador**: cuando tengas respuesta de
   Kushki/Paymentez/etc, crear `src/services/processor/KushkiProcessor.ts`
   implementando `PaymentProcessor`.
6. **Nunca** proceses ni almacenes números de tarjeta reales en este
   backend — siempre tokens. Ese es justamente el problema que resuelve
   tener un procesador certificado por debajo.

## Nota de seguridad

Este repo es un punto de partida educativo/demo. No está listo para
producción ni para mover dinero real: falta persistencia real, manejo de
secretos, rate limiting, logging de auditoría, y — lo más importante —
integración con un procesador certificado PCI. Antes de aceptar tarjetas
reales, revisa el marco regulatorio con un abogado especializado en
fintech en Ecuador.
