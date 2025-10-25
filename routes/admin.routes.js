import express from "express";
import {
  deleteUser,
  getAllUsers,
  getUserById,
  updateUserRole,
} from "../controllers/admin.controller.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
const router = express.Router();

// Protect all routes & only admin/super-admin can access
router.use(protect, authorizeRoles("admin", "super-admin"));

router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

export default router;
