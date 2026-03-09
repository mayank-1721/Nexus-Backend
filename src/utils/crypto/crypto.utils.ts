import crypto from "node:crypto";
import fs from "node:fs";
import {
  CRYPTO_ALGORITHMS,
  CRYPTO_ENCODINGS,
  CRYPTO_KEY_ENCODINGS,
  CRYPTO_LENGTHS,
  CRYPTO_ITERATIONS,
  CRYPTO_SCRYPT_OPTIONS,
  CRYPTO_DEFAULTS,
} from "./crypto.constants";
import type {
  ISignaturePayload,
  IKeyPair,
  IVerificationTokenPayload,
  HashEncoding,
  HMACAlgorithm,
} from "./crypto.types";

export default class CryptoUtils {
  public generateRandomValue(length: number): string {
    return crypto.randomBytes(length).toString(CRYPTO_ENCODINGS.HEX);
  }

  public computeHash(
    content: string,
    encoding: HashEncoding = CRYPTO_DEFAULTS.HASH_ENCODING,
  ): string {
    const hash = crypto.createHash(CRYPTO_ALGORITHMS.HASH.SHA256);
    hash.update(content);
    return hash.digest(encoding);
  }

  public verifyHash(content: string, expectedHash: string): boolean {
    try {
      const computedHash = this.computeHash(content);
      if (computedHash.length !== expectedHash.length) return false;
      return crypto.timingSafeEqual(
        Buffer.from(computedHash, CRYPTO_ENCODINGS.HEX),
        Buffer.from(expectedHash, CRYPTO_ENCODINGS.HEX),
      );
    } catch {
      return false;
    }
  }

