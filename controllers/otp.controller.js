

import asyncHandler from "express-async-handler";
import User from "../models/user.model.js";
import OTP from "../models/otp.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";
import sendEmail from "../utils/sendEmail.js";

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// ✅ HTML Template Function
const otpEmailTemplate = (code) => `
<div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 2px solid #4f46e5; border-radius: 10px; background: #f9f9ff;">
  <h2 style="color:#4f46e5; text-align:center;">Creator Dashboard Login</h2>

  <p style="font-size: 16px; color:#333;">
    Use this OTP to verify your email and access your Creator Dashboard:
  </p>

  <div style="font-size: 32px; font-weight: bold; color: #4f46e5; text-align:center; margin: 20px 0;">
    ${code}
  </div>

  <p style="font-size: 14px; color:#666;">
    This OTP will expire in <strong>5 minutes</strong>. Please do not share OTP with anyone for security reasons.
  </p>

  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">

  <p style="font-size: 12px; color:#777; text-align:center;">
    &copy; ${new Date().getFullYear()} Creator Access — All Rights Reserved.
  </p>
</div>
`;

/* ======================================================
   ✅ REQUEST OTP
====================================================== */
export const requestCreatorOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("User not found with this email");
  }

  const otpCode = generateOTP();
  const hashedOTP = await bcrypt.hash(otpCode, 10);

  await OTP.findOneAndUpdate(
    { userId: user._id },
    { userId: user._id, otp: hashedOTP, createdAt: Date.now() },
    { upsert: true }
  );

  await sendEmail({
    to: email,
    subject: "Creator Dashboard OTP",
    text: `Your OTP is: ${otpCode}`,
    html: otpEmailTemplate(otpCode),
  });

  res.json({ success: true, message: "OTP sent successfully" });
});

/* ======================================================
   🔁 RESEND OTP
====================================================== */
export const resendCreatorOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const existingOtp = await OTP.findOne({ userId: user._id });

  if (existingOtp) {
    const timePassed = (Date.now() - existingOtp.createdAt) / 1000;

    if (timePassed < 60) {
      return res.status(429).json({
        success: false,
        message: `Wait ${Math.ceil(
          60 - timePassed
        )} sec to resend OTP`,
      });
    }

    await existingOtp.deleteOne();
  }

  const otpCode = generateOTP();
  const hashedOTP = await bcrypt.hash(otpCode, 10);

  await OTP.create({
    userId: user._id,
    otp: hashedOTP,
    createdAt: Date.now(),
  });

  await sendEmail({
    to: email,
    subject: "New OTP for Creator Dashboard",
    text: `Your new OTP is: ${otpCode}`,
    html: otpEmailTemplate(otpCode),
  });

  res.json({ success: true, message: "New OTP sent to email" });
});

/* ======================================================
   ✅ VERIFY OTP
====================================================== */
export const verifyCreatorOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    res.status(400);
    throw new Error("Email and OTP required");
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("Invalid email");
  }

  const otpRecord = await OTP.findOne({ userId: user._id });
  if (!otpRecord) {
    res.status(400);
    throw new Error("OTP expired or not requested");
  }

  const isMatch = await bcrypt.compare(otp, otpRecord.otp);
  if (!isMatch) {
    res.status(401);
    throw new Error("Incorrect OTP");
  }

  await otpRecord.deleteOne();

  res.json({
    success: true,
    message: "OTP verified! Creator access granted",
    token: generateToken(user._id, user.role),
    userId: user.userId,
  });
});
