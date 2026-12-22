/**
 * WHY: server.js is the main entry point of our backend (just like index.js is for React).
 * It starts the Express web server, connects to MongoDB, enables CORS so React can talk to it,
 * registers our API routes, and exposes /health and /metrics endpoints for Docker, Kubernetes, & Prometheus.
 */
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const client = require('prom-client');
// Loads secret variables (like PORT and MONGO_URI) from the .env file
require('dotenv').config();

// Import the restaurant and order routes
const restaurantRoutes = require('./routes/restaurants');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5000;

// Collect default Node.js runtime metrics (CPU, memory, event loop lag, GC)
client.collectDefaultMetrics();

// Middleware: allows our React frontend (port 3000) to make requests to this backend (port 5000)
app.use(cors());
// Middleware: allows Express to automatically read JSON data sent in POST requests
app.use(express.json());

// DevSecOps Best Practice: Health check endpoint used by Docker & Kubernetes to verify the server is alive
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', message: 'Swiggy Backend API is healthy' });
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// Mount our API routes under their respective URL prefixes
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/orders', orderRoutes);

// Connect to MongoDB, then start listening for incoming requests
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB successfully');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1); // Stop the app if the database cannot connect
  });