import { faker } from '@faker-js/faker';

// mockProducts is no longer needed as data is fetched from Supabase.
// It's kept here for reference or if you need to switch back for testing.
export const mockProducts = [];

export const mockOrders = [
  {
    id: '1',
    date: '2025-01-15',
    total: 299.99,
    status: 'delivered',
    items: [
      { id: '1', name: 'Premium Headphones', price: 199.99, quantity: 1 },
      { id: '2', name: 'Wireless Mouse', price: 49.99, quantity: 2 }
    ]
  },
  {
    id: '2',
    date: '2025-01-10',
    total: 149.99,
    status: 'shipped',
    items: [
      { id: '3', name: 'Bluetooth Speaker', price: 149.99, quantity: 1 }
    ]
  }
];
