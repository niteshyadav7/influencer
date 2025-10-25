import asyncHandler from "express-async-handler";
import { generateToken } from "../utils/generateToken.js";
import User from "../models/user.model.js";
import Bank from "../models/bank.model.js";
import Preference from "../models/preference.model.js";
import Social from "../models/social.model.js";

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const { socials, preferences, bank, password, ...userData } = req.body;

  // Check if email or WhatsApp already exists
  const existingUser = await User.findOne({
    $or: [
      userData.email ? { email: userData.email } : null,
      userData.whatsappNumber
        ? { whatsappNumber: userData.whatsappNumber }
        : null,
    ].filter(Boolean),
  });

  if (existingUser) {
    res.status(400);
    throw new Error("Email or WhatsApp number already registered");
  }

  // Create referenced docs
  const socialDoc = socials ? await Social.create(socials) : null;
  const prefDoc = preferences ? await Preference.create(preferences) : null;
  const bankDoc = bank ? await Bank.create(bank) : null;

  // Create user
  const user = await User.create({
    ...userData,
    password,
    socials: socialDoc?._id,
    preferences: prefDoc?._id,
    bank: bankDoc?._id,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    userId: user.userId,
    token: generateToken(user._id, user.role),
  });
});

// @desc    Login user via email or WhatsApp number
// @route   POST /api/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req, res) => {
  const { email, whatsappNumber, password } = req.body;

  if ((!email && !whatsappNumber) || !password) {
    res.status(400);
    throw new Error("Email or WhatsApp number and password are required");
  }

  // Find user by email or WhatsApp number
  const user = await User.findOne({
    $or: [
      email ? { email } : null,
      whatsappNumber ? { whatsappNumber } : null,
    ].filter(Boolean),
  }).select("+password");

  if (user && (await user.matchPassword(password))) {
    res.json({
      success: true,
      userId: user.userId,
      token: generateToken(user._id, user.role),
    });
  } else {
    res.status(401);
    throw new Error("Invalid credentials");
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("socials")
    .populate("preferences")
    .populate("bank");

  if (user) {
    res.json({ success: true, user });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

// @desc    Verify user using userId + WhatsApp Number
// @route   POST /api/user/verify
// @access  Public
export const verifyUser = asyncHandler(async (req, res) => {
  const { userId, whatsappNumber } = req.body;

  if (!userId || !whatsappNumber) {
    res.status(400);
    throw new Error("userId and whatsappNumber are required");
  }

  const user = await User.findOne({ userId, whatsappNumber });

  if (!user) {
    res.status(404);
    throw new Error("No user found with this userId and WhatsApp number");
  }

  res.status(200).json({
    success: true,
    message: "User verified successfully",
    userId: user.userId,
    email: user.email,
  });
});

// @desc    Update Email
// @route   PUT /api/user/update-email
// @access  Private (after verification)
export const updateEmail = asyncHandler(async (req, res) => {
  const { userId, newEmail } = req.body;

  if (!userId || !newEmail) {
    res.status(400);
    throw new Error("userId and newEmail are required");
  }

  const user = await User.findOne({ userId });

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const existingEmail = await User.findOne({ email: newEmail });
  if (existingEmail) {
    res.status(400);
    throw new Error("This email is already registered");
  }

  user.email = newEmail.trim().toLowerCase();
  await user.save();

  res.status(200).json({
    success: true,
    message: "Email updated successfully",
    newEmail: user.email,
  });
});

// -----------------------
// Update Password
// -----------------------
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error("Current password and new password are required");
  }

  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  const salt = await bcrypt.genSalt(12);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});

// -----------------------
// Update Instagram Followers
// -----------------------
export const updateFollowers = asyncHandler(async (req, res) => {
  const { instaFollowerCount } = req.body;

  if (typeof instaFollowerCount !== "number" || instaFollowerCount < 0) {
    res.status(400);
    throw new Error("Invalid follower count");
  }

  const user = await User.findById(req.user._id).populate("socials");

  if (!user || !user.socials) {
    res.status(404);
    throw new Error("User or social info not found");
  }

  user.socials.instaFollowerCount = instaFollowerCount;
  await user.socials.save();

  res.json({
    success: true,
    message: "Instagram follower count updated",
    instaFollowerCount: user.socials.instaFollowerCount,
  });
});

// -----------------------
// Update Bank Details
// -----------------------
export const updateBankDetails = asyncHandler(async (req, res) => {
  const { accountHolderName, accountNumber, ifscCode, bankName } = req.body;

  const user = await User.findById(req.user._id).populate("bank");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  let bankDoc = user.bank;

  if (!bankDoc) {
    // Create new bank doc if doesn't exist
    bankDoc = await Bank.create({
      accountHolderName,
      accountNumber,
      ifscCode,
      bankName,
    });
    user.bank = bankDoc._id;
    await user.save();
  } else {
    // Update existing bank doc
    bankDoc.accountHolderName = accountHolderName ?? bankDoc.accountHolderName;
    bankDoc.accountNumber = accountNumber ?? bankDoc.accountNumber;
    bankDoc.ifscCode = ifscCode ?? bankDoc.ifscCode;
    bankDoc.bankName = bankName ?? bankDoc.bankName;
    await bankDoc.save();
  }

  res.json({
    success: true,
    message: "Bank details updated successfully",
    bank: bankDoc,
  });
});
