export interface Merchant {
  id: string;
  businessName: string;
  ruc?: string; // RUC ecuatoriano, opcional en el MVP
  email: string;
  apiKey: string; // clave para autenticar llamadas a la API (estilo sk_test_...)
  createdAt: string;
}
