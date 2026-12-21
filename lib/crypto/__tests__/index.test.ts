import { randomBytes } from "node:crypto";
import { describe, it, expect } from "vitest";
import { CryptoError, decrypt, decryptFromString, encrypt, encryptToString } from "@/lib/crypto";

// AD-30, FR-7: the cipher under a fictional key made for the run, passed by the caller.
const key = randomBytes(32);

describe("encrypt / decrypt round-trip", () => {
  it("decrypts to the original plaintext", () => {
    const original = "token-de-prueba-abc123";
    expect(decryptFromString(encryptToString(original, key), key)).toBe(original);
  });

  it("handles empty string", () => {
    expect(decryptFromString(encryptToString("", key), key)).toBe("");
  });

  it("handles unicode and special characters", () => {
    // A four-byte character in UTF-8, made at run time.
    const original = `¡Bienvenido! ${String.fromCodePoint(0x1d11e)} €100`;
    expect(decryptFromString(encryptToString(original, key), key)).toBe(original);
  });
});

describe("non-deterministic encryption", () => {
  it("produces different ciphertext for the same plaintext (fresh IV each call)", () => {
    const a = encryptToString("same-input", key);
    const b = encryptToString("same-input", key);
    expect(a).not.toBe(b);
  });
});

// XOR, never an overwrite: writing "ff" over a byte that already is ff tampers nothing, one run in 256.
const flipLastByte = (hex: string): string =>
  hex.slice(0, -2) + (parseInt(hex.slice(-2), 16) ^ 0xff).toString(16).padStart(2, "0");

describe("tamper detection", () => {
  it("throws CryptoError when ciphertext is modified", () => {
    const payload = encrypt("sensitive-data", key);
    const tampered = {
      ...payload,
      ciphertext: flipLastByte(payload.ciphertext),
    };
    expect(() => decrypt(tampered, key)).toThrowError(CryptoError);
  });

  it("throws CryptoError when auth tag is modified", () => {
    const payload = encrypt("sensitive-data", key);
    const tampered = {
      ...payload,
      tag: flipLastByte(payload.tag),
    };
    expect(() => decrypt(tampered, key)).toThrowError(CryptoError);
  });

  it("throws CryptoError when IV is modified", () => {
    const payload = encrypt("sensitive-data", key);
    const tampered = {
      ...payload,
      iv: flipLastByte(payload.iv),
    };
    expect(() => decrypt(tampered, key)).toThrowError(CryptoError);
  });

  it("flips a final ff byte to 00, so the tamper is never a no-op", () => {
    expect(flipLastByte("a1ff")).toBe("a100");
  });

  // FR-7: a tag of any length but 16 bytes is refused, never checked as a shorter tag.
  it.each(Array.from({ length: 16 }, (_, index) => index + 1))("refuses a tag cut by %i bytes", (bytes) => {
    const payload = encrypt("sensitive-data", key);
    expect(() => decrypt({ ...payload, tag: payload.tag.slice(0, -2 * bytes) }, key)).toThrowError(CryptoError);
  });

  it("refuses a tag one byte longer", () => {
    const payload = encrypt("sensitive-data", key);
    expect(() => decrypt({ ...payload, tag: `${payload.tag}00` }, key)).toThrowError(CryptoError);
  });
});

describe("the key (AD-30)", () => {
  it("decrypts only under the key that encrypted", () => {
    const stored = encryptToString("sensitive-data", key);
    expect(() => decryptFromString(stored, randomBytes(32))).toThrowError(CryptoError);
  });

  it.each([31, 33])("refuses a %i-byte key, encrypting or decrypting", (bytes) => {
    const other = randomBytes(bytes);
    expect(() => encrypt("sensitive-data", other)).toThrowError(CryptoError);
    expect(() => decrypt(encrypt("sensitive-data", key), other)).toThrowError(CryptoError);
  });
});
