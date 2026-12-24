import crypto from "node:crypto";
import { env } from "@/config/env";

/** Builds an `x-signature` header the way Mercado Pago does. */
export function sign(manifest: string, ts = "1704908010"): string {
  const hash = crypto
    .createHmac("sha256", env.MERCADO_PAGO_WEBHOOK_SECRET)
    .update(`${manifest}ts:${ts};`)
    .digest("hex");

  return `ts=${ts},v1=${hash}`;
}
