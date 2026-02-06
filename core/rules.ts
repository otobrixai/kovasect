/**
 * BUSINESS RULES
 * Pure logic that doesn't depend on frameworks.
 * These are the "laws" of your domain.
 */

export const BusinessRules = {
  user: {
    minPasswordLength: 12,
    maxPasswordLength: 128,
    allowedRoles: ['admin', 'user', 'guest'] as const,
    emailValidationRegex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    maxOrdersPerDay: 100,
    suspensionReasons: ['fraud', 'abuse', 'payment_failure', 'manual_review'] as const
  },
  
  order: {
    minAmount: 0.01,
    maxAmount: 1000000,
    allowedCurrencies: ['USD', 'EUR', 'GBP'] as const,
    timeoutMinutes: 30,
    maxItems: 100
  },
  
  validation: {
    requiredString: (val: unknown): val is string => 
      typeof val === 'string' && val.length > 0,
      
    optionalString: (val: unknown): val is string | undefined => 
      val === undefined || (typeof val === 'string' && val.length > 0),
      
    email: (val: string): boolean => 
      BusinessRules.user.emailValidationRegex.test(val),
      
    uuid: (val: string): boolean =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val)
  }
} as const;

// Type helpers derived from rules
export type UserRole = typeof BusinessRules.user.allowedRoles[number];
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled';
export type Currency = typeof BusinessRules.order.allowedCurrencies[number];