/**
 * WHY: Separating API routes into their own folder keeps server.js clean and modular.
 * This file defines the exact URLs (endpoints) our React frontend will call to
 * fetch restaurants from MongoDB or add new ones.
 */
const express = require('express');
const router = express.Router();
// Import the Restaurant blueprint we created in Step 2
const Restaurant = require('../models/Restaurant');

// GET /api/restaurants — Fetch all restaurants from MongoDB
router.get('/', async (req, res) => {
  try {
    // .find() grabs every restaurant document stored in the database
    const restaurants = await Restaurant.find();
    // Send the list back to the frontend as JSON with status 200 (OK)
    res.status(200).json(restaurants);
  } catch (error) {
    // If anything goes wrong (like a DB disconnect), return status 500 (Server Error)
    res.status(500).json({ message: 'Failed to fetch restaurants', error: error.message });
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