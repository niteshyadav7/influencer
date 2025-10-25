import express from "express";
import {
  getUserProfile,
  loginUser,
  registerUser,
  updateBankDetails,
  updateEmail,
  updateFollowers,
  updatePassword,
  verifyUser,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);
// email route start
router.post("/verify", verifyUser);
router.put("/update-email", updateEmail);
// email route end
router.put("/update-password", protect, updatePassword);
router.put("/update-followers", protect, updateFollowers);
router.put("/update-bank", protect, updateBankDetails);

export default router;
