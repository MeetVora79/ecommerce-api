import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { signupSchema } from "../validators/userValidator.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/home", protect, (req, res) => {
  res.send("Hello User✌️");
});
router.get("/admin", protect, adminOnly, (req, res) => {
  res.send("Hello Admin✌️");
});
router.get("/login", (req, res) => {
  res.send("This is Login page");
});
router.get("/signup", (req, res) => {
  res.send("This is Signup page");
});

router.post("/signup", async (req, res) => {
  const { error, value } = signupSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      errors: error.details.map((e) => e.message),
    });
  }

  const { username, email, password, role } = value;

  try {
    const userExist = await User.findOne({ email });
    if (userExist) {
      return res.json({ msg: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role,
    });
    res.json({ msg: "User registered Successfully!" });
  } catch (error) {
    res.status(500).json({ msg: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ msg: "Invalid Credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ msg: "Invalid Credentials" });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );
    if (user.role === "admin") {
      return res.json({ msg: "Admin Login Successfully", Token: token });
    } else {
      return res.json({ msg: "User Login Successfully", Token: token });
    }
  } catch (error) {
    res.status(500).json({ msg: err.message });
  }
});

router.post("/logout", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.json({ msg: "User not found" });
  }
  res.json({ msg: "User Logout Successfully" });
});

export default router;
