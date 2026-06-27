// ===========================================
// Encryption Utilities
// ===========================================

import crypto from 'crypto';
import { getConfig } from '@voice-screening/config';

const config = getConfig();

// ===========================================
// Encryption Configuration
// ===========================================

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; // 128 bits

// Ensure encryption key is 32 bytes
const ENCRYPTION_KEY = Buffer.from(config.ENCRYPTION_KEY, 'utf8');

if (ENCRYPTION_KEY.length !== 32) {
  throw new Error('ENCRYPTION_KEY must be exactly 32 bytes (32 characters)');
}

// ===========================================
// Encryption Functions
// ===========================================

/**
 * Encrypts plain text using AES-256-CBC
 */
export function encrypt(plainText: string): string {
  try {
    // Generate random initialization vector
    const iv = crypto.randomBytes(IV_LENGTH);
    
    // Create cipher
    const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    
    // Encrypt the text
    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Combine IV and encrypted text (IV:encrypted)
    const combined = iv.toString('hex') + ':' + encrypted;
    
    return combined;
  } catch (error) {
    throw new Error(`Encryption failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Decrypts encrypted text using AES-256-CBC
 */
export function decrypt(encryptedText: string): string {
  try {
    // Split IV and encrypted text
    const parts = encryptedText.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted text format');
    }
    
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    // Create decipher
    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    
    // Decrypt the text
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    throw new Error(`Decryption failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// ===========================================
// Object Encryption/Decryption
// ===========================================

/**
 * Encrypts an object by encrypting each value
 */
export function encryptObject(obj: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    result[key] = encrypt(value);
  }
  
  return result;
}

/**
 * Decrypts an object by decrypting each value
 */
export function decryptObject(obj: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    result[key] = decrypt(value);
  }
  
  return result;
}

// ===========================================
// Secure String Utilities
// ===========================================

/**
 * Masks a string for display (shows first and last characters)
 */
export function maskString(str: string, visibleChars: number = 4): string {
  if (str.length <= visibleChars * 2) {
    return str;
  }
  
  const start = str.substring(0, visibleChars);
  const end = str.substring(str.length - visibleChars);
  const masked = '*'.repeat(str.length - visibleChars * 2);
  
  return `${start}${masked}${end}`;
}

/**
 * Generates a secure random string
 */
export function generateSecureString(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex').substring(0, length);
}

// ===========================================
// Export
// ===========================================

export default {
  encrypt,
  decrypt,
  encryptObject,
  decryptObject,
  maskString,
  generateSecureString,
};
