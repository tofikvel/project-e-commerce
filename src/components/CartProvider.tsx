"use client";

import { createContext, useContext, useState, useEffect } from "react";
import type { CartItem } from "@/types/cart";

const CartContext = createContext<CartContextType | null>(null);

type CartContextType = {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  incrementItem: (productId: string) => void;
  decrementItem: (productId: string) => void;
  removeItem: (productId: string) => void;
};

type CartProviderProps = {
  children: React.ReactNode;
};

const CartProvider = ({ children }: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cart");

      if (savedCart) {
        const parsedCartItems: unknown = JSON.parse(savedCart);
        if (Array.isArray(parsedCartItems)) {
          const cartItems: unknown[] = parsedCartItems;
          const cartItemStructure = cartItems.every((item) => {
            if (typeof item !== "object" || item === null) {
              return false;
            } else {
              const cartItem = item as Record<string, unknown>;
              return (
                typeof cartItem.productId === "string" &&
                typeof cartItem.name === "string" &&
                typeof cartItem.price === "number" &&
                Number.isFinite(cartItem.price) &&
                cartItem.price >= 0 &&
                (typeof cartItem.image === "string" || cartItem.image === null) &&
                typeof cartItem.quantity === "number" &&
                Number.isFinite(cartItem.quantity) &&
                Number.isInteger(cartItem.quantity) &&
                cartItem.quantity > 0 &&
                typeof cartItem.stock === "number" &&
                Number.isFinite(cartItem.stock) &&
                Number.isInteger(cartItem.stock) &&
                cartItem.stock >= 0 &&
                cartItem.quantity <= cartItem.stock
              );
            }
          });
          if (cartItemStructure) {
            setItems(parsedCartItems as CartItem[]);
          }
        }
      }
    } catch (error) {
      console.error("Error loading cart:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem("cart", JSON.stringify(items));
  }, [items, isLoaded]);

  function addToCart(item: CartItem) {
    setItems((currentItems) => {
      const existingItem = currentItems.find((cartItem) => cartItem.productId === item.productId);

      // finds that item by comparing their id's and adding quantity or just adding one
      if (existingItem) {
        return currentItems.map((cartItem) => {
          // this return - returns an entire updated cart array
          if (cartItem.productId !== item.productId) {
            return cartItem;
          }
          const newQuantity = cartItem.quantity + item.quantity;
          if (newQuantity <= cartItem.stock) {
            return { ...cartItem, quantity: newQuantity }; // this return - returns one updated cart item to the map()
          }
          return cartItem;
        });
      }
      if (item.stock > 0) {
        return [...currentItems, item];
      }
      return currentItems;
    });
  }

  function incrementItem(productId: string) {
    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.productId === productId && item.quantity < item.stock) {
          return { ...item, quantity: item.quantity + 1 };
        } else {
          return item;
        }
      }),
    );
  }

  function decrementItem(productId: string) {
    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.productId === productId && item.quantity > 1) {
          return { ...item, quantity: item.quantity - 1 };
        } else {
          return item;
        }
      }),
    );
  }
  function removeItem(productId: string) {
    setItems((currentItems) => currentItems.filter((item) => item.productId !== productId));
  }

  return (
    <CartContext.Provider value={{ items, addToCart, incrementItem, decrementItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}

export default CartProvider;
