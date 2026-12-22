/**
 * WHY: OffersPage showcases all active promo codes from CartContext in one
 * dedicated screen. Users can apply a coupon with a single click instead of
 * memorizing codes, and it automatically carries over to CartPage.
 */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart, COUPONS } from '../context/CartContext';

function OffersPage() {
  const navigate = useNavigate();
  const { couponCode, applyCoupon, totalItems } = useCart();
  const [appliedNotice, setAppliedNotice] = useState('');

  // Apply the selected coupon and optionally redirect to Cart if items exist
  const handleSelectCoupon = (code) => {
    const result = applyCoupon(code);
    if (result.ok) {
      setAppliedNotice(`Coupon ${code} is now active on your cart!`);
      if (totalItems > 0) {
        navigate('/cart');
      }
    }
  };

  const couponList = Object.values(COUPONS);

  return (
    <div className="container my-4 pb-5">
      {/* Page Header */}
      <div
        className="rounded-4 p-4 p-md-5 text-white mb-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #fc8019 0%, #e05a00 100%)' }}
      >
        <h2 className="fw-bold mb-2">Exclusive Offers &amp; Coupons</h2>
        <p className="mb-0 opacity-75">
          Tap any coupon below to apply it instantly to your cart at checkout.
        </p>
      </div>

      {/* Confirmation Banner (shown when cart is empty so user knows coupon is saved) */}
      {appliedNotice && (
        <div className="alert alert-success d-flex justify-content-between align-items-center shadow-sm mb-4">
          <span>{appliedNotice}</span>
          <Link to="/" className="btn btn-sm btn-success fw-semibold">
            Browse Restaurants →
          </Link>
        </div>
      )}

      {/* Coupon Cards Grid */}
      <div className="row row-cols-1 row-cols-md-3 g-4">
        {couponList.map((coupon) => {
          const isActive = couponCode === coupon.code;

          return (
            <div className="col" key={coupon.code}>
              <div
                className={`card h-100 shadow-sm ${
                  isActive ? 'border-success border-2' : 'border-0'
                }`}
              >
                <div className="card-body d-flex flex-column p-4">
                  {/* Coupon Code Badge */}
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span
                      className="badge px-3 py-2 fs-6 fw-bold"
                      style={{
                        backgroundColor: '#fff4eb',
                        color: '#fc8019',
                        border: '1px dashed #fc8019',
                      }}
                    >
                      {coupon.code}
                    </span>
                    {isActive && (
                      <span className="badge bg-success">Active</span>
                    )}
                  </div>

                  {/* Offer Title & Description */}
                  <h5 className="fw-bold mb-1">{coupon.title}</h5>
                  <p className="text-muted small mb-3">{coupon.description}</p>

                  {/* Minimum Order Info & Apply Button */}
                  <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                    <span className="text-muted small">
                      Min. order: <strong>₹{coupon.minOrder}</strong>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleSelectCoupon(coupon.code)}
                      className={`btn btn-sm fw-bold px-3 ${
                        isActive ? 'btn-success' : 'text-white'
                      }`}
                      style={!isActive ? { backgroundColor: '#fc8019' } : {}}
                    >
                      {isActive
                        ? totalItems > 0
                          ? 'Go to Cart'
                          : 'Applied'
                        : 'Apply Coupon'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OffersPage;