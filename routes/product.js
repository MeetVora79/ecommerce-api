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
    const {
      keyword,
      category,
      minprice,
      maxprice,
      page = 1,
      limit = 10,
      sort,
    } = req.query;

    let query = {};

    if (keyword) {
      query.name = { $regex: keyword, $options: "i" };
    }
    if (category) {
      query.category = category;
    }
    if (minprice || maxprice) {
      query.price = {};
      if (minprice) query.price.$gte = Number(minprice);
      if (maxprice) query.price.$lte = Number(maxprice);
    }
    // Pagination
    const skip = (page - 1) * limit;
    // Sorting
    let sortOption = {};
    if (sort) {
      if (sort === "price") sortOption.price = 1;
      if (sort === "-price") sortOption.price = -1;
      if (sort === "name") sortOption.name = 1;
      if (sort === "newest") sortOption.createdAt = -1;
    }

    // Fetch products based on query, pagination, and sorting
    const products = await Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    // Get total count for pagination
    const total = await Product.countDocuments(query);

    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      products,
    });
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
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json({ msg: "Product updated Successfully", Product: product });
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ msg: "Product Deleted" });
});

export default router;