  public async computeFileHash(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash(CRYPTO_ALGORITHMS.HASH.SHA256);
      const stream = fs.createReadStream(filePath);

      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("end", () => resolve(hash.digest(CRYPTO_ENCODINGS.HEX)));
      stream.on("error", reject);
    });
  }

  public generateSecureRandomToken(): string {
    const hash = crypto.createHash(CRYPTO_ALGORITHMS.HASH.SHA256);
    hash.update(
      crypto.randomBytes(CRYPTO_LENGTHS.SECURE_TOKEN_RANDOM_BYTES_PRIMARY),
    );
    hash.update(Date.now().toString());
    hash.update(
      crypto.randomBytes(CRYPTO_LENGTHS.SECURE_TOKEN_RANDOM_BYTES_SECONDARY),
    );
    return hash.digest(CRYPTO_ENCODINGS.HEX);
  }

  public generateAPIKey(length = CRYPTO_LENGTHS.DEFAULT_API_KEY): string {
    return crypto.randomBytes(length).toString(CRYPTO_ENCODINGS.BASE64URL);
  }

  public generateOTP(length = CRYPTO_LENGTHS.DEFAULT_OTP): string {
    const buffer = crypto.randomBytes(length);
    const randomValue = buffer.readUInt32BE(0) % Math.pow(10, length);
    return String(randomValue).padStart(length, "0");
  }

  public createMessageSignature(
    data: string,
    secret: string,
    algorithm: HMACAlgorithm = CRYPTO_DEFAULTS.HMAC_ALGORITHM,
  ): string {
    const hmac = crypto.createHmac(algorithm, secret);
    hmac.update(data);
    return hmac.digest(CRYPTO_ENCODINGS.HEX);
  }

  public verifyMessageSignature(
    data: string,
    expectedSignature: string,
    secret: string,
    algorithm: HMACAlgorithm = CRYPTO_DEFAULTS.HMAC_ALGORITHM,
  ): boolean {
    try {
      const computedSignature = this.createMessageSignature(
        data,
        secret,
        algorithm,
      );
      return crypto.timingSafeEqual(
        Buffer.from(computedSignature, CRYPTO_ENCODINGS.HEX),
        Buffer.from(expectedSignature, CRYPTO_ENCODINGS.HEX),
      );
    } catch {
      return false;
    }
  }

  public createVerificationToken(
    data: Record<string, unknown>,
    secret: string,
    expiryMinutes = CRYPTO_DEFAULTS.VERIFICATION_TOKEN_EXPIRY_MINUTES,
  ): string {
    const payload: IVerificationTokenPayload = {
      ...data,
      exp: Date.now() + expiryMinutes * 60 * 1000,
      nonce: crypto
        .randomBytes(CRYPTO_LENGTHS.VERIFICATION_TOKEN_NONCE_BYTES)
        .toString(CRYPTO_ENCODINGS.HEX),
    };

    const payloadString = JSON.stringify(payload);
    const signature = crypto
      .createHmac(CRYPTO_DEFAULTS.VERIFICATION_TOKEN_ALGORITHM, secret)
      .update(payloadString)
      .digest(CRYPTO_ENCODINGS.HEX);

    return (
      Buffer.from(payloadString).toString(CRYPTO_ENCODINGS.BASE64URL) +
      "." +
      signature
    );
  }

  public verifyVerificationToken(
    token: string,
    secret: string,
  ): IVerificationTokenPayload | null {
    try {
      const [encodedPayload, providedSignature] = token.split(".");

      const payloadString = Buffer.from(
        encodedPayload,
        CRYPTO_ENCODINGS.BASE64URL,
      ).toString(CRYPTO_ENCODINGS.UTF8);
      const payload = JSON.parse(payloadString) as IVerificationTokenPayload;

      const expectedSignature = crypto
        .createHmac(CRYPTO_DEFAULTS.VERIFICATION_TOKEN_ALGORITHM, secret)
        .update(payloadString)
        .digest(CRYPTO_ENCODINGS.HEX);

      if (
        !crypto.timingSafeEqual(
          Buffer.from(providedSignature, CRYPTO_ENCODINGS.HEX),
          Buffer.from(expectedSignature, CRYPTO_ENCODINGS.HEX),
        )
      ) {
        return null;
      }

      if (payload.exp < Date.now()) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  public verifyRSASignature(
    data: string,
    publicKey: string,
    signature: string,
  ): boolean {
    try {
      return crypto.verify(
        null,
        Buffer.from(data, CRYPTO_ENCODINGS.UTF8),
        Buffer.from(publicKey, CRYPTO_ENCODINGS.UTF8),
        Buffer.from(signature, CRYPTO_ENCODINGS.UTF8),
      );
    } catch {
      return false;
    }
  }

  public signWithRSA(payload: ISignaturePayload): string {
    const { data, privateKey } = payload;

    let keyString =
      typeof privateKey === "string" ? privateKey : String(privateKey);
    keyString = keyString.replace(/\\n/g, "\n");

    const sign = crypto.createSign(CRYPTO_ALGORITHMS.SIGNATURE.RSA_SHA256);
    sign.update(
      typeof data === "string" ? data : JSON.stringify(data),
      CRYPTO_ENCODINGS.UTF8,
    );
    sign.end();

    return sign.sign(keyString, CRYPTO_ENCODINGS.BASE64);
  }

  public async generateKeyPair(
    modulusLength = CRYPTO_LENGTHS.DEFAULT_KEY_PAIR_MODULUS,
  ): Promise<IKeyPair> {
    return new Promise((resolve, reject) => {
      crypto.generateKeyPair(
        CRYPTO_ALGORITHMS.KEY_PAIR.RSA,
        {
          modulusLength,
          publicKeyEncoding: {
            type: CRYPTO_KEY_ENCODINGS.PUBLIC_KEY_TYPE,
            format: CRYPTO_KEY_ENCODINGS.KEY_FORMAT,
          },
          privateKeyEncoding: {
            type: CRYPTO_KEY_ENCODINGS.PRIVATE_KEY_TYPE,
            format: CRYPTO_KEY_ENCODINGS.KEY_FORMAT,
          },
        },
        (err, publicKey, privateKey) => {
          if (err) {
            reject(err);
          } else {
            resolve({ publicKey, privateKey } as IKeyPair);
          }
        },
      );
    });
  }

  public encryptData(plaintext: string, encryptionKey: string): string {
    const keyBuffer = Buffer.from(encryptionKey, CRYPTO_ENCODINGS.HEX);
    const iv = crypto.randomBytes(CRYPTO_LENGTHS.ENCRYPTION_IV_BYTES);
    const cipher = crypto.createCipheriv(
      CRYPTO_ALGORITHMS.ENCRYPTION.AES_256_CBC,
      keyBuffer,
      iv,
    );

    let encrypted = cipher.update(
      plaintext,
      CRYPTO_ENCODINGS.UTF8,
      CRYPTO_ENCODINGS.HEX,
    );
    encrypted += cipher.final(CRYPTO_ENCODINGS.HEX);

    return iv.toString(CRYPTO_ENCODINGS.HEX) + ":" + encrypted;
  }

  public decryptData(encryptedData: string, encryptionKey: string): string {
    const [ivHex, ciphertextHex] = encryptedData.split(":");
    const keyBuffer = Buffer.from(encryptionKey, CRYPTO_ENCODINGS.HEX);
    const iv = Buffer.from(ivHex, CRYPTO_ENCODINGS.HEX);
    const decipher = crypto.createDecipheriv(
      CRYPTO_ALGORITHMS.ENCRYPTION.AES_256_CBC,
      keyBuffer,
      iv,
    );

    let decrypted = decipher.update(
      ciphertextHex,
      CRYPTO_ENCODINGS.HEX,
      CRYPTO_ENCODINGS.UTF8,
    );
    decrypted += decipher.final(CRYPTO_ENCODINGS.UTF8);

    return decrypted;
  }

  public deriveEncryptionKey(password: string, salt: string | Buffer): string {
    const saltBuffer = typeof salt === "string" ? Buffer.from(salt) : salt;
    return crypto
      .pbkdf2Sync(
        password,
        saltBuffer,
        CRYPTO_ITERATIONS.PBKDF2_KEY_DERIVATION,
        CRYPTO_LENGTHS.PBKDF2_KEY_DERIVATION_LENGTH,
        CRYPTO_ALGORITHMS.HASH.SHA256,
      )
      .toString(CRYPTO_ENCODINGS.HEX);
  }

  public async hashPasswordScrypt(password: string): Promise<string> {
    const salt = crypto.randomBytes(CRYPTO_LENGTHS.SALT_BYTES);

    return new Promise((resolve, reject) => {
      crypto.scrypt(
        password,
        salt,
        CRYPTO_LENGTHS.SCRYPT_KEY_LENGTH,
        {
          N: CRYPTO_SCRYPT_OPTIONS.CPU_MEMORY_COST,
          r: CRYPTO_SCRYPT_OPTIONS.BLOCK_SIZE,
          p: CRYPTO_SCRYPT_OPTIONS.PARALLELIZATION,
          maxmem: CRYPTO_SCRYPT_OPTIONS.MAX_MEMORY,
        },
        (err, derivedKey) => {
          if (err) {
            reject(err);
          } else {
            resolve(
              `${salt.toString(CRYPTO_ENCODINGS.HEX)}$${derivedKey.toString(CRYPTO_ENCODINGS.HEX)}`,
            );
          }
        },
      );
    });
  }

  public async verifyPasswordScrypt(
    password: string,
    hash: string,
  ): Promise<boolean> {
    try {
      const [saltHex, hashHex] = hash.split("$");
      const salt = Buffer.from(saltHex, CRYPTO_ENCODINGS.HEX);
      const expectedHash = Buffer.from(hashHex, CRYPTO_ENCODINGS.HEX);

      return new Promise((resolve) => {
        crypto.scrypt(
          password,
          salt,
          CRYPTO_LENGTHS.SCRYPT_KEY_LENGTH,
          {
            N: CRYPTO_SCRYPT_OPTIONS.CPU_MEMORY_COST,
            r: CRYPTO_SCRYPT_OPTIONS.BLOCK_SIZE,
            p: CRYPTO_SCRYPT_OPTIONS.PARALLELIZATION,
            maxmem: CRYPTO_SCRYPT_OPTIONS.MAX_MEMORY,
          },
          (err, derivedKey) => {
            if (err) {
              resolve(false);
            } else {
              try {
                const isValid = crypto.timingSafeEqual(
                  expectedHash,
                  derivedKey,
                );
                resolve(isValid);
              } catch {
                resolve(false);
              }
            }
          },
        );
      });
    } catch {
      return false;
    }
  }

  public async hashPasswordPBKDF2(password: string): Promise<string> {
    const salt = crypto.randomBytes(CRYPTO_LENGTHS.SALT_BYTES);

    return new Promise((resolve, reject) => {
      crypto.pbkdf2(
        password,
        salt,
        CRYPTO_ITERATIONS.PBKDF2_PASSWORD_HASHING,
        CRYPTO_LENGTHS.PBKDF2_PASSWORD_HASH_LENGTH,
        CRYPTO_ALGORITHMS.HASH.SHA256,
        (err, derivedKey) => {
          if (err) {
            reject(err);
          } else {
            resolve(
              `${salt.toString(CRYPTO_ENCODINGS.HEX)}$${derivedKey.toString(CRYPTO_ENCODINGS.HEX)}`,
            );
          }
        },
      );
    });
  }

  public async verifyPasswordPBKDF2(
    password: string,
    hash: string,
  ): Promise<boolean> {
    try {
      const [saltHex, hashHex] = hash.split("$");
      const salt = Buffer.from(saltHex, CRYPTO_ENCODINGS.HEX);
      const expectedHash = Buffer.from(hashHex, CRYPTO_ENCODINGS.HEX);

      return new Promise((resolve) => {
        crypto.pbkdf2(
          password,
          salt,
          CRYPTO_ITERATIONS.PBKDF2_PASSWORD_HASHING,
          CRYPTO_LENGTHS.PBKDF2_PASSWORD_HASH_LENGTH,
          CRYPTO_ALGORITHMS.HASH.SHA256,
          (err, derivedKey) => {
            if (err) {
              resolve(false);
            } else {
              try {
                const isValid = crypto.timingSafeEqual(
                  expectedHash,
                  derivedKey,
                );
                resolve(isValid);
              } catch {
                resolve(false);
              }
            }
          },
        );
      });
    } catch {
      return false;
    }
  }
}
