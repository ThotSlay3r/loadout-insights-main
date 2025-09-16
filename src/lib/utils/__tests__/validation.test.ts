import { describe, it, expect } from 'vitest';
import {
  validateLoadoutStatus,
  validateInvoiceStatus,
  validateEmail,
  validatePositiveNumber,
  validateCurrency,
  validatePercentage,
  validateDateRange,
  validateSKU,
  validateLoadoutNumber,
  validateInvoiceNumber,
} from '../validation';
import { LoadoutStatus, InvoiceStatus } from '../../types';

describe('Validation Utilities', () => {
  describe('validateLoadoutStatus', () => {
    it('should validate correct loadout statuses', () => {
      expect(validateLoadoutStatus('created')).toBe(true);
      expect(validateLoadoutStatus('in-progress')).toBe(true);
      expect(validateLoadoutStatus('delivered')).toBe(true);
      expect(validateLoadoutStatus('cancelled')).toBe(true);
    });

    it('should reject invalid loadout statuses', () => {
      expect(validateLoadoutStatus('invalid')).toBe(false);
      expect(validateLoadoutStatus('pending')).toBe(false);
      expect(validateLoadoutStatus('')).toBe(false);
    });
  });

  describe('validateInvoiceStatus', () => {
    it('should validate correct invoice statuses', () => {
      expect(validateInvoiceStatus('draft')).toBe(true);
      expect(validateInvoiceStatus('sent')).toBe(true);
      expect(validateInvoiceStatus('paid')).toBe(true);
      expect(validateInvoiceStatus('overdue')).toBe(true);
      expect(validateInvoiceStatus('cancelled')).toBe(true);
    });

    it('should reject invalid invoice statuses', () => {
      expect(validateInvoiceStatus('invalid')).toBe(false);
      expect(validateInvoiceStatus('pending')).toBe(false);
      expect(validateInvoiceStatus('')).toBe(false);
    });
  });

  describe('validateEmail', () => {
    it('should validate correct email formats', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validateEmail('user+tag@example.org')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('test.example.com')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });

  describe('validatePositiveNumber', () => {
    it('should validate positive numbers', () => {
      expect(validatePositiveNumber(0)).toBe(true);
      expect(validatePositiveNumber(1)).toBe(true);
      expect(validatePositiveNumber(100.5)).toBe(true);
    });

    it('should reject negative numbers and invalid values', () => {
      expect(validatePositiveNumber(-1)).toBe(false);
      expect(validatePositiveNumber(NaN)).toBe(false);
      expect(validatePositiveNumber(Infinity)).toBe(true); // Infinity is >= 0
    });
  });

  describe('validateCurrency', () => {
    it('should validate currency values', () => {
      expect(validateCurrency(0)).toBe(true);
      expect(validateCurrency(10.99)).toBe(true);
      expect(validateCurrency(1000)).toBe(true);
    });

    it('should reject invalid currency values', () => {
      expect(validateCurrency(-10)).toBe(false);
      expect(validateCurrency(NaN)).toBe(false);
      expect(validateCurrency(Infinity)).toBe(false);
    });
  });

  describe('validatePercentage', () => {
    it('should validate percentage values', () => {
      expect(validatePercentage(0)).toBe(true);
      expect(validatePercentage(50)).toBe(true);
      expect(validatePercentage(100)).toBe(true);
      expect(validatePercentage(25.5)).toBe(true);
    });

    it('should reject invalid percentage values', () => {
      expect(validatePercentage(-1)).toBe(false);
      expect(validatePercentage(101)).toBe(false);
      expect(validatePercentage(NaN)).toBe(false);
    });
  });

  describe('validateDateRange', () => {
    it('should validate correct date ranges', () => {
      const start = new Date('2024-01-01');
      const end = new Date('2024-01-31');
      expect(validateDateRange(start, end)).toBe(true);

      // Same date should be valid
      expect(validateDateRange(start, start)).toBe(true);
    });

    it('should reject invalid date ranges', () => {
      const start = new Date('2024-01-31');
      const end = new Date('2024-01-01');
      expect(validateDateRange(start, end)).toBe(false);

      // Invalid dates
      expect(validateDateRange(new Date('invalid'), new Date())).toBe(false);
    });
  });

  describe('validateSKU', () => {
    it('should validate correct SKU formats', () => {
      expect(validateSKU('SKU-001')).toBe(true);
      expect(validateSKU('WIDGET-123')).toBe(true);
      expect(validateSKU('ABC123')).toBe(true);
    });

    it('should reject invalid SKU formats', () => {
      expect(validateSKU('')).toBe(false);
      expect(validateSKU('   ')).toBe(false);
    });
  });

  describe('validateLoadoutNumber', () => {
    it('should validate correct loadout number formats', () => {
      expect(validateLoadoutNumber('LO-2024-001')).toBe(true);
      expect(validateLoadoutNumber('LD-2024-123')).toBe(true);
      expect(validateLoadoutNumber('WO-2023-9999')).toBe(true);
    });

    it('should reject invalid loadout number formats', () => {
      expect(validateLoadoutNumber('LO-001')).toBe(false);
      expect(validateLoadoutNumber('loadout-001')).toBe(false);
      expect(validateLoadoutNumber('LO-2024-01')).toBe(false); // Too few digits
      expect(validateLoadoutNumber('')).toBe(false);
    });
  });

  describe('validateInvoiceNumber', () => {
    it('should validate correct invoice number formats', () => {
      expect(validateInvoiceNumber('INV-2024-001')).toBe(true);
      expect(validateInvoiceNumber('INV-2024-123')).toBe(true);
      expect(validateInvoiceNumber('INV-2023-9999')).toBe(true);
    });

    it('should reject invalid invoice number formats', () => {
      expect(validateInvoiceNumber('INV-001')).toBe(false);
      expect(validateInvoiceNumber('invoice-001')).toBe(false);
      expect(validateInvoiceNumber('INV-2024-01')).toBe(false); // Too few digits
      expect(validateInvoiceNumber('')).toBe(false);
    });
  });
});