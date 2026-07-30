/**
 * Cost Calculator for Generative AI Models
 */
import { DEFAULT_MODEL_PRICING } from '../types.js';

export class CostCalculator {
  constructor(customPricing = {}) {
    this.pricing = { ...DEFAULT_MODEL_PRICING, ...customPricing };
  }

  calculateCost(modelName, promptTokens = 0, completionTokens = 0) {
    if (!modelName) return 0;
    
    // Normalize model name
    const normalized = String(modelName).toLowerCase().trim();
    let rates = null;

    for (const [key, value] of Object.entries(this.pricing)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        rates = value;
        break;
      }
    }

    if (!rates) {
      // Default fallback estimation ($2.50 / 1M prompt, $10.00 / 1M completion)
      rates = { prompt: 0.0000025, completion: 0.000010 };
    }

    const promptCost = promptTokens * rates.prompt;
    const completionCost = completionTokens * rates.completion;
    return parseFloat((promptCost + completionCost).toFixed(6));
  }
}
