import { useState, useCallback } from 'react';
import { createDemoOrder } from '../api/checkoutApi';
import { useCart } from '../../cart/context/CartContext';
import type { CartItem } from '../../../types/cart';

export function useCheckout() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { clearCart } = useCart();

  const submitCheckout = useCallback(async (items: CartItem[]) => {
    try {
      setIsSubmitting(true);
      const orderIds = await createDemoOrder(items);
      clearCart();
      return orderIds;
    } finally {
      setIsSubmitting(false);
    }
  }, [clearCart]);

  return { submitCheckout, isSubmitting };
}
