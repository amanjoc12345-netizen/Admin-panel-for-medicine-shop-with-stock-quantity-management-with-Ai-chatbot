import React, { createContext, useContext, useState } from "react";
import { initialMedicines } from "../data/initialMedicines";

const ShopContext = createContext();

export function ShopProvider({ children }) {
  const [medicines, setMedicines] = useState(initialMedicines);
  const [cart, setCart] = useState([]);
  const [history, setHistory] = useState([]);

  // Add a product to the cart
  const addToCart = (med) => {
    const existingCartItem = cart.find((item) => item.id === med.id);
    const currentCartQty = existingCartItem ? existingCartItem.qty : 0;

    if (currentCartQty + 1 > med.stock) {
      alert(`Sorry, only ${med.stock} units of ${med.name} are available.`);
      return;
    }

    if (existingCartItem) {
      setCart(
        cart.map((item) =>
          item.id === med.id ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      setCart([...cart, { id: med.id, name: med.name, price: med.price, qty: 1 }]);
    }
  };

  // Modify quantity of a cart item
  const updateCartQty = (medId, delta) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;

    setCart(
      cart
        .map((item) => {
          if (item.id === medId) {
            const targetQty = item.qty + delta;
            
            if (delta > 0 && targetQty > med.stock) {
              alert(`Sorry, only ${med.stock} units of ${med.name} are available.`);
              return item;
            }

            return { ...item, qty: targetQty };
          }
          return item;
        })
        .filter((item) => item.qty > 0)
    );
  };

  // Checkout and purchase items
  const handlePurchase = () => {
    if (cart.length === 0) return;

    const updatedMedicines = medicines.map((med) => {
      const cartItem = cart.find((item) => item.id === med.id);
      if (cartItem) {
        return {
          ...med,
          stock: Math.max(0, med.stock - cartItem.qty)
        };
      }
      return med;
    });

    setMedicines(updatedMedicines);

    const purchaseTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newHistoryItems = cart.map((cartItem) => ({
      id: "hist-" + Date.now() + Math.random(),
      name: cartItem.name,
      price: cartItem.price,
      qty: cartItem.qty,
      total: cartItem.price * cartItem.qty,
      time: purchaseTime
    }));

    setHistory((prevHistory) => [...newHistoryItems, ...prevHistory]);
    setCart([]);
    alert("Purchase successful! Thank you for your order.");
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2);

  return (
    <ShopContext.Provider
      value={{
        medicines,
        cart,
        history,
        addToCart,
        updateCartQty,
        handlePurchase,
        cartTotal
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
}
