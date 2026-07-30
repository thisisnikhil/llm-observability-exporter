/**
 * PII and Sensitive Data Redactor for Agent Trace Payloads
 */

export class PiiRedactor {
  constructor(config = {}) {
    this.config = {
      maskEmails: config.maskEmails !== false,
      maskApiKeys: config.maskApiKeys !== false,
      maskCreditCards: config.maskCreditCards !== false,
      maskSsn: true,
      maskIp: true
    };
  }

  redactString(text) {
    if (typeof text !== 'string') return text;
    let result = text;

    // API Keys & Tokens (e.g., sk-..., ghp_..., eyJ...)
    if (this.config.maskApiKeys) {
      result = result.replace(/\b(sk-[a-zA-Z0-9]{32,64}|ghp_[a-zA-Z0-9]{36}|bearer\s+[a-zA-Z0-9\._\-]{20,})\b/gi, '[REDACTED_API_KEY]');
    }

    // Email Addresses
    if (this.config.maskEmails) {
      result = result.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[REDACTED_EMAIL]');
    }

    // Credit Card Numbers
    if (this.config.maskCreditCards) {
      result = result.replace(/\b(?:\d[ -]*?){13,16}\b/g, '[REDACTED_CARD_NUMBER]');
    }

    // SSN
    if (this.config.maskSsn) {
      result = result.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED_SSN]');
    }

    // IPv4 Address
    if (this.config.maskIp) {
      result = result.replace(/\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g, '[REDACTED_IP]');
    }

    return result;
  }

  redactObject(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) {
      return obj.map(item => this.redactObject(item));
    }
    
    const redacted = {};
    for (const [key, value] of Object.entries(obj)) {
      // Sensitive key name checks
      if (/password|secret|token|api_key|authorization|credit_card|ssn/i.test(key)) {
        redacted[key] = '[REDACTED_SENSITIVE_FIELD]';
      } else if (typeof value === 'string') {
        redacted[key] = this.redactString(value);
      } else if (typeof value === 'object') {
        redacted[key] = this.redactObject(value);
      } else {
        redacted[key] = value;
      }
    }
    return redacted;
  }
}
