import crypto from "crypto";

/**
 * AES-256-GCM encryption for API keys stored at rest.
 * APP_ENCRYPTION_KEY must be 64 hex chars (32 bytes). Falls back to a derived
 * key in dev if not set so the app still runs (NOT secure — set the env in prod).
 */
function getKey(): Buffer {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (raw && /^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  // Dev fallback: deterministic key derived from whatever is set (or a constant).
  return crypto.createHash("sha256").update(raw ?? "dev-insecure-key").digest();
}

const ALGO = "aes-256-gcm";

/** Encrypt a plaintext string → "iv:authTag:ciphertext" (all hex). */
export function encrypt(plaintext: string): string {
  if (!plaintext) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

/** Decrypt a value produced by encrypt(). Returns "" on any failure. */
export function decrypt(payload: string | null | undefined): string {
  if (!payload) return "";
  try {
    const [ivHex, tagHex, dataHex] = payload.split(":");
    if (!ivHex || !tagHex || !dataHex) return "";
    const decipher = crypto.createDecipheriv(
      ALGO,
      getKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const dec = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return dec.toString("utf8");
  } catch {
    return "";
  }
}

/** Mask a key for display: keep last 4 chars. */
export function maskKey(value: string): string {
  if (!value) return "";
  if (value.length <= 4) return "••••";
  return `••••••••${value.slice(-4)}`;
}
