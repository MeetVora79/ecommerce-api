import express from "express";
import Wishlist from "../models/Wishlist.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add to wishlist
router.post("/add", protect, async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user.id });
  // If wishlist doesn't exist, create a new one
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user.id, products: [productId] });
  } else {
    // If product is not already in wishlist, add it
    if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
      await wishlist.save();
    }else{
        return res.status(400).json({ message: "Product already in wishlist", wishlist });
    }
  }
  res.status(200).json({ message: "Product added to wishlist", wishlist });
});

// Get wishlist
router.get("/", protect, async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user.id }).populate(
    "products",
  );
  if (!wishlist) {
    return res.status(404).json({ message: "Your Wishlist is Empty" });
  }
  res.json(wishlist);
});

// Remove from wishlist
router.delete("/remove/:id", protect, async (req, res) => {
  // Find the user's wishlist
  const wishlist = await Wishlist.findOne({ user: req.user.id });
  // If wishlist doesn't exist, return 404
  if (!wishlist) {
    return res.status(404).json({ message: "Wishlist not found" });
  }
  // Remove the product from the wishlist
  wishlist.products = wishlist.products.filter(
    (product) => product.toString() !== req.params.id,
  );
  await wishlist.save();
  res.json({ message: "Product removed from wishlist", wishlist });
});

// Clear wishlist
router.delete("/clear", protect, async (req, res) => {
  await Wishlist.findOneAndDelete({ user: req.user.id });
  res.json({ message: "Wishlist cleared" });
});

export default router;
