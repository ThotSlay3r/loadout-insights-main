import { describe, it, expect } from 'vitest';
import { LoadoutStatus, type Loadout, type LoadoutItem, type Customer } from '../loadout';

describe('Loadout Types', () => {
  describe('LoadoutStatus enum', () => {
    it('should have correct status values', () => {
      expect(LoadoutStatus.CREATED).toBe('created');
      expect(LoadoutStatus.IN_PROGRESS).toBe('in-progress');
      expect(LoadoutStatus.DELIVERED).toBe('delivered');
      expect(LoadoutStatus.CANCELLED).toBe('cancelled');
    });
  });

  describe('Loadout interface validation', () => {
    it('should accept valid loadout object', () => {
      const customer: Customer = {
        id: 'cust-1',
        name: 'Test Customer',
        email: 'test@example.com',
        address: '123 Test St'
      };

      const loadoutItem: LoadoutItem = {
        id: 'item-1',
        sku: 'SKU-001',
        name: 'Test Product',
        quantity: 5,
        unitPrice: 10.99,
        totalPrice: 54.95,
        category: 'Electronics'
      };

      const loadout: Loadout = {
        id: 'loadout-1',
        loadoutNumber: 'LO-2024-001',
        status: LoadoutStatus.CREATED,
        createdAt: new Date(),
        estimatedDeliveryAt: new Date(),
        customer,
        items: [loadoutItem],
        invoiceId: 'inv-1',
        delivery: {
          id: 'del-1',
          address: '123 Test St',
          scheduledAt: new Date()
        },
        salesperson: {
          id: 'sales-1',
          name: 'John Doe',
          email: 'john@example.com'
        }
      };

      // Type checking - if this compiles, the interface is valid
      expect(loadout.id).toBe('loadout-1');
      expect(loadout.status).toBe(LoadoutStatus.CREATED);
      expect(loadout.items).toHaveLength(1);
      expect(loadout.customer.name).toBe('Test Customer');
    });

    it('should handle optional fields correctly', () => {
      const loadout: Partial<Loadout> = {
        id: 'loadout-1',
        deliveredAt: undefined, // Optional field
        route: undefined // Optional field
      };

      expect(loadout.deliveredAt).toBeUndefined();
      expect(loadout.route).toBeUndefined();
    });
  });

  describe('LoadoutItem calculations', () => {
    it('should validate total price calculation', () => {
      const item: LoadoutItem = {
        id: 'item-1',
        sku: 'SKU-001',
        name: 'Test Product',
        quantity: 3,
        unitPrice: 15.50,
        totalPrice: 46.50,
        category: 'Test'
      };

      const expectedTotal = item.quantity * item.unitPrice;
      expect(item.totalPrice).toBe(expectedTotal);
    });
  });
});