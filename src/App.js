/**
 * WHY: App.js is the root component that connects global cart state (CartProvider),
 * client-side navigation (BrowserRouter), shared layout blocks (Navbar, Footer),
 * and all 5 pages of the Swiggy DevOps Platform.
 * Live API fetching (using REACT_APP_API_URL) now lives inside each dedicated page
 * so every route manages its own data cleanly.
 */
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// Global cart state shared across Navbar, RestaurantPage, CartPage, and OffersPage
import { CartProvider } from './context/CartContext';

// Shared layout components shown on every page
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';

// The 5 main application pages
import HomePage from './pages/HomePage';
import RestaurantPage from './pages/RestaurantPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import OffersPage from './pages/OffersPage';

function App() {
  return (
    // CartProvider makes cart items, totals, and coupons accessible to every page
    <CartProvider>
      {/* BrowserRouter enables multi-page URLs without full browser reloads */}
      <BrowserRouter>
        {/* Flex column keeps the Footer anchored to the bottom even on short pages */}
        <div id="home" className="d-flex flex-column min-vh-100 bg-light">
          {/* Persistent top navigation bar with live cart badge */}
          <Navbar />

          {/* Main content area that swaps pages based on the current URL */}
          <main className="flex-grow-1">
            <Routes>
              {/* Page 1: Home / Discovery (Banner, search, filters, restaurant grid) */}
              <Route path="/" element={<HomePage />} />

              {/* Page 2: Restaurant Menu (Full dishes list + Add / + / - controls) */}
              <Route path="/restaurant/:id" element={<RestaurantPage />} />

              {/* Page 3: Cart & Checkout (Quantity edits, coupons, bill, POST /api/orders) */}
              <Route path="/cart" element={<CartPage />} />

              {/* Page 4: Orders & Live Tracking (GET /api/orders + status progress bar) */}
              <Route path="/orders" element={<OrdersPage />} />

              {/* Page 5: Offers & Coupons (One-click coupon activation) */}
              <Route path="/offers" element={<OffersPage />} />
            </Routes>
          </main>

          {/* Persistent bottom footer */}
          <Footer />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;