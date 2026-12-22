/**
 * WHY: Separating order endpoints into their own route file keeps server.js
 * clean and modular. These routes power the Cart checkout flow, the Orders
 * history page, and live status updates (e.g. Preparing -> Delivered).
 */
const express = require('express');
const router = express.Router();
// Import the Order blueprint we created in backend/models/Order.js
const Order = require('../models/Order');

// GET /api/orders — Fetch all placed orders (newest first)
router.get('/', async (req, res) => {
  try {
    // .sort({ createdAt: -1 }) puts the most recent order at the top
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    // Return status 500 (Server Error) if MongoDB cannot be queried
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
});

// GET /api/orders/:id — Fetch a single order by its MongoDB _id
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    // If no order matches that ID, return status 404 (Not Found)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json(order);
  } catch (error) {
    // Status 400 (Bad Request) if :id is not a valid MongoDB ObjectId
    res.status(400).json({ message: 'Invalid order ID', error: error.message });
  }
});

// POST /api/orders — Create and save a new order from the Cart page
router.post('/', async (req, res) => {
  try {
    const {
      restaurantId,
      restaurantName,
      items,
      customerName,
      phone,
      address,
      paymentMethod,
      couponCode,
      subtotal,
      deliveryFee,
      tax,
      discount,
      total,
    } = req.body;

    // Prevent saving an empty order with no dishes
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Generate a readable 6-digit tracking number, e.g. "SWG-482910"
    const orderNumber = 'SWG-' + Math.floor(100000 + Math.random() * 900000);

    // Create and save the order document in MongoDB
    const savedOrder = await Order.create({
      orderNumber,
      restaurantId,
      restaurantName,
      items,
      customerName,
      phone,
      address,
      paymentMethod,
      couponCode,
      subtotal,
      deliveryFee,
      tax,
      discount,
      total,
      status: 'Preparing', // Initial status shown on the Orders tracking page
    });

    // Return status 201 (Created) along with the saved order receipt
    res.status(201).json(savedOrder);
  } catch (error) {
    // Status 400 (Bad Request) if required fields are missing or invalid
    res.status(400).json({ message: 'Failed to place order', error: error.message });
  }
});

// PATCH /api/orders/:id/status — Update an order's delivery status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];

    // Ensure the requested status matches the Order schema enum
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true } // Return the updated document instead of the old one
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update order status', error: error.message });
  }
});

// Export the router so server.js can connect it to our Express app
module.exports = router;