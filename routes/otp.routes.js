import express from "express";
import {
  requestCreatorOTP,
  resendCreatorOTP,
  verifyCreatorOTP,
} from "../controllers/otp.controller.js";

const router = express.Router();

router.post("/request-otp", requestCreatorOTP);
router.post("/resend-otp", resendCreatorOTP);
router.post("/verify-otp", verifyCreatorOTP);

export default router;
