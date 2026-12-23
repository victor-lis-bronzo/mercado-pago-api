import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["test/**/*.test.ts"],
    // Placeholder values: no test talks to Mercado Pago or Ngrok.
    env: {
      NODE_ENV: "test",
      MERCADO_PAGO_ACCESS_TOKEN: "test-access-token",
      MERCADO_PAGO_WEBHOOK_URL: "http://localhost/payment/webhook",
      MERCADO_PAGO_WEBHOOK_SECRET: "test-webhook-secret",
      NGROK_AUTHTOKEN: "test-ngrok-token",
      NGROK_STATIC_DOMAIN: "test.ngrok.example",
    },
  },
});
