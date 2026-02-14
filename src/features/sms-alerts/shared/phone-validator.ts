/**
 * Phone number validation and formatting for Indian numbers
 * Handles: standard 10-digit, with prefix (+91), with country code (91)
 */

/**
 * Normalize Indian phone number to 10-digit format
 * Accepts: "9876543210", "+919876543210", "919876543210"
 * Returns: "9876543210"
 */
export function normalizePhoneNumber(phoneInput: string): string {
  // Remove all non-digit characters except leading +
  let cleaned = phoneInput.replace(/\D/g, '');

  // Remove leading 91 if present (country code)
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  }

  return cleaned;
}

/**
 * Validate Indian phone number
 * Must be exactly 10 digits
 */
export function isValidIndianPhone(phoneInput: string): boolean {
  const normalized = normalizePhoneNumber(phoneInput);

  // Must be exactly 10 digits
  if (normalized.length !== 10) {
    return false;
  }

  // Must be all digits
  if (!/^\d{10}$/.test(normalized)) {
    return false;
  }

  // First digit should be 6-9 (valid for Indian mobile numbers)
  const firstDigit = parseInt(normalized[0], 10);
  if (firstDigit < 6) {
    return false;
  }

  return true;
}

/**
 * Format phone number to E.164 format for Twilio
 * Input: "9876543210" or "+919876543210"
 * Output: "+919876543210"
 */
export function toE164Format(phoneInput: string): string {
  const normalized = normalizePhoneNumber(phoneInput);

  if (!isValidIndianPhone(normalized)) {
    throw new Error('Invalid Indian phone number');
  }

  return '+91' + normalized;
}

/**
 * Mask phone number for display
 * Input: "9876543210"
 * Output: "XXXXX43210"
 */
export function maskPhoneNumber(phoneNumber: string): string {
  const normalized = normalizePhoneNumber(phoneNumber);

  if (normalized.length < 4) {
    return 'XXXXXXXXXX';
  }

  return 'X'.repeat(normalized.length - 4) + normalized.slice(-4);
}

/**
 * Get operator/telecom provider from phone number (for analytics)
 */
export function getPhoneOperator(phoneInput: string): string {
  const normalized = normalizePhoneNumber(phoneInput);

  if (normalized.length !== 10) {
    return 'unknown';
  }

  // Indian telecom prefixes (first 4-5 digits)
  // This is a simplified mapping - actual mapping is more complex
  const prefix = normalized.substring(0, 4);

  const operatorMap: Record<string, string> = {
    '9001': 'Jio',
    '9002': 'Jio',
    '9003': 'Jio',
    '9004': 'Jio',
    '9005': 'Jio',
    '9008': 'Jio',
    '9009': 'Jio',
    '9040': 'Airtel',
    '9041': 'Airtel',
    '9042': 'Airtel',
    '9043': 'Airtel',
    '9044': 'Airtel',
    '9045': 'Airtel',
    '9046': 'Airtel',
    '9050': 'Vodafone',
    '9051': 'Vodafone',
    '9052': 'Vodafone',
    '9053': 'Vodafone',
    '9054': 'Vodafone',
    '9055': 'Vodafone',
    '9060': 'BSNL',
    '9061': 'BSNL',
  };

  return operatorMap[prefix] || 'Other';
}
