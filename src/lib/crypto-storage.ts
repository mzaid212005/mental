"use client";

// Client-side AES-GCM encryption for zero-knowledge local storage

async function getKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as any,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptText(text: string, passphrase: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto || !window.crypto.subtle) {
    // Basic fallback encoding
    return btoa(unescape(encodeURIComponent(text)));
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await getKey(passphrase, salt);
  const enc = new TextEncoder();
  const encodedText = enc.encode(text);

  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as any },
    key,
    encodedText
  );

  const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(ciphertext), salt.length + iv.length);

  let binary = "";
  for (let i = 0; i < combined.length; i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary);
}

export async function decryptText(encryptedBase64: string, passphrase: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto || !window.crypto.subtle) {
    try {
      return decodeURIComponent(escape(atob(encryptedBase64)));
    } catch {
      return encryptedBase64;
    }
  }

  try {
    const raw = atob(encryptedBase64);
    const rawBytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      rawBytes[i] = raw.charCodeAt(i);
    }

    const salt = rawBytes.slice(0, 16);
    const iv = rawBytes.slice(16, 28);
    const ciphertext = rawBytes.slice(28);

    const key = await getKey(passphrase, salt);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv as any },
      key,
      ciphertext as any
    );

    const dec = new TextDecoder();
    return dec.decode(decrypted);
  } catch (err) {
    throw new Error("Incorrect passkey or corrupted data. Decryption failed.");
  }
}
