/**
 * WHY: React Context lets any page (Navbar, Restaurant Menu, Cart, Offers)
 * read and update the shopping cart without passing props down multiple levels.
 * Saving to localStorage ensures the user's cart survives page refreshes.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';

// Create the Context object
const CartContext = createContext();

// Available promo codes shared between the Offers page and Cart checkout
export const COUPONS = {
  SWIGGY50: {
    code: 'SWIGGY50',
    title: '50% OFF up to ₹100',
    description: 'Valid on orders above ₹199',
    minOrder: 199,
    calculateDiscount: (subtotal) => Math.min(Math.round(subtotal * 0.5), 100),
  },
  FLAT100: {
    code: 'FLAT100',
    title: 'Flat ₹100 OFF',
    description: 'Valid on orders above ₹399',
    minOrder: 399,
    calculateDiscount: () => 100,
  },
  FREEDEL: {
    code: 'FREEDEL',
    title: 'Free Delivery',
    description: 'Zero delivery fee on orders above ₹149',
    minOrder: 149,
    calculateDiscount: () => 0, // Handled directly in deliveryFee calculation
  },
};

export function CartProvider({ children }) {
  // Load saved cart from localStorage on initial render (or start empty)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('swiggy_cart');
      return saved
        ? JSON.parse(saved)
        : { restaurantId: null, restaurantName: '', items: [] };
    } catch {
      return { restaurantId: null, restaurantName: '', items: [] };
    }
  });

  // Load any coupon applied from the Offers page
  const [couponCode, setCouponCode] = useState(() => {
    return localStorage.getItem('swiggy_coupon') || '';
  });

  // Persist cart changes to localStorage automatically
  useEffect(() => {
    localStorage.setItem('swiggy_cart', JSON.stringify(cart));
  }, [cart]);

  // Persist active coupon code to localStorage
  useEffect(() => {
    if (couponCode) {
      localStorage.setItem('swiggy_coupon', couponCode);
    } else {
      localStorage.removeItem('swiggy_coupon');
    }
  }, [couponCode]);

  // Add a dish to the cart (prompts before replacing items from a different restaurant)
  const addToCart = (restaurant, item) => {
    const itemId = item._id || item.name;

    // If cart already has items from another restaurant, confirm before switching
    if (
      cart.items.length > 0 &&
      cart.restaurantId &&
      cart.restaurantId !== restaurant._id
    ) {
      const switchRest = window.confirm(
        `Your cart contains items from ${cart.restaurantName}. Clear cart and add from ${restaurant.name}?`
      );
      if (!switchRest) return;

      setCart({
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        items: [{ itemId, name: item.name, price: item.price, isVeg: item.isVeg, quantity: 1 }],
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.items.find((i) => i.itemId === itemId);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.itemId === itemId ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return {
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        items: [
          ...prev.items,
          { itemId, name: item.name, price: item.price, isVeg: item.isVeg, quantity: 1 },
        ],
      };
    });
  };

  // Increase quantity of an existing cart item
  const incrementItem = (itemId) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.itemId === itemId ? { ...i, quantity: i.quantity + 1 } : i
      ),
    }));
  };

  // Decrease quantity (removes the item if quantity hits 0)
  const decrementItem = (itemId) => {
    setCart((prev) => {
      const updatedItems = prev.items
        .map((i) => (i.itemId === itemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);

      return updatedItems.length === 0
        ? { restaurantId: null, restaurantName: '', items: [] }
        : { ...prev, items: updatedItems };
    });
  };

  // Reset the entire cart (used after placing an order)
  const clearCart = () => {
    setCart({ restaurantId: null, restaurantName: '', items: [] });
    setCouponCode('');
  };

  // Validate and apply a promo code
  const applyCoupon = (code) => {
    const normalized = code.trim().toUpperCase();
    const coupon = COUPONS[normalized];
    if (!coupon) {
      return { ok: false, message: 'Invalid coupon code. Try SWIGGY50, FLAT100, or FREEDEL.' };
    }
    setCouponCode(normalized);
    return { ok: true, message: `Coupon ${normalized} applied!` };
  };

  const removeCoupon = () => setCouponCode('');

  // Helper to check how many of a specific dish are currently in the cart
  const getItemQuantity = (itemId) => {
    const found = cart.items.find((i) => i.itemId === itemId);
    return found ? found.quantity : 0;
  };

  // Live bill calculations used across Navbar and CartPage
  const totalItems = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const activeCoupon = couponCode ? COUPONS[couponCode] : null;
  const couponEligible = activeCoupon && subtotal >= activeCoupon.minOrder;

  const deliveryFee =
    subtotal === 0 ? 0 : couponEligible && couponCode === 'FREEDEL' ? 0 : 40;
  const discount = couponEligible ? activeCoupon.calculateDiscount(subtotal) : 0;
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const total = Math.max(0, subtotal + deliveryFee + tax - discount);

  return (
    <CartContext.Provider
      value={{
        cart,
        couponCode,
        couponEligible,
        totalItems,
        subtotal,
        deliveryFee,
        tax,
        discount,
        total,
        addToCart,
        incrementItem,
        decrementItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook so components can simply call useCart()
export function useCart() {
  return useContext(CartContext);
}