/**
 * WHY: A Mongoose Schema acts as a strict blueprint for our MongoDB database.
 * It ensures every restaurant (and every dish inside its menu) saved in the
 * database has the exact fields and data types our React frontend expects,
 * preventing broken UI or bad data.
 */
const mongoose = require('mongoose');

// Define the structure of an individual menu item inside a restaurant
const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true, // Every dish must have a name
    trim: true,
  },
  category: {
    type: String,
    default: 'Recommended', // Used to group items on the Restaurant Menu page
  },
  price: {
    type: Number,
    required: true, // Price in INR
    min: 1,
  },
  description: {
    type: String,
    default: '',    // Short description shown under the dish name
  },
  isVeg: {
    type: Boolean,
    default: true,  // Controls the green (veg) / red (non-veg) indicator icon
  },
  rating: {
    type: Number,
    default: 4.2,
    min: 1,
    max: 5,
  },
  bestseller: {
    type: Boolean,
    default: false, // Shows a "Bestseller" badge on popular dishes
  },
});

// Define the structure (blueprint) of a Restaurant document in MongoDB
const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true, // Cannot save a restaurant without a name
      trim: true,     // Automatically removes accidental leading/trailing spaces
    },
    cuisine: {
      type: String,
      required: true, // Display string, e.g. "Biryani, Andhra, North Indian"
    },
    cuisines: {
      type: [String], // Array of tags used for clean filtering on the Home page
      default: [],
    },
    location: {
      type: String,
      default: 'Indore',
    },
    rating: {
      type: Number,
      default: 4.0,   // Default rating if none is provided
      min: 1,
      max: 5,
    },
    ratingCount: {
      type: String,
      default: '1K+', // Friendly count shown next to the star rating
    },
    deliveryTime: {
      type: String,
      required: true, // e.g. "25-30 mins"
    },
    priceForTwo: {
      type: Number,
      required: true, // Kept as priceForTwo to match your original schema
    },
    isVeg: {
      type: Boolean,
      default: false, // Powers the "Pure Veg" filter chip
    },
    offer: {
      type: String,
      default: '',    // Promo badge overlaid on the restaurant card image
    },
    image: {
      type: String,
      required: true,
    },
    featured: {
      type: Boolean,
      default: false, // Pushes top restaurants to the front of the listing
    },
    menu: {
      type: [menuItemSchema], // Embedded array of dishes for /restaurant/:id
      default: [],
    },
  },
  {
    // Automatically adds 'createdAt' and 'updatedAt' timestamps to every record
    timestamps: true,
  }
);

// Export the model so our API routes can create, read, update, and delete restaurants
module.exports = mongoose.model('Restaurant', restaurantSchema);