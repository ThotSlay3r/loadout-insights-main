import { LoadoutStatus, InvoiceStatus } from '../types';

/**
 * Validation utilities for data types
 */

export const validateLoadoutStatus = (status: string): status is LoadoutStatus => {
  return Object.values(LoadoutStatus).includes(status as LoadoutStatus);
};

export const validateInvoiceStatus = (status: string): status is InvoiceStatus => {
  return Object.values(InvoiceStatus).includes(status as InvoiceStatus);
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePositiveNumber = (value: number): boolean => {
  return typeof value === 'number' && value >= 0 && !isNaN(value);
};

export const validateCurrency = (value: number): boolean => {
  return validatePositiveNumber(value) && Number.isFinite(value);
};

export const validatePercentage = (value: number): boolean => {
  return typeof value === 'number' && value >= 0 && value <= 100 && !isNaN(value);
};

export const validateDateRange = (start: Date, end: Date): boolean => {
  return start instanceof Date && end instanceof Date && start <= end;
};

export const validateSKU = (sku: string): boolean => {
  return typeof sku === 'string' && sku.trim().length > 0;
};

export const validateLoadoutNumber = (loadoutNumber: string): boolean => {
  // Basic validation for loadout number format (can be customized)
  const loadoutRegex = /^[A-Z]{2}-\d{4}-\d{3,}$/;
  return loadoutRegex.test(loadoutNumber);
};

export const validateInvoiceNumber = (invoiceNumber: string): boolean => {
  // Basic validation for invoice number format (can be customized)
  const invoiceRegex = /^INV-\d{4}-\d{3,}$/;
  return invoiceRegex.test(invoiceNumber);
};