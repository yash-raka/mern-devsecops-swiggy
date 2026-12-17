// WHY: Separating the footer into its own component keeps App.js clean
// and lets us reuse the exact same footer across multiple pages later.
 
import React from 'react';

function Footer() {
  // Dynamically gets the current year so you never have to manually update the copyright
  const currentYear = new Date().getFullYear();

  return (
    // Dark background with light text and top margin to separate from restaurant cards
    <footer className="bg-dark text-light py-4 mt-5">
      <div className="container text-center">
        <h5 className="fw-bold mb-2" style={{ color: '#fc8019' }}>Swiggy Clone</h5>
        <p className="text-secondary small mb-2">
          Full-Stack DevSecOps Project — React, Node.js, MongoDB, Docker & Kubernetes
        </p>
        <p className="text-secondary small mb-0">
          © {currentYear} Swiggy Clone. Built for learning and demonstration.
        </p>
      </div>
    </footer>
  );
}

export default Footer;