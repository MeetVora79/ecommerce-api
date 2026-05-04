import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add to Cart
router.post("/add", protect, async (req, res) => {
  const { productId, quantity } = req.body;

  let cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    cart = await Cart.create({
      user: req.user.id,
      items: [{ product: productId, quantity }],
    });
  } else {
    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
  }
  res.json({msg:"Added to Cart",cart});
});

// get cart
router.get("/", protect, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate(
    "items.product",
  );
  res.json(cart);
});

// update quantity
router.put("/update", protect, async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user.id });
  const item = cart.items.find((item) => item.product.toString() === productId)
  if(item){
    item.quantity = quantity;
    await cart.save();
  }
  res.json({msg:"Quantity Updated",cart});
});

// remove item
router.delete("/remove/:productId", protect, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  const item = cart.items.filter((item) => item.product.toString() !== req.params.productId)
  cart.items = item;
  await cart.save();
 
  res.json({msg:"Cart Item Removed",cart});
});

// clear cart
router.delete("/clear", protect, async (req, res) => {
  await Cart.findOneAndDelete({ user: req.user.id });
  res.json({ msg: "Cart cleared" });
});


export default router;
