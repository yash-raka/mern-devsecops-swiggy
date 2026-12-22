/**
 * WHY: CartPage handles the complete checkout flow — reviewing items, adjusting
 * quantities, applying promo codes, viewing the itemized bill (GST + delivery fee),
 * and submitting the final order to MongoDB via POST /api/orders.
 */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart, COUPONS } from '../context/CartContext';

// Uses REACT_APP_API_URL in Docker/Kubernetes, or falls back to local Express server
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function CartPage() {
  const navigate = useNavigate();

  const {
    cart,
    couponCode,
    couponEligible,
    subtotal,
    deliveryFee,
    tax,
    discount,
    total,
    incrementItem,
    decrementItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  // Promo code input state
  const [promoInput, setPromoInput] = useState(couponCode || '');
  const [promoFeedback, setPromoFeedback] = useState(null);

  // Delivery & payment form state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  // Order submission state
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Handle promo code form submission
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const result = applyCoupon(promoInput);
    setPromoFeedback(result);
  };

  // Submit the order to POST /api/orders in MongoDB
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setOrderError('');

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setOrderError('Please fill in your name, phone number, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          restaurantName: cart.restaurantName,
          items: cart.items,
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          paymentMethod,
          couponCode: couponEligible ? couponCode : '',
          subtotal,
          deliveryFee,
          tax,
          discount,
          total,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to place order.');
      }

      // Clear local cart and jump straight to the Orders tracking page
      clearCart();
      navigate('/orders', {
        state: { newOrderNumber: data.orderNumber },
      });
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Empty Cart State
  if (cart.items.length === 0) {
    return (
      <div className="container text-center py-5 my-4">
        <div className="bg-light rounded-4 p-5 shadow-sm mx-auto" style={{ maxWidth: '520px' }}>
          <h3 className="fw-bold mb-2">Your cart is empty</h3>
          <p className="text-muted mb-4">
            Looks like you haven&apos;t added any dishes yet. Explore top restaurants near you!
          </p>
          <Link
            to="/"
            className="btn text-white fw-semibold px-4 py-2"
            style={{ backgroundColor: '#fc8019' }}
          >
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  const activeCoupon = couponCode ? COUPONS[couponCode] : null;

  return (
    <div className="container my-4 pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h3 className="fw-bold mb-0">Checkout</h3>
          <p className="text-muted small mb-0">
            Ordering from <strong>{cart.restaurantName}</strong>
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-danger fw-semibold"
          onClick={clearCart}
        >
          Clear Cart
        </button>
      </div>

      <div className="row g-4">
        {/* Left Column: Delivery Details + Payment Method */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Delivery Details</h5>

              {orderError && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {orderError}
                </div>
              )}

              <form id="checkout-form" onSubmit={handlePlaceOrder}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Yash Raka"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="e.g., 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small">Delivery Address</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Flat / House No., Street, Landmark, City"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>

                {/* Payment Method Selector */}
                <h6 className="fw-bold mb-2">Payment Method</h6>
                <div className="d-flex flex-wrap gap-3">
                  {['UPI', 'Card', 'Cash on Delivery'].map((method) => (
                    <div className="form-check" key={method}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="paymentMethod"
                        id={`pay-${method}`}
                        value={method}
                        checked={paymentMethod === method}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label className="form-check-label fw-semibold small" htmlFor={`pay-${method}`}>
                        {method}
                      </label>
                    </div>
                  ))}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right Column: Cart Items, Promo Code & Bill Breakdown */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">{cart.restaurantName}</h5>
                {cart.restaurantId && (
                  <Link
                    to={`/restaurant/${cart.restaurantId}`}
                    className="small text-decoration-none fw-semibold"
                    style={{ color: '#fc8019' }}
                  >
                    + Add more
                  </Link>
                )}
              </div>

              {/* Cart Items List */}
              <div className="list-group list-group-flush mb-3">
                {cart.items.map((item) => (
                  <div
                    key={item.itemId}
                    className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center gap-2"
                  >
                    <div>
                      <span className="me-1" style={{ fontSize: '0.8rem' }}>
                        {item.isVeg ? '🟢' : '🔴'}
                      </span>
                      <span className="fw-semibold small">{item.name}</span>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                        ₹{item.price} × {item.quantity} = <strong>₹{item.price * item.quantity}</strong>
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="btn-group btn-group-sm" role="group">
                      <button
                        type="button"
                        className="btn btn-outline-success fw-bold"
                        onClick={() => decrementItem(item.itemId)}
                      >
                        −
                      </button>
                      <span className="btn btn-outline-success disabled fw-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline-success fw-bold"
                        onClick={() => incrementItem(item.itemId)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code Box */}
              <form onSubmit={handleApplyCoupon} className="mb-3">
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control text-uppercase"
                    placeholder="Promo code (SWIGGY50, FLAT100)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn text-white fw-semibold"
                    style={{ backgroundColor: '#fc8019' }}
                  >
                    Apply
                  </button>
                </div>

                {/* Coupon Status / Eligibility Notice */}
                {promoFeedback && (
                  <div
                    className={`small mt-1 ${
                      promoFeedback.ok ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {promoFeedback.message}
                  </div>
                )}

                {activeCoupon && (
                  <div className="d-flex justify-content-between align-items-center bg-light rounded px-2 py-1 mt-2 small">
                    <span>
                      🏷 <strong>{activeCoupon.code}</strong>{' '}
                      {couponEligible ? (
                        <span className="text-success fw-semibold">(Applied)</span>
                      ) : (
                        <span className="text-danger">
                          (Add ₹{activeCoupon.minOrder - subtotal} more)
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-danger p-0 text-decoration-none"
                      onClick={() => {
                        removeCoupon();
                        setPromoInput('');
                        setPromoFeedback(null);
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="mt-1">
                  <Link to="/offers" className="small text-decoration-none text-muted">
                    View all available coupons →
                  </Link>
                </div>
              </form>

              <hr />

              {/* Bill Details */}
              <h6 className="fw-bold mb-2">Bill Details</h6>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Item Total</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Delivery Fee</span>
                <span>{deliveryFee === 0 ? <strong className="text-success">FREE</strong> : `₹${deliveryFee}`}</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">GST &amp; Restaurant Charges (5%)</span>
                <span>₹{tax}</span>
              </div>
              {discount > 0 && (
                <div className="d-flex justify-content-between small mb-1 text-success fw-semibold">
                  <span>Coupon Discount ({couponCode})</span>
                  <span>− ₹{discount}</span>
                </div>
              )}

              <hr />

              <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>To Pay</span>
                <span>₹{total}</span>
              </div>

              {/* Place Order Button (triggers #checkout-form) */}
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="btn btn-lg w-100 text-white fw-bold"
                style={{ backgroundColor: '#60b246' }}
              >
                {submitting ? 'Placing Order...' : `Place Order • ₹${total}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;