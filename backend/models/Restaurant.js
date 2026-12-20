/**
 * WHY: A Mongoose Schema acts as a strict blueprint for our MongoDB database.
 * It ensures every restaurant saved in the database has the exact fields and
 * data types our React frontend expects, preventing broken UI or bad data.
 */
const mongoose = require('mongoose');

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
      required: true,
    },
    rating: {
      type: Number,
      default: 4.0,   // Default rating if none is provided
      min: 1,
      max: 5,
    },
    deliveryTime: {
      type: String,
      required: true,
    },
    priceForTwo: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
  },
  {
    // Automatically adds 'createdAt' and 'updatedAt' timestamps to every record
    timestamps: true,
  }
);

// Export the model so our API routes can create, read, update, and delete restaurants
module.exports = mongoose.model('Restaurant', restaurantSchema);
