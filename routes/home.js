import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/user", protect, (req, res) => {
  res.send("Hello User✌️ - Welcome to the Home Page!");
});
router.get("/admin", protect, adminOnly, (req, res) => {
  res.send("Hello Admin✌️ - Welcome to the Home Page");
});

export default router;