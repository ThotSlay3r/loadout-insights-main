import { describe, it, expect } from 'vitest';
import { InvoiceStatus, type Invoice, type InvoiceItem } from '../invoice';

describe('Invoice Types', () => {
  describe('InvoiceStatus enum', () => {
    it('should have correct status values', () => {
      expect(InvoiceStatus.DRAFT).toBe('draft');
      expect(InvoiceStatus.SENT).toBe('sent');
      expect(InvoiceStatus.PAID).toBe('paid');
      expect(InvoiceStatus.OVERDUE).toBe('overdue');
      expect(InvoiceStatus.CANCELLED).toBe('cancelled');
    });
  });

  describe('Invoice interface validation', () => {
    it('should accept valid invoice object', () => {
      const invoiceItem: InvoiceItem = {
        id: 'item-1',
        sku: 'SKU-001',
        name: 'Test Product',
        quantity: 2,
        unitPrice: 25.00,
        totalPrice: 50.00,
        taxRate: 0.08,
        taxAmount: 4.00
      };

      const invoice: Invoice = {
        id: 'inv-1',
        invoiceNumber: 'INV-2024-001',
        loadoutId: 'loadout-1',
        amount: 50.00,
        taxAmount: 4.00,
        totalAmount: 54.00,
        status: InvoiceStatus.SENT,
        createdAt: new Date(),
        dueDate: new Date(),
        items: [invoiceItem]
      };

      expect(invoice.id).toBe('inv-1');
      expect(invoice.status).toBe(InvoiceStatus.SENT);
      expect(invoice.items).toHaveLength(1);
      expect(invoice.totalAmount).toBe(54.00);
    });

    it('should handle optional payment fields', () => {
      const invoice: Partial<Invoice> = {
        id: 'inv-1',
        paidAt: undefined,
        paymentMethod: undefined
      };

      expect(invoice.paidAt).toBeUndefined();
      expect(invoice.paymentMethod).toBeUndefined();
    });
  });

  describe('Invoice calculations', () => {
    it('should validate invoice totals', () => {
      const item1: InvoiceItem = {
        id: 'item-1',
        sku: 'SKU-001',
        name: 'Product 1',
        quantity: 2,
        unitPrice: 10.00,
        totalPrice: 20.00,
        taxRate: 0.1,
        taxAmount: 2.00
      };

      const item2: InvoiceItem = {
        id: 'item-2',
        sku: 'SKU-002',
        name: 'Product 2',
        quantity: 1,
        unitPrice: 30.00,
        totalPrice: 30.00,
        taxRate: 0.1,
        taxAmount: 3.00
      };

      const subtotal = item1.totalPrice + item2.totalPrice;
      const totalTax = item1.taxAmount + item2.taxAmount;
      const total = subtotal + totalTax;

      expect(subtotal).toBe(50.00);
      expect(totalTax).toBe(5.00);
      expect(total).toBe(55.00);
    });

    it('should validate item tax calculations', () => {
      const item: InvoiceItem = {
        id: 'item-1',
        sku: 'SKU-001',
        name: 'Test Product',
        quantity: 3,
        unitPrice: 20.00,
        totalPrice: 60.00,
        taxRate: 0.08,
        taxAmount: 4.80
      };

      const expectedTax = item.totalPrice * item.taxRate;
      expect(item.taxAmount).toBe(expectedTax);
    });
  });
});