import React from 'react';

// Receives a single 'restaurant' object and an 'onAddToCart' function as props
function RestaurantCard({ restaurant, onAddToCart }) {
  return (
    // Bootstrap responsive grid: 1 card/row on mobile, 2 on tablets, 4 on desktops
    <div className="col-12 col-sm-6 col-lg-3">
      <div className="card h-100 border-0 shadow-sm">
        {/* Restaurant image with fixed height so all cards stay aligned */}
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="card-img-top rounded-top"
          style={{ height: '180px', objectFit: 'cover' }}
        />

        {/* Card details */}
        <div className="card-body d-flex flex-column">
          <h5 className="card-title fw-bold mb-1">{restaurant.name}</h5>
          <p className="text-muted small mb-2">{restaurant.cuisine}</p>

          {/* Rating badge and delivery time */}
          <div className="d-flex justify-content-between align-items-center small mb-3">
            <span className="badge bg-success">★ {restaurant.rating}</span>
            <span className="text-muted">{restaurant.deliveryTime}</span>
            <span className="fw-semibold">₹{restaurant.priceForTwo} for two</span>
          </div>

          {/* mt-auto pushes the button to the bottom so all cards look uniform */}
          <button
            onClick={() => onAddToCart(restaurant)}
            className="btn btn-sm text-white fw-semibold mt-auto w-100"
            style={{ backgroundColor: '#fc8019' }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default RestaurantCard;
//Making a single reusable RestaurantCard lets us render 4 or 400 restaurants from our future 
//MongoDB database using the exact same template.