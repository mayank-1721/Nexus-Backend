import type { BinaryToTextEncoding } from "node:crypto";

export interface ISignaturePayload {
  data: string | Record<string, unknown>;
  privateKey: string;
}

export interface IKeyPair {
  publicKey: string;
  privateKey: string;
}

export interface IVerificationTokenPayload {
  [key: string]: unknown;
  exp: number;
  nonce: string;
}

export interface IScryptOptions {
  N: number;
  r: number;
  p: number;
  maxmem: number;
}

export interface IPBKDF2Options {
  iterations: number;
  keyLength: number;
  algorithm: string;
}

export type HashEncoding = BinaryToTextEncoding;
export type HMACAlgorithm = "sha256" | "sha512";
export type KeyPairAlgorithm = "rsa";
export type EncryptionAlgorithm = "aes-256-cbc";
