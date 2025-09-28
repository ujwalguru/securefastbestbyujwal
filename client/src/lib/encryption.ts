// Client-side encryption utilities for secure file sharing
// Uses AES-GCM with PBKDF2 key derivation from pattern/passphrase

interface EncryptedFile {
  ciphertext: string;      // Base64 encoded encrypted data
  iv: string;              // Base64 encoded initialization vector
  salt: string;            // Base64 encoded salt for key derivation
  algorithm: string;       // Encryption algorithm identifier
  iterations: number;      // PBKDF2 iterations
}

interface DecryptedFile {
  data: Uint8Array;
  originalFilename: string;
  mimetype: string;
}

class FileEncryption {
  private static readonly ALGORITHM = 'AES-GCM';
  private static readonly KEY_LENGTH = 256;
  private static readonly IV_LENGTH = 12;
  private static readonly SALT_LENGTH = 16;
  private static readonly PBKDF2_ITERATIONS = 100000;

  /**
   * Derives an encryption key from pattern and passphrase
   */
  private static async deriveKey(
    pattern: number[], 
    passphrase: string = ''
  ): Promise<{ key: CryptoKey; salt: Uint8Array }> {
    // Convert pattern to string and combine with passphrase
    const patternString = pattern.join(',');
    const combinedSecret = `${patternString}:${passphrase}`;
    
    // Generate random salt
    const salt = crypto.getRandomValues(new Uint8Array(this.SALT_LENGTH));
    
    // Import the combined secret as key material
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(combinedSecret),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    // Derive the actual encryption key
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: this.PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: this.ALGORITHM, length: this.KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );

    return { key, salt };
  }

  /**
   * Derives an encryption key from existing salt (for decryption)
   */
  private static async deriveKeyFromSalt(
    pattern: number[], 
    passphrase: string = '',
    salt: Uint8Array
  ): Promise<CryptoKey> {
    // Convert pattern to string and combine with passphrase
    const patternString = pattern.join(',');
    const combinedSecret = `${patternString}:${passphrase}`;
    
    // Import the combined secret as key material
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(combinedSecret),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    // Derive the actual encryption key using the provided salt
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: this.PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: this.ALGORITHM, length: this.KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );

    return key;
  }

  /**
   * Encrypts a file using the provided pattern and passphrase
   */
  static async encryptFile(
    file: File,
    pattern: number[],
    passphrase: string = ''
  ): Promise<EncryptedFile> {
    try {
      // Read file as ArrayBuffer
      const fileData = await file.arrayBuffer();
      
      // Derive encryption key and salt
      const { key, salt } = await this.deriveKey(pattern, passphrase);
      
      // Generate random IV
      const iv = crypto.getRandomValues(new Uint8Array(this.IV_LENGTH));
      
      // Encrypt the file data
      const ciphertext = await crypto.subtle.encrypt(
        {
          name: this.ALGORITHM,
          iv: iv,
        },
        key,
        fileData
      );

      // Convert to base64 for transmission
      return {
        ciphertext: this.arrayBufferToBase64(ciphertext),
        iv: this.uint8ArrayToBase64(iv),
        salt: this.uint8ArrayToBase64(salt),
        algorithm: this.ALGORITHM,
        iterations: this.PBKDF2_ITERATIONS
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt file');
    }
  }

  /**
   * Decrypts a file using the provided pattern and passphrase
   */
  static async decryptFile(
    encryptedFile: EncryptedFile,
    pattern: number[],
    passphrase: string = '',
    originalFilename: string,
    mimetype: string
  ): Promise<DecryptedFile> {
    try {
      // Convert base64 back to binary data
      const ciphertext = this.base64ToArrayBuffer(encryptedFile.ciphertext);
      const iv = this.base64ToUint8Array(encryptedFile.iv);
      const salt = this.base64ToUint8Array(encryptedFile.salt);
      
      // Derive the decryption key using the stored salt
      const key = await this.deriveKeyFromSalt(pattern, passphrase, salt);
      
      // Decrypt the file data
      const decryptedData = await crypto.subtle.decrypt(
        {
          name: this.ALGORITHM,
          iv: iv,
        },
        key,
        ciphertext
      );

      return {
        data: new Uint8Array(decryptedData),
        originalFilename,
        mimetype
      };
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt file - check your pattern and passphrase');
    }
  }

  // Utility functions for base64 conversion
  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private static uint8ArrayToBase64(array: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < array.byteLength; i++) {
      binary += String.fromCharCode(array[i]);
    }
    return btoa(binary);
  }

  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private static base64ToUint8Array(base64: string): Uint8Array {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Validates that the Web Crypto API is available
   */
  static isSupported(): boolean {
    return typeof crypto !== 'undefined' && 
           typeof crypto.subtle !== 'undefined' &&
           typeof crypto.getRandomValues !== 'undefined';
  }
}

export { FileEncryption, type EncryptedFile, type DecryptedFile };