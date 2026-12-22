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
    cuisines: ['Hyderabadi', 'Biryani', 'Mughlai'],
    location: 'Koramangala',
    rating: 4.5,
    ratingCount: '12K+',
    deliveryTime: '30 mins',
    priceForTwo: 400,
    isVeg: false,
    offer: '50% OFF UP TO ₹100',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80',
    featured: true,
    menu: [
      { name: 'Hyderabadi Chicken Dum Biryani', category: 'Recommended', price: 310, description: 'Slow-cooked basmati rice layered with spiced chicken and saffron.', isVeg: false, rating: 4.8, bestseller: true },
      { name: 'Paneer Dum Biryani', category: 'Recommended', price: 270, description: 'Fragrant rice cooked with marinated paneer cubes and mint.', isVeg: true, rating: 4.5, bestseller: true },
      { name: 'Chicken 65', category: 'Starters', price: 250, description: 'Crispy deep-fried chicken tossed in curry leaves and red chilli.', isVeg: false, rating: 4.6 },
      { name: 'Veg Galouti Kebab', category: 'Starters', price: 190, description: 'Melt-in-mouth spiced vegetable patties served with mint chutney.', isVeg: true, rating: 4.4 },
      { name: 'Mirchi Ka Salan', category: 'Sides', price: 90, description: 'Classic nutty and tangy Hyderabadi curry for biryani.', isVeg: true, rating: 4.5 },
      { name: 'Double Ka Meetha', category: 'Desserts', price: 110, description: 'Traditional Hyderabadi bread pudding with dry fruits.', isVeg: true, rating: 4.7 },
    ],
  },
  {
    name: 'Pizza Oven',
    cuisine: 'Italian, Pizzas, Pastas',
    cuisines: ['Italian', 'Pizzas', 'Pastas'],
    location: 'MG Road',
    rating: 4.3,
    ratingCount: '8K+',
    deliveryTime: '25 mins',
    priceForTwo: 500,
    isVeg: false,
    offer: 'ITEMS AT ₹179',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
    featured: true,
    menu: [
      { name: 'Margherita Cheese Pizza', category: 'Recommended', price: 249, description: 'Classic rich tomato sauce topped with 100% mozzarella.', isVeg: true, rating: 4.4, bestseller: true },
      { name: 'Farmhouse Supreme', category: 'Recommended', price: 399, description: 'Capsicum, onion, mushroom, sweet corn, and olives.', isVeg: true, rating: 4.5, bestseller: true },
      { name: 'Chicken Tikka Pizza', category: 'Pizzas', price: 449, description: 'Tandoori chicken tikka with red paprika and onion.', isVeg: false, rating: 4.6 },
      { name: 'Alfredo White Sauce Pasta', category: 'Pastas', price: 279, description: 'Penne tossed in creamy parmesan garlic sauce.', isVeg: true, rating: 4.5 },
      { name: 'Garlic Bread Stix', category: 'Sides', price: 129, description: 'Freshly baked soft breadsticks brushed with garlic butter.', isVeg: true, rating: 4.4 },
      { name: 'Choco Volcano Cake', category: 'Desserts', price: 119, description: 'Warm chocolate cake with molten fudge center.', isVeg: true, rating: 4.7 },
    ],
  },
  {
    name: 'Burger Junction',
    cuisine: 'American, Burgers, Fast Food',
    cuisines: ['American', 'Burgers', 'Fast Food'],
    location: 'New Palasia',
    rating: 4.2,
    ratingCount: '9K+',
    deliveryTime: '20 mins',
    priceForTwo: 350,
    isVeg: false,
    offer: '60% OFF UP TO ₹120',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
    featured: false,
    menu: [
      { name: 'Crispy Veg Burger', category: 'Recommended', price: 99, description: 'Signature crispy veg patty with creamy mayo and lettuce.', isVeg: true, rating: 4.4, bestseller: true },
      { name: 'Smoky Cheese Whopper', category: 'Burgers', price: 189, description: 'Flame-grilled patty stacked with cheddar and fresh veggies.', isVeg: true, rating: 4.5 },
      { name: 'BBQ Chicken Burger', category: 'Burgers', price: 219, description: 'Grilled chicken fillet drizzled with smoky barbecue sauce.', isVeg: false, rating: 4.6, bestseller: true },
      { name: 'Peri Peri Fries', category: 'Sides', price: 119, description: 'Crispy golden fries dusted with spicy peri-peri seasoning.', isVeg: true, rating: 4.3 },
      { name: 'Chocolate Thick Shake', category: 'Beverages', price: 139, description: 'Rich and creamy chocolate milkshake.', isVeg: true, rating: 4.4 },
    ],
  },
  {
    name: 'Punjabi Tandoor',
    cuisine: 'North Indian, Tandoor, Kebabs',
    cuisines: ['North Indian', 'Tandoor', 'Kebabs'],
    location: 'Saket Nagar',
    rating: 4.6,
    ratingCount: '15K+',
    deliveryTime: '35 mins',
    priceForTwo: 450,
    isVeg: false,
    offer: '40% OFF UP TO ₹80',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80',
    featured: true,
    menu: [
      { name: 'Butter Chicken', category: 'Recommended', price: 340, description: 'Charcoal-grilled chicken simmered in creamy tomato makhani gravy.', isVeg: false, rating: 4.8, bestseller: true },
      { name: 'Paneer Butter Masala', category: 'Recommended', price: 280, description: 'Cottage cheese cubes in rich cashew-tomato butter sauce.', isVeg: true, rating: 4.6, bestseller: true },
      { name: 'Dal Makhani', category: 'Mains', price: 240, description: 'Slow-cooked black lentils finished with cream and butter.', isVeg: true, rating: 4.7 },
      { name: 'Tandoori Chicken (Half)', category: 'Kebabs', price: 290, description: 'Classic clay-oven roasted chicken marinated in yogurt and spices.', isVeg: false, rating: 4.6 },
      { name: 'Garlic Naan', category: 'Breads', price: 65, description: 'Clay-oven flatbread topped with roasted garlic and butter.', isVeg: true, rating: 4.6 },
    ],
  },
  {
    name: "Haldiram's Sweets & Restaurant",
    cuisine: 'North Indian, Sweets, Chaat',
    cuisines: ['North Indian', 'Sweets', 'Chaat'],
    location: 'Vijay Nagar',
    rating: 4.5,
    ratingCount: '11K+',
    deliveryTime: '22 mins',
    priceForTwo: 350,
    isVeg: true, // Powers the Pure Veg filter chip
    offer: '₹75 OFF ABOVE ₹299',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80',
    featured: true,
    menu: [
      { name: 'Chole Bhature', category: 'Recommended', price: 160, description: 'Fluffy bhaturas served with tangy Punjabi chole and pickle.', isVeg: true, rating: 4.8, bestseller: true },
      { name: 'Raj Kachori', category: 'Chaat', price: 130, description: 'Crispy puri stuffed with sprouts, curd, chutneys, and sev.', isVeg: true, rating: 4.6, bestseller: true },
      { name: 'Deluxe Veg Thali', category: 'Mains', price: 290, description: 'Paneer butter masala, dal makhani, jeera rice, 2 naan, raita, sweet.', isVeg: true, rating: 4.7 },
      { name: 'Rasmalai (2 pcs)', category: 'Desserts', price: 110, description: 'Soft cottage cheese discs in saffron-infused milk.', isVeg: true, rating: 4.8 },
    ],
  },
  {
    name: 'Theobroma Bakery',
    cuisine: 'Bakery, Desserts, Beverages',
    cuisines: ['Bakery', 'Desserts', 'Beverages'],
    location: 'Sapna Sangeeta',
    rating: 4.7,
    ratingCount: '6K+',
    deliveryTime: '20 mins',
    priceForTwo: 400,
    isVeg: true,
    offer: '20% OFF',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80',
    featured: true,
    menu: [
      { name: 'Overload Chocolate Brownie', category: 'Recommended', price: 130, description: 'Fudgy dark chocolate brownie topped with ganache.', isVeg: true, rating: 4.9, bestseller: true },
      { name: 'Red Velvet Pastry', category: 'Desserts', price: 145, description: 'Soft crimson sponge layered with cream cheese frosting.', isVeg: true, rating: 4.7 },
      { name: 'Dutch Truffle Cake (500g)', category: 'Cakes', price: 595, description: 'Rich dark chocolate sponge coated in glossy truffle.', isVeg: true, rating: 4.8, bestseller: true },
      { name: 'Iced Hazelnut Latte', category: 'Beverages', price: 165, description: 'Espresso blended with chilled milk and hazelnut syrup.', isVeg: true, rating: 4.5 },
    ],
  },
  {
    name: 'Wok Express',
    cuisine: 'Chinese, Asian, Thai',
    cuisines: ['Chinese', 'Asian', 'Thai'],
    location: 'AB Road',
    rating: 4.4,
    ratingCount: '4K+',
    deliveryTime: '32 mins',
    priceForTwo: 550,
    isVeg: false,
    offer: '₹125 OFF ABOVE ₹499',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80',
    featured: false,
    menu: [
      { name: 'Veg Hakka Noodles', category: 'Recommended', price: 210, description: 'Wok-tossed noodles with crisp seasonal vegetables.', isVeg: true, rating: 4.5, bestseller: true },
      { name: 'Chicken Schezwan Fried Rice', category: 'Mains', price: 250, description: 'Fiery fried rice tossed with roasted garlic and chicken.', isVeg: false, rating: 4.6, bestseller: true },
      { name: 'Crispy Honey Chilli Potato', category: 'Starters', price: 185, description: 'Crunchy potato strips glazed in sweet and spicy honey sauce.', isVeg: true, rating: 4.4 },
      { name: 'Thai Green Curry (Veg)', category: 'Mains', price: 295, description: 'Creamy coconut curry served with steamed jasmine rice.', isVeg: true, rating: 4.5 },
    ],
  },
  {
    name: 'Dakshin Express',
    cuisine: 'South Indian, Pure Veg',
    cuisines: ['South Indian'],
    location: 'Bhawarkuan',
    rating: 4.5,
    ratingCount: '5K+',
    deliveryTime: '18 mins',
    priceForTwo: 250,
    isVeg: true,
    offer: 'FREE DELIVERY',
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&q=80',
    featured: false,
    menu: [
      { name: 'Ghee Roast Masala Dosa', category: 'Recommended', price: 135, description: 'Crisp dosa roasted in pure ghee with spiced potato masala.', isVeg: true, rating: 4.8, bestseller: true },
      { name: 'Idli Sambar (3 pcs)', category: 'Breakfast', price: 85, description: 'Soft steamed rice cakes with piping hot sambar and chutneys.', isVeg: true, rating: 4.6 },
      { name: 'Onion Uttapam', category: 'Mains', price: 120, description: 'Thick savoury pancake topped with onions, chillies, and coriander.', isVeg: true, rating: 4.4 },
      { name: 'Filter Coffee', category: 'Beverages', price: 55, description: 'Authentic South Indian frothy decoction coffee.', isVeg: true, rating: 4.9, bestseller: true },
    ],
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing restaurants first so running the script twice won't create duplicates
    await Restaurant.deleteMany({});
    // Insert all 8 restaurants with their full menus in one batch
    await Restaurant.insertMany(initialRestaurants);

    console.log(`Database seeded with ${initialRestaurants.length} restaurants!`);
    process.exit(0); // Exit cleanly when done
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();