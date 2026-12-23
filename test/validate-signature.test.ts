import crypto from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InvalidSignature } from "@/errors/invalid-signature";
import { MercadoPagoService } from "@/services/mercado-pago-service";
import { sign } from "./sign";

vi.mock("@/lib/mercado-pago", () => ({ mpPayment: {}, mpPreference: {} }));

const manifest = "id:123456;request-id:req-1;";
const validate = (signatureHeader: string) =>
  MercadoPagoService.validateSignature({ signatureHeader, manifest });

describe("MercadoPagoService.validateSignature", () => {
  afterEach(() => vi.restoreAllMocks());

  it("accepts a valid signature", () => {
    expect(validate(sign(manifest))).toBe(true);
  });

  it("compares the hashes in constant time", () => {
    const timingSafeEqual = vi.spyOn(crypto, "timingSafeEqual");

    validate(sign(manifest));

    expect(timingSafeEqual).toHaveBeenCalledOnce();
  });

  it("rejects a signature made for another payment", () => {
    expect(() => validate(sign("id:999;request-id:req-1;"))).toThrow(
      InvalidSignature
    );
  });

  it.each([
    ["wrong hash with the right length", `ts=1704908010,v1=${"0".repeat(64)}`],
    ["hash that is too short", "ts=1704908010,v1=abc"],
    ["hash that is too long", `ts=1704908010,v1=${"0".repeat(65)}`],
    ["hash with multi-byte characters", `ts=1704908010,v1=${"é".repeat(64)}`],
    ["missing ts", `v1=${"0".repeat(64)}`],
    ["missing v1", "ts=1704908010"],
    ["empty values", "ts=,v1="],
    ["unrelated text", "not-a-signature"],
    ["empty header", ""],
  ])("rejects a header with %s", (_case, header) => {
    expect(() => validate(header)).toThrow(InvalidSignature);
  });
});
