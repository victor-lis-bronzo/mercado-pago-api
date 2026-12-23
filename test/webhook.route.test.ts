import fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorHandler } from "@/errors/error-handler";
import { MercadoPagoRoutes } from "@/routes/mercado-pago";
import { sign } from "./sign";

const { getPayment } = vi.hoisted(() => ({ getPayment: vi.fn() }));
vi.mock("@/lib/mercado-pago", () => ({
  mpPayment: { get: getPayment },
  mpPreference: {},
}));

// Same setup as src/app.ts, which cannot be imported here because it starts the
// server and opens the Ngrok tunnel.
function buildApp() {
  const app = fastify();
  app.setErrorHandler(errorHandler);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.register(MercadoPagoRoutes, { prefix: "/payment" });
  return app;
}

const body = {
  action: "payment.updated",
  api_version: "v1",
  data: { id: "123456" },
  date_created: "2021-11-01T02:02:02Z",
  id: 1,
  live_mode: false,
  type: "payment",
  user_id: "1",
};
const validSignature = sign("id:123456;request-id:req-1;");

function notify(headers: Record<string, string>, payload: object = body) {
  return buildApp().inject({
    method: "POST",
    url: "/payment/webhook",
    headers,
    payload,
  });
}

describe("POST /payment/webhook", () => {
  beforeEach(() => {
    getPayment.mockReset();
    getPayment.mockResolvedValue({ id: 123456, status: "approved" });
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("returns the payment status when the signature is valid", async () => {
    const response = await notify({
      "x-signature": validSignature,
      "x-request-id": "req-1",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ status: "approved" });
    expect(getPayment).toHaveBeenCalledWith({ id: "123456" });
  });

  it.each([
    ["the signature is missing", { "x-request-id": "req-1" }],
    [
      "the hash is wrong",
      {
        "x-signature": `ts=1704908010,v1=${"0".repeat(64)}`,
        "x-request-id": "req-1",
      },
    ],
    ["the request id was changed", { "x-signature": validSignature, "x-request-id": "req-2" }],
  ])("answers 401 and does not query the payment when %s", async (_case, headers) => {
    const response = await notify(headers as Record<string, string>);

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({ error: "Assinatura inválida" });
    expect(getPayment).not.toHaveBeenCalled();
  });

  it("answers 400 when the body is not a payment notification", async () => {
    const response = await notify({ "x-signature": validSignature }, { foo: 1 });

    expect(response.statusCode).toBe(400);
    expect(getPayment).not.toHaveBeenCalled();
  });

  it("answers 404 when Mercado Pago does not know the payment", async () => {
    getPayment.mockRejectedValue(new Error("not found"));

    const response = await notify({
      "x-signature": validSignature,
      "x-request-id": "req-1",
    });

    expect(response.statusCode).toBe(404);
  });
});
