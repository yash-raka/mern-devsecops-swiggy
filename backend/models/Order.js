/**
 * WHY: An Order Schema stores every customer checkout in MongoDB so orders
 * persist across page refreshes and container restarts. Keeping a snapshot
 * of each item's name and price ensures historical order receipts stay
 * accurate even if a restaurant updates its menu prices later.
 */
const mongoose = require('mongoose');

// Define the structure of each dish inside an order's cart snapshot
const orderItemSchema = new mongoose.Schema({
  itemId: {
    type: String,
    default: '', // Reference to the original menu item's _id (optional)
  },
  name: {
    type: String,
    required: true, // Snapshot of the dish name at checkout time
    trim: true,
  },
  price: {
    type: Number,
    required: true, // Price per unit in INR at the time the order was placed
    min: 1,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1, // Cannot order fewer than 1 of an item
  },
  isVeg: {
    type: Boolean,
    default: true, // Displays the green (veg) / red (non-veg) badge on order receipts
  },
});

// Define the structure (blueprint) of an Order document in MongoDB
const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true, // Friendly tracking ID shown to users, e.g. "SWG-482910"
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant', // Links back to the Restaurant document if needed
    },
    restaurantName: {
      type: String,
      required: true, // Stored directly so order history loads without extra joins
      trim: true,
    },
    items: {
      type: [orderItemSchema], // Array of ordered dishes with quantities
      required: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    paymentMethod: {
      type: String,
      default: 'UPI', // e.g. "UPI", "Card", or "Cash on Delivery"
    },
    couponCode: {
      type: String,
      default: '', // Empty if no promo code was applied
      trim: true,
    },
    subtotal: {
      type: Number,
      required: true, // Sum of (item price * quantity) before fees/discounts
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      required: true, // GST calculated on the subtotal
      min: 0,
    },
    discount: {
      type: Number,
      default: 0, // Savings from an applied promo code
      min: 0,
    },
    total: {
      type: Number,
      required: true, // Final payable amount (subtotal + deliveryFee + tax - discount)
      min: 0,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'],
      default: 'Preparing', // Controls the live status badge on the Orders page
    },
  },
  {
    // Automatically adds 'createdAt' (order placed time) and 'updatedAt' timestamps
    timestamps: true,
  }
);

// Export the model so our /api/orders routes can create and retrieve orders
module.exports = mongoose.model('Order', orderSchema);