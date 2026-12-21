import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AD-30: authenticated encryption for a stored field, AES-256-GCM under a 32-byte key its caller
// passes. No field uses it yet: the production key, its config variable and its restore-set entry
// arrive with the first field that does, in AD-30's shape.
const algorithm = "aes-256-gcm";

export class CryptoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CryptoError";
  }
}

export interface EncryptedPayload {
  iv: string; // 12-byte random IV, hex-encoded
  ciphertext: string; // hex-encoded
  tag: string; // 16-byte GCM auth tag, hex-encoded
}

// The caller's key, refused unless it is 32 bytes.
function checked(key: Buffer): Buffer {
  if (key.length !== 32) throw new CryptoError("The key is not 32 bytes.");
  return key;
}

export function encrypt(plaintext: string, key: Buffer): EncryptedPayload {
  const iv = randomBytes(12);
  const cipher = createCipheriv(algorithm, checked(key), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return { iv: iv.toString("hex"), ciphertext: ciphertext.toString("hex"), tag: cipher.getAuthTag().toString("hex") };
}

// FR-7: a value decrypts only when its tag is the full 16 bytes and verifies; any other is refused.
export function decrypt(payload: EncryptedPayload, key: Buffer): string {
  checked(key);
  try {
    const decipher = createDecipheriv(algorithm, key, Buffer.from(payload.iv, "hex"), { authTagLength: 16 });
    decipher.setAuthTag(Buffer.from(payload.tag, "hex"));
    return Buffer.concat([decipher.update(Buffer.from(payload.ciphertext, "hex")), decipher.final()]).toString("utf8");
  } catch {
    throw new CryptoError("Decryption failed: the ciphertext, its IV or its tag was altered.");
  }
}

export function encryptToString(plaintext: string, key: Buffer): string {
  return JSON.stringify(encrypt(plaintext, key));
}

export function decryptFromString(stored: string, key: Buffer): string {
  return decrypt(JSON.parse(stored) as EncryptedPayload, key);
}
