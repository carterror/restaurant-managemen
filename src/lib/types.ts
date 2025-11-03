export type UserRole = 'admin' | 'kitchen' | 'waiter';

export interface User {
  role: UserRole;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  minStock: number;
  cost: number;
  category: 'ingredient' | 'final-product';
}

export interface RecipeIngredient {
  productId: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
  preparationTime: number;
  price: number;
  category: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  status: 'pending' | 'preparing' | 'completed' | 'cancelled';
  waiterName: string;
  tableNumber?: string;
  timestamp: number;
  total: number;
}

export interface OrderItem {
  recipeId: string;
  quantity: number;
  notes?: string;
}

export interface Sale {
  id: string;
  orderId: string;
  total: number;
  timestamp: number;
  paymentMethod: string;
  waiterName: string;
}

export interface InventoryAdjustment {
  id: string;
  productId: string;
  quantity: number;
  type: 'waste' | 'additional-use' | 'manual-correction';
  reason: string;
  timestamp: number;
  userName: string;
}

export interface Return {
  id: string;
  orderId: string;
  items: OrderItem[];
  reason: 'unfinished' | 'unsellable-wine' | 'error' | 'customer-complaint';
  notes?: string;
  timestamp: number;
  waiterName: string;
}

export const ROLE_CODES: Record<UserRole, string> = {
  admin: 'ADMIN2024',
  kitchen: 'COCINA2024',
  waiter: 'MESERO2024',
};
