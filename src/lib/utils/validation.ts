// Validation utilities with TypeScript

export interface ValidationRule<T = any> {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: T) => boolean | string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface FormValidationSchema {
  [key: string]: ValidationRule;
}

export class FormValidator {
  private schema: FormValidationSchema;

  constructor(schema: FormValidationSchema) {
    this.schema = schema;
  }

  getSchema(): FormValidationSchema {
    return this.schema;
  }

  validate(data: Record<string, any>): ValidationResult {
    const errors: string[] = [];

    for (const [field, rule] of Object.entries(this.schema)) {
      const value = data[field];
      const fieldErrors = this.validateField(field, value, rule);
      errors.push(...fieldErrors);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  validateField(fieldName: string, value: any, rule: ValidationRule): string[] {
    const errors: string[] = [];

    // Required validation
    if (rule.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      errors.push(`${fieldName} is required`);
      return errors; // Skip other validations if required field is empty
    }

    // Skip other validations if field is empty and not required
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return errors;
    }

    // String length validations
    if (typeof value === 'string') {
      if (rule.minLength && value.length < rule.minLength) {
        errors.push(`${fieldName} must be at least ${rule.minLength} characters long`);
      }

      if (rule.maxLength && value.length > rule.maxLength) {
        errors.push(`${fieldName} must not exceed ${rule.maxLength} characters`);
      }

      // Pattern validation
      if (rule.pattern && !rule.pattern.test(value)) {
        errors.push(`${fieldName} format is invalid`);
      }
    }

    // Custom validation
    if (rule.custom) {
      const customResult = rule.custom(value);
      if (typeof customResult === 'string') {
        errors.push(customResult);
      } else if (!customResult) {
        errors.push(`${fieldName} is invalid`);
      }
    }

    return errors;
  }
}

// Common validation patterns
export const ValidationPatterns = {
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^(\+254|0)[17]\d{8}$/, // Kenyan phone number format
  url: /^https?:\/\/.+/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
  alphabetic: /^[a-zA-Z\s]+$/,
  numeric: /^\d+$/,
  decimal: /^\d+(\.\d+)?$/,
} as const;

// Pre-defined validation schemas
export const ContactFormSchema: FormValidationSchema = {
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: ValidationPatterns.alphabetic,
  },
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: ValidationPatterns.alphabetic,
  },
  email: {
    required: true,
    custom: (value: string) => validateEmail(value) || 'email format is invalid',
  },
  phone: {
    required: true,
    pattern: ValidationPatterns.phone,
  },
  company: {
    maxLength: 100,
  },
  location: {
    maxLength: 100,
  },
  subject: {
    required: true,
    minLength: 5,
    maxLength: 200,
  },
  message: {
    required: true,
    minLength: 10,
    maxLength: 1000,
  },
  inquiryType: {
    required: true,
  },
};

export const NewsletterSchema: FormValidationSchema = {
  email: {
    required: true,
    custom: (value: string) => validateEmail(value) || 'email format is invalid',
  },
};

// Utility functions
export const validateEmail = (email: string): boolean => {
  // First check basic pattern
  if (!ValidationPatterns.email.test(email)) {
    return false;
  }
  
  // Additional checks for edge cases
  const [localPart, domainPart] = email.split('@');
  
  // Check for consecutive dots
  if (localPart.includes('..') || domainPart.includes('..')) {
    return false;
  }
  
  // Check for dots at start or end of local part
  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    return false;
  }
  
  // Check for dots at start or end of domain part (before final TLD)
  const domainParts = domainPart.split('.');
  if (domainParts.some(part => part === '')) {
    return false;
  }
  
  return true;
};

export const validatePhone = (phone: string): boolean => {
  return ValidationPatterns.phone.test(phone);
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};

export const formatPhoneNumber = (phone: string): string => {
  // Convert to standard Kenyan format
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('254')) {
    return `+${cleaned}`;
  } else if (cleaned.startsWith('0')) {
    return `+254${cleaned.slice(1)}`;
  } else if (cleaned.length === 9) {
    return `+254${cleaned}`;
  }
  
  return phone; // Return original if format is unclear
};

export default FormValidator;