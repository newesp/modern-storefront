import React, { createContext, useContext, useEffect, useState } from 'react';
import { notifications } from '@mantine/notifications';
import type { CartItem } from '../../../types/cart';
import type { Product } from '../../../types/product';
import { supabase } from '../../../lib/supabase';

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  validateCart: () => Promise<void>;
  validItems: CartItem[];
  cartTotal: number;
  itemCount: number;
}

const CART_STORAGE_KEY = 'modern_storefront_v2_cart';

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart to localStorage:', e);
    }
  }, [items]);

  const openCart = () => {
    setIsOpen(true);
    validateCart();
  };

  const closeCart = () => setIsOpen(false);

  const addItem = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + quantity, disabled: false, disabledReason: undefined }
            : item
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          quantity,
          image_url: product.image_paths?.[0],
          disabled: false,
        },
      ];
    });

    notifications.show({
      title: 'Added to cart',
      message: `${product.name} has been added to your shopping cart.`,
      color: 'green',
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.product_id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const validateCart = async () => {
    if (items.length === 0) return;

    const productIds = items.map((i) => i.product_id);
    const { data: dbProducts, error } = await supabase
      .from('products')
      .select('id, name, price, active, slug')
      .in('id', productIds);

    if (error || !dbProducts) {
      console.error('Cart validation error:', error);
      return;
    }

    const dbMap = new Map(dbProducts.map((p) => [p.id, p]));

    setItems((prev) =>
      prev.map((item) => {
        const dbProd = dbMap.get(item.product_id);
        if (!dbProd || !dbProd.active) {
          return {
            ...item,
            quantity: 0,
            disabled: true,
            disabledReason: 'Product discontinued or currently unavailable.',
          };
        }

        let updated: CartItem = { ...item, disabled: false, disabledReason: undefined };
        if (dbProd.price !== item.price || dbProd.name !== item.name) {
          updated.price = dbProd.price;
          updated.name = dbProd.name;
          updated.disabledReason = 'Price/Name updated to latest store info.';
        }
        return updated;
      })
    );
  };

  const validItems = items.filter((i) => !i.disabled && i.quantity > 0);

  const cartTotal = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        validateCart,
        validItems,
        cartTotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
