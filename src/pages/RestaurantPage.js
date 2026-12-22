/**
 * WHY: RestaurantPage displays the full details and categorized menu for a single
 * restaurant (/restaurant/:id). Users can filter dishes (Veg Only, search, category)
 * and add or adjust quantities directly in the global CartContext.
 */
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

// Uses REACT_APP_API_URL in Docker/Kubernetes, or falls back to local Express server
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function RestaurantPage() {
  // Read the :id parameter from the URL (e.g. /restaurant/65f...)
  const { id } = useParams();

  const {
    addToCart,
    incrementItem,
    decrementItem,
    getItemQuantity,
    totalItems,
    subtotal,
  } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Local menu filter states
  const [dishSearch, setDishSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Fetch the restaurant and its embedded menu when the page loads
  useEffect(() => {
    const fetchRestaurant = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_BASE}/api/restaurants/${id}`);
        if (!response.ok) {
          throw new Error('Could not find this restaurant.');
        }
        const data = await response.json();
        setRestaurant(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [id]);

  // Extract unique menu categories dynamically (e.g. Recommended, Starters, Mains)
  const categories = useMemo(() => {
    if (!restaurant || !restaurant.menu) return ['All'];
    const unique = Array.from(
      new Set(restaurant.menu.map((item) => item.category || 'Recommended'))
    );
    return ['All', ...unique];
  }, [restaurant]);

  // Filter menu items based on search text, Veg Only toggle, and active category
  const filteredMenu = useMemo(() => {
    if (!restaurant || !restaurant.menu) return [];
    return restaurant.menu.filter((item) => {
      const matchesSearch =
        !dishSearch.trim() ||
        item.name.toLowerCase().includes(dishSearch.toLowerCase()) ||
        (item.description &&
          item.description.toLowerCase().includes(dishSearch.toLowerCase()));
      const matchesVeg = !vegOnly || item.isVeg;
      const matchesCategory =
        selectedCategory === 'All' ||
        (item.category || 'Recommended') === selectedCategory;

      return matchesSearch && matchesVeg && matchesCategory;
    });
  }, [restaurant, dishSearch, vegOnly, selectedCategory]);

  // Group filtered items by category so the menu renders in clean sections
  const groupedMenu = useMemo(() => {
    return filteredMenu.reduce((groups, item) => {
      const cat = item.category || 'Recommended';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
      return groups;
    }, {});
  }, [filteredMenu]);

  // Loading State
  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border" role="status" style={{ color: '#fc8019' }}>
          <span className="visually-hidden">Loading menu...</span>
        </div>
        <p className="text-muted mt-2">Loading restaurant menu...</p>
      </div>
    );
  }

  // Error State
  if (error || !restaurant) {
    return (
      <div className="container my-5">
        <div className="alert alert-danger">
          <strong>Error:</strong> {error || 'Restaurant not found.'}
        </div>
        <Link to="/" className="btn btn-outline-dark">
          ← Back to Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="container my-4 pb-5">
      {/* Breadcrumb / Back Link */}
      <div className="mb-3">
        <Link to="/" className="text-decoration-none text-muted fw-semibold small">
          ← Back to all restaurants
        </Link>
      </div>

      {/* Restaurant Header Card */}
      <div className="card border-0 shadow-sm mb-4 overflow-hidden">
        <div className="row g-0 align-items-center">
          <div className="col-md-4">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="img-fluid w-100"
              style={{ height: '220px', objectFit: 'cover' }}
            />
          </div>
          <div className="col-md-8">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <div>
                  <h2 className="fw-bold mb-1">{restaurant.name}</h2>
                  <p className="text-muted mb-1">{restaurant.cuisine}</p>
                  <p className="text-muted small mb-2">
                    📍 {restaurant.location || 'Indore'}
                  </p>
                </div>

                {/* Rating Box */}
                <div className="border rounded-3 px-3 py-2 text-center bg-light">
                  <div className="fw-bold text-success fs-5">
                    ★ {restaurant.rating}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {restaurant.ratingCount || '1K+'} ratings
                  </div>
                </div>
              </div>

              <hr className="my-3" />

              {/* Delivery Time, Price for Two, and Promo Badges */}
              <div className="d-flex flex-wrap align-items-center gap-3 small fw-semibold">
                <span>⏱ {restaurant.deliveryTime}</span>
                <span>•</span>
                <span>₹{restaurant.priceForTwo} for two</span>
                {restaurant.isVeg && (
                  <span className="badge bg-success">🟢 Pure Veg</span>
                )}
                {restaurant.offer && (
                  <span
                    className="badge text-white px-2 py-1"
                    style={{ backgroundColor: '#fc8019' }}
                  >
                    🏷 {restaurant.offer}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Controls: Dish Search + Veg Only Toggle */}
      <div className="row g-3 align-items-center mb-3">
        <div className="col-md-8">
          <input
            type="text"
            className="form-control shadow-sm"
            placeholder={`Search dishes in ${restaurant.name}...`}
            value={dishSearch}
            onChange={(e) => setDishSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4 d-flex justify-content-md-end">
          <button
            type="button"
            onClick={() => setVegOnly((prev) => !prev)}
            className={`btn fw-semibold ${
              vegOnly ? 'btn-success text-white' : 'btn-outline-success'
            }`}
          >
            🟢 Veg Only
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`btn btn-sm rounded-pill fw-semibold px-3 ${
                active ? 'text-white' : 'btn-outline-secondary'
              }`}
              style={active ? { backgroundColor: '#fc8019', borderColor: '#fc8019' } : {}}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Menu Sections */}
      {Object.keys(groupedMenu).length === 0 ? (
        <div className="text-center py-5 bg-light rounded-3">
          <h5 className="fw-bold">No dishes match your filter</h5>
          <button
            className="btn btn-sm text-white fw-semibold mt-2"
            style={{ backgroundColor: '#fc8019' }}
            onClick={() => {
              setDishSearch('');
              setVegOnly(false);
              setSelectedCategory('All');
            }}
          >
            Show Full Menu
          </button>
        </div>
      ) : (
        Object.entries(groupedMenu).map(([categoryName, items]) => (
          <div key={categoryName} className="mb-4">
            <h5 className="fw-bold pb-2 border-bottom mb-3">
              {categoryName}{' '}
              <span className="text-muted fs-6 fw-normal">({items.length})</span>
            </h5>

            <div className="list-group shadow-sm">
              {items.map((item) => {
                const itemId = item._id || item.name;
                const qty = getItemQuantity(itemId);

                return (
                  <div
                    key={itemId}
                    className="list-group-item p-3 d-flex justify-content-between align-items-center gap-3"
                  >
                    {/* Dish Details */}
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        {/* Veg / Non-Veg Indicator */}
                        <span
                          title={item.isVeg ? 'Veg' : 'Non-Veg'}
                          style={{ fontSize: '0.85rem' }}
                        >
                          {item.isVeg ? '🟢' : '🔴'}
                        </span>
                        {item.bestseller && (
                          <span
                            className="badge text-white"
                            style={{ backgroundColor: '#fc8019', fontSize: '0.7rem' }}
                          >
                            ★ Bestseller
                          </span>
                        )}
                      </div>

                      <h6 className="fw-bold mb-1">{item.name}</h6>
                      <div className="fw-semibold text-dark mb-1">₹{item.price}</div>
                      {item.description && (
                        <p className="text-muted small mb-0">{item.description}</p>
                      )}
                    </div>

                    {/* Add / Quantity Controls */}
                    <div className="flex-shrink-0">
                      {qty === 0 ? (
                        <button
                          type="button"
                          className="btn btn-outline-success fw-bold px-4"
                          onClick={() => addToCart(restaurant, item)}
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="btn-group" role="group" aria-label="Quantity controls">
                          <button
                            type="button"
                            className="btn btn-success fw-bold"
                            onClick={() => decrementItem(itemId)}
                          >
                            −
                          </button>
                          <span className="btn btn-success disabled fw-bold px-3">
                            {qty}
                          </span>
                          <button
                            type="button"
                            className="btn btn-success fw-bold"
                            onClick={() => incrementItem(itemId)}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {/* Sticky Bottom Cart Bar (visible whenever cart has 1+ items) */}
      {totalItems > 0 && (
        <div
          className="fixed-bottom shadow-lg py-3 px-4 text-white"
          style={{ backgroundColor: '#60b246' }}
        >
          <div className="container d-flex justify-content-between align-items-center">
            <div className="fw-bold">
              {totalItems} {totalItems === 1 ? 'item' : 'items'} added | ₹{subtotal}
            </div>
            <Link to="/cart" className="btn btn-light fw-bold text-success px-4">
              View Cart →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default RestaurantPage;