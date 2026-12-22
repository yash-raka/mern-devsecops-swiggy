/**
 * WHY: HomePage is the main discovery screen where users browse restaurants,
 * search by dish or restaurant name, and apply filters (Pure Veg, Ratings, Cuisine,
 * and Sort). Every filter sends query params directly to GET /api/restaurants
 * so MongoDB handles the filtering cleanly.
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// Reuse your existing Banner component at the top of the Home page
import Banner from '../Components/Banner';

// Uses REACT_APP_API_URL in Docker/Kubernetes, or falls back to local Express server
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Quick-filter cuisine chips shown above the restaurant grid
const CUISINES = [
  'All',
  'Biryani',
  'Pizzas',
  'Burgers',
  'North Indian',
  'South Indian',
  'Chinese',
  'Desserts',
];

function HomePage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter & search states
  const [search, setSearch] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('');

  // Re-fetch restaurants whenever any filter or search term changes
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      setError('');

      try {
        // Build query string dynamically from active filters
        const params = new URLSearchParams();
        if (search.trim()) params.append('search', search.trim());
        if (selectedCuisine !== 'All') params.append('cuisine', selectedCuisine);
        if (vegOnly) params.append('veg', 'true');
        if (minRating) params.append('minRating', minRating);
        if (sortBy) params.append('sort', sortBy);

        const response = await fetch(`${API_BASE}/api/restaurants?${params.toString()}`);
        if (!response.ok) {
          throw new Error('Failed to load restaurants from the server.');
        }

        const data = await response.json();
        setRestaurants(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Slight debounce (250ms) so typing in the search bar doesn't fire a request on every keystroke
    const timer = setTimeout(fetchRestaurants, 250);
    return () => clearTimeout(timer);
  }, [search, selectedCuisine, vegOnly, minRating, sortBy]);

  // Reset all filters back to default
  const resetFilters = () => {
    setSearch('');
    setSelectedCuisine('All');
    setVegOnly(false);
    setMinRating('');
    setSortBy('');
  };

  return (
    <div>
      {/* Hero Banner from your existing Components folder */}
      <Banner />

      <div className="container my-4">
        {/* Search Bar + Sort Dropdown */}
        <div className="row g-3 align-items-center mb-3">
          <div className="col-md-8">
            <div className="input-group input-group-lg shadow-sm">
              <span className="input-group-text bg-white border-end-0 text-muted">
                🔍
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search for restaurants, cuisines, or dishes (e.g., Biryani, Pizza, Dosa)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setSearch('')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="col-md-4">
            <select
              className="form-select form-select-lg shadow-sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort restaurants"
            >
              <option value="">Sort by: Relevance</option>
              <option value="rating">Rating: High to Low</option>
              <option value="priceLow">Price for Two: Low to High</option>
              <option value="priceHigh">Price for Two: High to Low</option>
            </select>
          </div>
        </div>

        {/* Cuisine Filter Chips + Quick Toggle Pills */}
        <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
          {CUISINES.map((cuisine) => {
            const active = selectedCuisine === cuisine;
            return (
              <button
                key={cuisine}
                type="button"
                onClick={() => setSelectedCuisine(cuisine)}
                className={`btn btn-sm rounded-pill fw-semibold px-3 ${
                  active ? 'text-white' : 'btn-outline-secondary'
                }`}
                style={active ? { backgroundColor: '#fc8019', borderColor: '#fc8019' } : {}}
              >
                {cuisine}
              </button>
            );
          })}

          <span className="text-muted mx-1">|</span>

          {/* Pure Veg Toggle */}
          <button
            type="button"
            onClick={() => setVegOnly((prev) => !prev)}
            className={`btn btn-sm rounded-pill fw-semibold px-3 ${
              vegOnly ? 'btn-success text-white' : 'btn-outline-success'
            }`}
          >
            🟢 Pure Veg
          </button>

          {/* Top Rated Toggle (4.5+) */}
          <button
            type="button"
            onClick={() => setMinRating((prev) => (prev === '4.5' ? '' : '4.5'))}
            className={`btn btn-sm rounded-pill fw-semibold px-3 ${
              minRating === '4.5' ? 'btn-dark text-white' : 'btn-outline-dark'
            }`}
          >
            ★ Ratings 4.5+
          </button>
        </div>

        {/* Section Heading & Count */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">
            Top Restaurants Near You{' '}
            {!loading && (
              <span className="text-muted fs-6 fw-normal">
                ({restaurants.length} found)
              </span>
            )}
          </h4>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-5">
            <div
              className="spinner-border"
              role="status"
              style={{ color: '#fc8019' }}
            >
              <span className="visually-hidden">Loading restaurants...</span>
            </div>
            <p className="text-muted mt-2">Fetching delicious options...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="alert alert-danger" role="alert">
            <strong>Oops!</strong> {error} Make sure the backend server is running on port 5000.
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && restaurants.length === 0 && (
          <div className="text-center py-5 bg-light rounded-3">
            <h5 className="fw-bold">No restaurants match your filters</h5>
            <p className="text-muted">Try clearing your search or switching cuisines.</p>
            <button
              className="btn text-white fw-semibold px-4"
              style={{ backgroundColor: '#fc8019' }}
              onClick={resetFilters}
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Responsive Restaurant Card Grid */}
        {!loading && !error && restaurants.length > 0 && (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
            {restaurants.map((restaurant) => (
              <div className="col" key={restaurant._id}>
                {/* Clicking the entire card navigates to that restaurant's menu page */}
                <Link
                  to={`/restaurant/${restaurant._id}`}
                  className="text-decoration-none text-dark"
                >
                  <div className="card h-100 border-0 shadow-sm overflow-hidden">
                    {/* Restaurant Image + Promo Offer Overlay */}
                    <div className="position-relative">
                      <img
                        src={restaurant.image}
                        alt={restaurant.name}
                        className="card-img-top"
                        style={{ height: '185px', objectFit: 'cover' }}
                      />
                      {restaurant.offer && (
                        <span
                          className="position-absolute bottom-0 start-0 m-2 badge fw-bold px-2 py-1"
                          style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.78)',
                            fontSize: '0.75rem',
                          }}
                        >
                          {restaurant.offer}
                        </span>
                      )}
                      {restaurant.isVeg && (
                        <span className="position-absolute top-0 end-0 m-2 badge bg-success">
                          Pure Veg
                        </span>
                      )}
                    </div>

                    {/* Restaurant Metadata */}
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <h6 className="card-title fw-bold mb-0 text-truncate">
                          {restaurant.name}
                        </h6>
                        <span className="badge bg-success ms-2">
                          ★ {restaurant.rating}
                        </span>
                      </div>

                      <p className="card-text text-muted small mb-1 text-truncate">
                        {restaurant.cuisine}
                      </p>

                      <p className="card-text text-muted small mb-2">
                        📍 {restaurant.location || 'Indore'}
                      </p>

                      {/* Footer Row: Delivery Time & Price for Two */}
                      <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center small fw-semibold text-secondary">
                        <span>⏱ {restaurant.deliveryTime}</span>
                        <span>₹{restaurant.priceForTwo} for two</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;