/**
 * WHY: OrdersPage fetches all saved orders from MongoDB (GET /api/orders) so
 * users can view their past receipts and track active deliveries. It also lets
 * you advance an order's status via PATCH /api/orders/:id/status to test
 * real-time backend updates.
 */
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Uses REACT_APP_API_URL in Docker/Kubernetes, or falls back to local Express server
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Ordered list of delivery stages matching backend/models/Order.js
const STATUS_STEPS = ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];

// Bootstrap badge colors for each order status
const STATUS_BADGE_CLASS = {
  Confirmed: 'bg-secondary',
  Preparing: 'bg-warning text-dark',
  'Out for Delivery': 'bg-info text-dark',
  Delivered: 'bg-success',
};

function OrdersPage() {
  const location = useLocation();
  // Shows a success banner if the user was just redirected from CartPage checkout
  const newOrderNumber = location.state?.newOrderNumber || '';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all orders from MongoDB when the page loads
  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_BASE}/api/orders`);
        if (!response.ok) {
          throw new Error('Failed to load your order history.');
        }
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Advance an order to the next delivery stage in MongoDB
  const handleAdvanceStatus = async (order) => {
    const currentIndex = STATUS_STEPS.indexOf(order.status);
    if (currentIndex === -1 || currentIndex >= STATUS_STEPS.length - 1) return;

    const nextStatus = STATUS_STEPS[currentIndex + 1];
    setUpdatingId(order._id);

    try {
      const response = await fetch(`${API_BASE}/api/orders/${order._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        throw new Error('Could not update order status.');
      }

      const updated = await response.json();
      // Update only the modified order in local state
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container my-4 pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h3 className="fw-bold mb-0">Your Orders</h3>
          <p className="text-muted small mb-0">
            Track live deliveries and view past receipts
          </p>
        </div>
        <Link
          to="/"
          className="btn btn-sm text-white fw-semibold px-3"
          style={{ backgroundColor: '#fc8019' }}
        >
          Order More Food
        </Link>
      </div>

      {/* Checkout Confirmation Banner */}
      {newOrderNumber && (
        <div className="alert alert-success shadow-sm mb-4" role="alert">
          <strong>Order Placed!</strong> Your order <strong>{newOrderNumber}</strong> is now being prepared.
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" style={{ color: '#fc8019' }}>
            <span className="visually-hidden">Loading orders...</span>
          </div>
          <p className="text-muted mt-2">Loading your order history...</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="alert alert-danger" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && orders.length === 0 && (
        <div className="text-center py-5 bg-light rounded-4 shadow-sm">
          <h5 className="fw-bold mb-2">No orders yet</h5>
          <p className="text-muted mb-3">
            Once you place an order from your cart, it will show up here.
          </p>
          <Link
            to="/"
            className="btn text-white fw-semibold px-4"
            style={{ backgroundColor: '#fc8019' }}
          >
            Explore Restaurants
          </Link>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && orders.length > 0 && (
        <div className="d-flex flex-column gap-4">
          {orders.map((order) => {
            const isDelivered = order.status === 'Delivered';
            const currentStepIndex = STATUS_STEPS.indexOf(order.status);
            const progressPercent = Math.round(
              ((currentStepIndex + 1) / STATUS_STEPS.length) * 100
            );

            return (
              <div key={order._id} className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  {/* Top Row: Restaurant Name, Order Number & Status Badge */}
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                    <div>
                      <h5 className="fw-bold mb-1">{order.restaurantName}</h5>
                      <div className="text-muted small">
                        Order <strong>{order.orderNumber}</strong> •{' '}
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>

                    <span
                      className={`badge px-3 py-2 fs-6 ${
                        STATUS_BADGE_CLASS[order.status] || 'bg-secondary'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Delivery Progress Bar */}
                  <div className="mb-3">
                    <div className="progress" style={{ height: '8px' }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${progressPercent}%`,
                          backgroundColor: isDelivered ? '#198754' : '#fc8019',
                        }}
                        aria-valuenow={progressPercent}
                        aria-valuemin="0"
                        aria-valuemax="100"
                      />
                    </div>
                    <div className="d-flex justify-content-between text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                      {STATUS_STEPS.map((step) => (
                        <span
                          key={step}
                          className={order.status === step ? 'fw-bold text-dark' : ''}
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Ordered Items */}
                  <div className="bg-light rounded-3 p-3 mb-3">
                    {order.items.map((item, idx) => (
                      <div
                        key={item.itemId || idx}
                        className="d-flex justify-content-between small mb-1"
                      >
                        <span>
                          {item.isVeg ? '🟢' : '🔴'} {item.name} × {item.quantity}
                        </span>
                        <span className="fw-semibold">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Footer Row: Delivery Info, Total Paid & Demo Status Button */}
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 pt-2 border-top">
                    <div className="small text-muted">
                      <div>
                        <strong>Deliver to:</strong> {order.customerName} ({order.phone}) — {order.address}
                      </div>
                      <div>
                        <strong>Payment:</strong> {order.paymentMethod}
                        {order.couponCode && (
                          <span className="ms-2 text-success fw-semibold">
                            • Coupon: {order.couponCode}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <div className="text-end">
                        <div className="text-muted small">Total Paid</div>
                        <div className="fw-bold fs-5">₹{order.total}</div>
                      </div>

                      {!isDelivered && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark fw-semibold"
                          disabled={updatingId === order._id}
                          onClick={() => handleAdvanceStatus(order)}
                        >
                          {updatingId === order._id ? 'Updating...' : 'Advance Status →'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default OrdersPage;