import asyncHandler from "express-async-handler";
import User from "../models/user.model.js";

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin / Super-Admin
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("-password")
    .populate("socials")
    .populate("preferences")
    .populate("bank");
  res.json({ success: true, count: users.length, users });
});

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Admin / Super-Admin
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select("-password")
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

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Admin / Super-Admin
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body; // user / admin / super-admin

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (!["user", "admin", "super-admin"].includes(role)) {
    res.status(400);
    throw new Error("Invalid role");
  }

  user.role = role;
  await user.save();

  res.json({ success: true, message: "User role updated", user });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Admin / Super-Admin
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  await user.remove();
  res.json({ success: true, message: "User deleted" });
});
