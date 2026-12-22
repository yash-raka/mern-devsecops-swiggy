/**
 * WHY: Separating API routes into their own folder keeps server.js clean and modular.
 * This file defines the exact URLs (endpoints) our React frontend will call to
 * fetch, search, filter, or add restaurants in MongoDB.
 */
const express = require('express');
const router = express.Router();
// Import the Restaurant blueprint
const Restaurant = require('../models/Restaurant');

/**
 * GET /api/restaurants — Fetch restaurants from MongoDB
 * Supports optional query params:
 *   - search:    Matches restaurant name, cuisine, location, or any dish name
 *   - cuisine:   Filters by cuisine string (ignored if "All")
 *   - veg:       Pass "true" to return only Pure Veg restaurants
 *   - minRating: Returns restaurants with rating >= minRating
 *   - sort:      "rating" | "priceLow" | "priceHigh" (defaults to featured + rating)
 */
router.get('/', async (req, res) => {
  try {
    const { search, cuisine, veg, minRating, sort } = req.query;
    const filter = {};

    // Case-insensitive search across restaurant details and nested menu items
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { name: regex },
        { cuisine: regex },
        { location: regex },
        { 'menu.name': regex },
      ];
    }

    // Filter by a specific cuisine chip (e.g. "Biryani", "Pizzas")
    if (cuisine && cuisine !== 'All') {
      filter.cuisine = new RegExp(cuisine, 'i');
    }

    // Toggle for Pure Veg restaurants only
    if (veg === 'true') {
      filter.isVeg = true;
    }

    // Filter by minimum star rating (e.g. 4.0+ or 4.5+)
    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }

    // Build the query with the active filters
    let query = Restaurant.find(filter);

    // Apply user-selected sorting using your schema's priceForTwo field
    if (sort === 'rating') {
      query = query.sort({ rating: -1 });
    } else if (sort === 'priceLow') {
      query = query.sort({ priceForTwo: 1 });
    } else if (sort === 'priceHigh') {
      query = query.sort({ priceForTwo: -1 });
    } else {
      // Default order: featured restaurants first, then highest rated
      query = query.sort({ featured: -1, rating: -1 });
    }

    const restaurants = await query;
    // Send the list back to the frontend as JSON with status 200 (OK)
    res.status(200).json(restaurants);
  } catch (error) {
    // If anything goes wrong (like a DB disconnect), return status 500 (Server Error)
    res.status(500).json({ message: 'Failed to fetch restaurants', error: error.message });
  }
});

// GET /api/restaurants/:id — Fetch a single restaurant and its full menu
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    // If no document matches that ID, return status 404 (Not Found)
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.status(200).json(restaurant);
  } catch (error) {
    // Status 400 (Bad Request) if :id is not a valid MongoDB ObjectId
    res.status(400).json({ message: 'Invalid restaurant ID', error: error.message });
  }
});

// POST /api/restaurants — Add a new restaurant to MongoDB
router.post('/', async (req, res) => {
  try {
    // Create a new restaurant using the data sent in the request body
    const newRestaurant = new Restaurant(req.body);
    // Save it permanently to MongoDB
    const savedRestaurant = await newRestaurant.save();
    // Return status 201 (Created) along with the saved restaurant
    res.status(201).json(savedRestaurant);
  } catch (error) {
    // Status 400 (Bad Request) if required fields are missing or invalid
    res.status(400).json({ message: 'Failed to create restaurant', error: error.message });
  }
});

// Export the router so server.js can connect it to our Express app
module.exports = router;