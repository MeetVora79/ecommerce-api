import express from "express";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// POST /api/order/create - create order from cart
router.post("/create", protect, async (req, res) => {
  // Get user's cart
  const cart = await Cart.findOne({ user: req.user.id }).populate(
    "items.product",
  );
  // Check if cart is empty
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  // Calculate total price
  let totalPrice = 0;
  cart.items.forEach((item) => {
    totalPrice += item.product.price * item.quantity;
  });

  // Create order
  const order = await Order.create({
    user: req.user.id,
    items: cart.items,
    totalPrice,
  });

  // Clear user's cart
  await Cart.findOneAndDelete({ user: req.user.id });

  res.status(201).json({ msg: "Order created successfully", order });
});

// GET /api/order/myorders - get orders of logged in user
router.get("/myorders", protect, async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  let query = { user: req.user.id };
  if (status) {
    query.status = status;
  }
  const skip = (page - 1) * limit;

  const orders = await Order.find(query)
    .populate("items.product")
    .skip(skip)
    .limit(Number(limit));

  const total = await Order.countDocuments(query);

  res.json({
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    orders,
  });
});

// GET /api/order/:id - get order details (only owner or admin)
router.get("/:id", protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate("items.product");
  if (!order) return res.status(404).json({ msg: "Order not found" });

  //  ensure user owns order OR is admin
  if (order.user.toString() !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ msg: "Not allowed" });
  }
  res.json(order);
});

// Admin: Get All Orders (GET /api/order) - only admin can access
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 5, sort } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    let sortOption = {};
    if (sort === "newest") sortOption.createdAt = -1;
    if (sort === "oldest") sortOption.createdAt = 1;
    if (sort === "price") sortOption.totalPrice = 1;
    if (sort === "-price") sortOption.totalPrice = -1;

    const orders = await Order.find(query)
      .populate("user")
      .populate("items.product")
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);

    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      orders,
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Admin: Update Order Status (PUT /api/order/:id) - only admin can update
router.put("/:id", protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true },
  );
  res.json({ msg: "Order status updated successfully", order });
});

export default router;
