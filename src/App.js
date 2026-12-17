// WHY: App.js is the root component that connects all UI blocks (Navbar, Banner,
// RestaurantCard, Footer) and manages shared state like the cart count and search filter.
// Right now it uses sample restaurant data; in Phase 2, we will fetch this live from MongoDB.
 
import React, { useState } from 'react';
import Navbar from './Components/Navbar';
import Banner from './Components/Banner';
import RestaurantCard from './Components/RestaurantCard';
import Footer from './Components/Footer';

// Temporary sample data (will be replaced by our Node.js + MongoDB API in Phase 2)
const sampleRestaurants = [
  {
    id: 1,
    name: 'Biryani Blues',
    cuisine: 'Hyderabadi, Biryani, Mughlai',
    rating: 4.5,
    deliveryTime: '30 mins',
    priceForTwo: 400,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500',
  },
  {
    id: 2,
    name: 'Pizza Oven',
    cuisine: 'Italian, Pizzas, Pastas',
    rating: 4.3,
    deliveryTime: '25 mins',
    priceForTwo: 500,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
  },
  {
    id: 3,
    name: 'Burger Junction',
    cuisine: 'American, Burgers, Fast Food',
    rating: 4.2,
    deliveryTime: '20 mins',
    priceForTwo: 350,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
  },
  {
    id: 4,
    name: 'Punjabi Tandoor',
    cuisine: 'North Indian, Tandoor, Kebabs',
    rating: 4.6,
    deliveryTime: '35 mins',
    priceForTwo: 450,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500',
  },
];

function App() {
  // useState tracks dynamic values that change over time (cart count and search text)
  const [cartCount, setCartCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Increments the cart count whenever a user clicks "Add to Cart"
  const handleAddToCart = () => {
    setCartCount((prevCount) => prevCount + 1);
  };

  // Filters restaurants live as the user types in the search bar
  const filteredRestaurants = sampleRestaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="home" className="d-flex flex-column min-vh-100">
      {/* Top navigation bar with live cart count */}
      <Navbar cartCount={cartCount} />

      {/* Promotional offer banners */}
      <Banner />

      {/* Main restaurant listing section */}
      <main id="restaurants" className="container my-5 flex-grow-1">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
          <h2 className="fw-bold mb-0">Top Restaurants Near You</h2>
          {/* Live search input */}
          <input
            type="text"
            className="form-control"
            style={{ maxWidth: '300px' }}
            placeholder="Search restaurants or cuisines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Render filtered restaurants using our reusable RestaurantCard component */}
        <div className="row g-4">
          {filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                onAddToCart={handleAddToCart}
              />
            ))
          ) : (
            <p className="text-muted">No restaurants match your search.</p>
          )}
        </div>
      </main>

      {/* Bottom footer */}
      <Footer />
    </div>
  );
}

export default App;



// The Main Hub: App.js combines all your separate LEGO blocks (Navbar, Banner, RestaurantCard, Footer) into
// one complete page.
// sampleRestaurants: A temporary list of 4 restaurants so we can test the UI now. In Phase 2, we will 
// replace this with live data from MongoDB.
// useState (React's memory):
// cartCount remembers how many items are in the cart (starts at 0).
// searchTerm remembers whatever you type in the search bar.
// handleAddToCart: Adds 1 to cartCount every time a user clicks "Add to Cart" on any card, which immediately
//  updates the Navbar.
// filteredRestaurants: Checks your restaurant list in real time and only shows restaurants whose name or
// cuisine matches what you typed in the search bar.
// The return (...) layout: Displays the page top-to-bottom: Navbar → Banner → Search bar + Restaurant cards
// (using .map() to loop through them) → Footer.