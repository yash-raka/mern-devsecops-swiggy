import React from 'react';
// Import the Swiggy logo from the local Photos folder
import logo from '../Photos/Logo.png';

// Navbar component receives 'cartCount' as a prop (input data from App.js)
function Navbar({ cartCount }) {
  return (
    // Bootstrap classes: white background, light shadow, stays fixed at the top on scroll
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top px-4 py-2">
      <div className="container-fluid">
        {/* Left side: Swiggy logo and brand name in Swiggy's signature orange */}
        <a className="navbar-brand d-flex align-items-center fw-bold" href="#home" style={{ color: '#fc8019' }}>
          <img src={logo} alt="Swiggy Logo" height="40" className="me-2" />
          Swiggy
        </a>

        {/* Right side: Navigation links and live Cart button */}
        <div className="d-flex align-items-center gap-4">
          <a href="#restaurants" className="nav-link fw-semibold text-dark">Restaurants</a>
          <a href="#offers" className="nav-link fw-semibold text-dark">Offers</a>
          <button className="btn fw-semibold text-white px-3" style={{ backgroundColor: '#fc8019' }}>
            Cart ({cartCount})
          </button>
        </div>
      </div>
    </nav>
  );
}

// Export so App.js can import and display this Navbar
export default Navbar;