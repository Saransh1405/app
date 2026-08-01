import type { ExpenseCategory, PaymentMode } from '../types/database';

export function parsePaymentMode(value: string): PaymentMode {
  const modes: PaymentMode[] = ['Cash', 'UPI', 'Bank Transfer', 'Other'];
  return modes.includes(value as PaymentMode) ? (value as PaymentMode) : 'Cash';
}

export function parseExpenseCategory(value: string): ExpenseCategory {
  const categories: ExpenseCategory[] = [
    'Kitchen Supplies',
    'Maintenance',
    'Electricity',
    'Water',
    'Staff Salary',
    'Rent',
    'Other',
  ];
  return categories.includes(value as ExpenseCategory) ? (value as ExpenseCategory) : 'Other';
}

export function staffDisplayName(name: string | null | undefined, email: string) {
  return name?.trim() || email.split('@')[0] || email;
}
