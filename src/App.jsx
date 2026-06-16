import React from "react";
import { ShopProvider, useShop } from "./context/ShopContext";
import Chatbot from "./components/Chatbot";
import "./App.css";

function ShopApp() {
  const {
    medicines,
    cart,
    history,
    addToCart,
    updateCartQty,
    handlePurchase,
    cartTotal
  } = useShop();

  return (
    <div>
      {/* Clean & Simple Header */}
      <header className="shop-header">
        <h1> Medicine Shop</h1>
        <p>Browse medications, manage your cart, and review your purchases.</p>
      </header>

      {/* Main Grid */}
      <main className="shop-container">
        {/* Left Side: Medicine Catalog */}
        <section>
          <div className="card">
            <h2 className="card-title">Available Medications</h2>
            <div className="medicine-grid">
              {medicines.map((med) => {
                const cartItem = cart.find((item) => item.id === med.id);
                const inCartQty = cartItem ? cartItem.qty : 0;
                const availableToBuy = med.stock - inCartQty;

                return (
                  <div key={med.id} className="card med-card" style={{ marginBottom: 0 }}>
                    <div className="med-info">
                      <h3>{med.name}</h3>
                      <p className="med-desc">{med.description}</p>
                    </div>

                    <div>
                      <div className="med-meta">
                        <span className="price">₹{med.price.toFixed(2)}</span>
                        {med.stock === 0 ? (
                          <span className="stock out">Out of Stock</span>
                        ) : availableToBuy === 0 ? (
                          <span className="stock low">All units in Cart</span>
                        ) : (
                          <span className="stock ok">{med.stock} available</span>
                        )}
                      </div>

                      <button
                        className="btn btn-primary"
                        onClick={() => addToCart(med)}
                        disabled={availableToBuy <= 0}
                      >
                        {med.stock === 0 ? "Out of Stock" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Side: Cart and Purchase History */}
        <aside>
          {/* Shopping Cart Card */}
          <div className="card">
            <h2 className="card-title">Shopping Cart</h2>
            {cart.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "14px", textAlign: "center", padding: "10px 0" }}>
                Your cart is empty.
              </p>
            ) : (
              <div>
                <ul className="cart-list">
                  {cart.map((item) => (
                    <li key={item.id} className="cart-item">
                      <div>
                        <div style={{ fontWeight: "600" }}>{item.name}</div>
                        <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                          ₹{item.price.toFixed(2)} each
                        </div>
                      </div>

                      <div className="cart-qty-controls">
                        <button className="qty-btn" onClick={() => updateCartQty(item.id, -1)}>-</button>
                        <span>{item.qty}</span>
                        <button className="qty-btn" onClick={() => updateCartQty(item.id, 1)}>+</button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="cart-total">
                  <span>Total Amount:</span>
                  <span>₹{cartTotal}</span>
                </div>

                <button className="btn btn-primary" onClick={handlePurchase}>
                  Checkout & Buy
                </button>
              </div>
            )}
          </div>

          {/* Purchase History Card */}
          <div className="card">
            <h2 className="card-title">Purchase History</h2>
            {history.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "14px", textAlign: "center", padding: "10px 0" }}>
                No purchases made yet.
              </p>
            ) : (
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>at {item.time}</div>
                      </td>
                      <td>₹{item.price.toFixed(2)}</td>
                      <td>{item.qty}</td>
                      <td>₹{item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </aside>
      </main>

      {/* Floating Chatbot Assistant */}
      <Chatbot />
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <ShopApp />
    </ShopProvider>
  );
}
