import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useCheckout } from './useCheckout';
import * as checkoutApi from '../api/checkoutApi';
import * as React from 'react';

// Mock React
vi.mock('react', () => ({
  useState: vi.fn((init) => [init, vi.fn()]),
  useCallback: vi.fn((cb) => cb),
}));

// Mock API
vi.mock('../api/checkoutApi', () => ({
  createDemoOrder: vi.fn()
}));

// Mock CartContext
const mockClearCart = vi.fn();
vi.mock('../../cart/context/CartContext', () => ({
  useCart: () => ({
    clearCart: mockClearCart
  })
}));

describe('useCheckout Seam', () => {
  let mockSetIsSubmitting: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockSetIsSubmitting = vi.fn();
    (React.useState as any).mockReturnValue([false, mockSetIsSubmitting]);
  });

  it('submitCheckout should call API, clear cart, and return order IDs', async () => {
    (checkoutApi.createDemoOrder as any).mockResolvedValue(['id-1', 'id-2']);
    
    const { submitCheckout, isSubmitting } = useCheckout();
    expect(isSubmitting).toBe(false);

    const mockItems = [{ product_id: 'p1', quantity: 1, product_name: 'P1' }] as any;
    const ids = await submitCheckout(mockItems);

    expect(mockSetIsSubmitting).toHaveBeenCalledWith(true);
    expect(checkoutApi.createDemoOrder).toHaveBeenCalledWith(mockItems);
    expect(mockClearCart).toHaveBeenCalled();
    expect(ids).toEqual(['id-1', 'id-2']);
    expect(mockSetIsSubmitting).toHaveBeenLastCalledWith(false);
  });

  it('submitCheckout should handle errors without clearing cart', async () => {
    const error = new Error('Checkout failed');
    (checkoutApi.createDemoOrder as any).mockRejectedValue(error);
    
    const { submitCheckout } = useCheckout();
    
    await expect(submitCheckout([])).rejects.toThrow('Checkout failed');
    
    expect(mockSetIsSubmitting).toHaveBeenCalledWith(true);
    expect(mockClearCart).not.toHaveBeenCalled();
    expect(mockSetIsSubmitting).toHaveBeenLastCalledWith(false);
  });
});
