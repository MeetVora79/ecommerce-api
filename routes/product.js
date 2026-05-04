import express from "express";
import Product from "../models/Product.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/", protect, adminOnly, async (req, res) => {
  const product = await Product.create(req.body);
  res.json({ msg: "Product added Successfully", Product: product });
});

router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ msg: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    res.json(product);
  } catch (error) {
    res.status(500).json({ msg: err.message });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body,{new:true})
    res.json({ msg: "Product updated Successfully", Product: product });
})

router.delete("/:id", protect, adminOnly, async (req,res) => {
    await Product.findByIdAndDelete(req.params.id)
    res.json({ msg: "Product Deleted"});
})

export default router;
