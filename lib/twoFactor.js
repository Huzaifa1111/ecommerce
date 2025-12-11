// lib/twoFactor.js - VERIFY THIS FILE EXISTS
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import crypto from 'crypto';

export function generateSecret(email) {
  try {
    const secret = speakeasy.generateSecret({
      name: `E-Commerce Store:${email}`,
      length: 20
    });
    
    return {
      secret: secret.base32,
      otpauth_url: secret.otpauth_url
    };
  } catch (error) {
    console.error('Error generating secret:', error);
    throw new Error('Failed to generate 2FA secret');
  }
}

export async function generateQRCodeDataURL(otpauthUrl) {
  try {
    return await qrcode.toDataURL(otpauthUrl);
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('Failed to generate QR code');
  }
}

export function verifyToken(secret, token) {
  try {
    return speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 1 // Allow 30-second clock skew
    });
  } catch (error) {
    console.error('Token verification error:', error);
    return false;
  }
}

export function generateBackupCodes(count = 8) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }
  return codes;
}

export function verifyBackupCode(backupCodes, inputCode) {
  const normalizedInput = inputCode.toUpperCase().replace(/\s+/g, '');
  const index = backupCodes.findIndex(code => 
    code.code === normalizedInput && !code.used
  );
  
  if (index !== -1) {
    return { isValid: true, index };
  }
  return { isValid: false, index: -1 };
}