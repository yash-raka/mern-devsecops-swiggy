/**
 * WHY: A seed script automatically populates an empty database with initial sample data.
 * Instead of manually typing restaurants into MongoDB Atlas every time we reset or deploy
 * to a new environment (like Docker/Kubernetes), we can run this one script to load them instantly.
 */
const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./models/Restaurant');

const initialRestaurants = [
  {
    name: 'Biryani Blues',
    cuisine: 'Hyderabadi, Biryani, Mughlai',
    rating: 4.5,
    deliveryTime: '30 mins',
    priceForTwo: 400,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500',
  },
  {
    name: 'Pizza Oven',
    cuisine: 'Italian, Pizzas, Pastas',
    rating: 4.3,
    deliveryTime: '25 mins',
    priceForTwo: 500,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
  },
  {
    name: 'Burger Junction',
    cuisine: 'American, Burgers, Fast Food',
    rating: 4.2,
    deliveryTime: '20 mins',
    priceForTwo: 350,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
  },
  {
    name: 'Punjabi Tandoor',
    cuisine: 'North Indian, Tandoor, Kebabs',
    rating: 4.6,
    deliveryTime: '35 mins',
    priceForTwo: 450,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500',
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing restaurants first so running the script twice won't create duplicates
    await Restaurant.deleteMany({});
    // Insert all 4 restaurants in one batch
    await Restaurant.insertMany(initialRestaurants);

    console.log('Database seeded with 4 restaurants!');
    process.exit(0); // Exit cleanly when done
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();