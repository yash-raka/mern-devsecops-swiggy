/**
 * WHY: A sticky Bootstrap Navbar lets users navigate seamlessly across all 5 pages
 * (Home, Offers, Orders, and Cart) without losing their live cart count.
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
// Import the global cart hook so the Cart button updates automatically
import { useCart } from '../context/CartContext';
// Import the Swiggy logo from the local Photos folder
import logo from '../Photos/Logo.png';

function Navbar() {
  // Grab the total number of items currently in the cart from CartContext
  const { totalItems } = useCart();
  // Track the current URL path so we can highlight the active nav link
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    // Bootstrap classes: white background, light shadow, stays fixed at the top on scroll
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top px-4 py-2">
      <div className="container">
        {/* Left side: Swiggy logo and brand name in Swiggy's signature orange */}
        <Link
          className="navbar-brand d-flex align-items-center fw-bold"
          to="/"
          style={{ color: '#fc8019', fontSize: '1.35rem' }}
        >
          <img
            src={logo}
            alt="Swiggy Logo"
            height="40"
            className="me-2 rounded"
            style={{ backgroundColor: '#fc8019', padding: '4px' }}
          />
          <span>Swiggy</span>
        </Link>

        {/* Right side: Navigation links and live Cart button */}
        <div className="d-flex align-items-center gap-4">
          <Link
            to="/"
            className={`nav-link fw-semibold ${isActive('/') ? '' : 'text-dark'}`}
            style={{ color: isActive('/') ? '#fc8019' : undefined }}
          >
            Restaurants
          </Link>

          <Link
            to="/offers"
            className={`nav-link fw-semibold ${isActive('/offers') ? '' : 'text-dark'}`}
            style={{ color: isActive('/offers') ? '#fc8019' : undefined }}
          >
            Offers
          </Link>

          <Link
            to="/orders"
            className={`nav-link fw-semibold ${isActive('/orders') ? '' : 'text-dark'}`}
            style={{ color: isActive('/orders') ? '#fc8019' : undefined }}
          >
            Orders
          </Link>

          {/* Clicking Cart now navigates to the full Cart & Checkout page */}
          <Link
            to="/cart"
            className="btn fw-semibold text-white px-3 d-flex align-items-center gap-2"
            style={{ backgroundColor: '#fc8019' }}
          >
            <span>Cart</span>
            <span className="badge bg-white text-dark rounded-pill">{totalItems}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

// Export so App.js can import and display this Navbar on every page
export default Navbar;