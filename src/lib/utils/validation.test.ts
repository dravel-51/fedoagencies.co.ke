import { describe, it, expect } from 'vitest'
import {
  FormValidator,
  ValidationPatterns,
  ContactFormSchema,
  validateEmail,
  validatePhone,
  sanitizeInput,
  formatPhoneNumber,
} from './validation'

describe('ValidationPatterns', () => {
  describe('email pattern', () => {
    it('validates correct email formats', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.ke',
        'admin+tag@company.org',
        'user123@test-domain.com',
      ]

      validEmails.forEach(email => {
        expect(ValidationPatterns.email.test(email)).toBe(true)
      })
    })

    it('rejects invalid email formats', () => {
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'user..name@domain.com',
        'user@domain',
        '',
      ]

      invalidEmails.forEach(email => {
        expect(validateEmail(email)).toBe(false)
      })
    })
  })

  describe('phone pattern', () => {
    it('validates correct Kenyan phone formats', () => {
      const validPhones = [
        '+254712345678',
        '+254722345678',
        '0712345678',
        '0722345678',
      ]

      validPhones.forEach(phone => {
        expect(ValidationPatterns.phone.test(phone)).toBe(true)
      })
    })

    it('rejects invalid phone formats', () => {
      const invalidPhones = [
        '123456789',
        '+254612345678', // Invalid prefix
        '0612345678', // Invalid prefix
        '+25471234567', // Too short
        '+254712345678901', // Too long
        'phone-number',
        '',
      ]

      invalidPhones.forEach(phone => {
        expect(ValidationPatterns.phone.test(phone)).toBe(false)
      })
    })
  })
})

describe('FormValidator', () => {
  const testSchema = {
    name: {
      required: true,
      minLength: 2,
      maxLength: 50,
    },
    email: {
      required: true,
      pattern: ValidationPatterns.email,
    },
    age: {
      custom: (value: number) => value >= 18 || 'Must be at least 18 years old',
    },
    website: {
      pattern: ValidationPatterns.url,
    },
  }

  const validator = new FormValidator(testSchema)

  describe('required validation', () => {
    it('passes when required field has value', () => {
      const result = validator.validate({
        name: 'John Doe',
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('fails when required field is empty', () => {
      const result = validator.validate({
        name: '',
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('name is required')
    })

    it('fails when required field is missing', () => {
      const result = validator.validate({
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('name is required')
    })
  })

  describe('length validation', () => {
    it('passes when string length is within bounds', () => {
      const result = validator.validate({
        name: 'John',
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(true)
    })

    it('fails when string is too short', () => {
      const result = validator.validate({
        name: 'J',
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('name must be at least 2 characters long')
    })

    it('fails when string is too long', () => {
      const longName = 'a'.repeat(51)
      const result = validator.validate({
        name: longName,
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('name must not exceed 50 characters')
    })
  })

  describe('pattern validation', () => {
    it('passes when pattern matches', () => {
      const result = validator.validate({
        name: 'John',
        email: 'john@example.com',
      })

      expect(result.isValid).toBe(true)
    })

    it('fails when pattern does not match', () => {
      const result = validator.validate({
        name: 'John',
        email: 'invalid-email',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('email format is invalid')
    })
  })

  describe('custom validation', () => {
    it('passes when custom validation returns true', () => {
      const result = validator.validate({
        name: 'John',
        email: 'john@example.com',
        age: 25,
      })

      expect(result.isValid).toBe(true)
    })

    it('fails when custom validation returns false', () => {
      const result = validator.validate({
        name: 'John',
        email: 'john@example.com',
        age: 16,
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('Must be at least 18 years old')
    })

    it('fails when custom validation returns string', () => {
      const customSchema = {
        password: {
          custom: (value: string) => value.length >= 8 || 'Password must be at least 8 characters',
        },
      }
      const customValidator = new FormValidator(customSchema)

      const result = customValidator.validate({
        password: '123',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('Password must be at least 8 characters')
    })
  })

  describe('optional field validation', () => {
    it('skips validation for empty optional fields', () => {
      const result = validator.validate({
        name: 'John',
        email: 'john@example.com',
        website: '', // Optional field, should not be validated when empty
      })

      expect(result.isValid).toBe(true)
    })

    it('validates optional fields when they have values', () => {
      const result = validator.validate({
        name: 'John',
        email: 'john@example.com',
        website: 'invalid-url',
      })

      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('website format is invalid')
    })
  })
})

describe('ContactFormSchema', () => {
  const validator = new FormValidator(ContactFormSchema)

  it('validates a complete valid contact form', () => {
    const validData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+254712345678',
      company: 'Test Company',
      location: 'Nairobi',
      subject: 'Test inquiry about products',
      message: 'I would like to know more about your fertilizer products.',
      inquiryType: 'general',
    }

    const result = validator.validate(validData)
    expect(result.isValid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('validates required fields only', () => {
    const minimalData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+254712345678',
      subject: 'Test inquiry',
      message: 'This is a test message.',
      inquiryType: 'general',
    }

    const result = validator.validate(minimalData)
    expect(result.isValid).toBe(true)
  })

  it('fails validation for missing required fields', () => {
    const incompleteData = {
      firstName: 'John',
      // Missing lastName, email, phone, subject, message, inquiryType
    }

    const result = validator.validate(incompleteData)
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })
})

describe('Utility functions', () => {
  describe('validateEmail', () => {
    it('returns true for valid emails', () => {
      expect(validateEmail('test@example.com')).toBe(true)
      expect(validateEmail('user.name@domain.co.ke')).toBe(true)
    })

    it('returns false for invalid emails', () => {
      expect(validateEmail('invalid-email')).toBe(false)
      expect(validateEmail('')).toBe(false)
    })
  })

  describe('validatePhone', () => {
    it('returns true for valid Kenyan phone numbers', () => {
      expect(validatePhone('+254712345678')).toBe(true)
      expect(validatePhone('0712345678')).toBe(true)
    })

    it('returns false for invalid phone numbers', () => {
      expect(validatePhone('123456789')).toBe(false)
      expect(validatePhone('')).toBe(false)
    })
  })

  describe('sanitizeInput', () => {
    it('trims whitespace', () => {
      expect(sanitizeInput('  hello world  ')).toBe('hello world')
    })

    it('removes dangerous characters', () => {
      expect(sanitizeInput('hello<script>alert("xss")</script>world')).toBe('helloscriptalert("xss")/scriptworld')
      expect(sanitizeInput('test>content<here')).toBe('testcontenthere')
    })

    it('handles empty strings', () => {
      expect(sanitizeInput('')).toBe('')
      expect(sanitizeInput('   ')).toBe('')
    })
  })

  describe('formatPhoneNumber', () => {
    it('formats Kenyan phone numbers correctly', () => {
      expect(formatPhoneNumber('0712345678')).toBe('+254712345678')
      expect(formatPhoneNumber('254712345678')).toBe('+254712345678')
      expect(formatPhoneNumber('712345678')).toBe('+254712345678')
    })

    it('preserves already formatted numbers', () => {
      expect(formatPhoneNumber('+254712345678')).toBe('+254712345678')
    })

    it('returns original for unclear formats', () => {
      expect(formatPhoneNumber('123')).toBe('123')
      expect(formatPhoneNumber('invalid')).toBe('invalid')
    })
  })
})