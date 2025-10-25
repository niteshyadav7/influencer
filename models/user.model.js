// import mongoose from "mongoose";
// import bcrypt from "bcrypt";

// const userSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: String,
//       unique: true,
//       default: () =>
//         `USR_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
//     },

//     // Core Info
//     fullName: {
//       type: String,
//       required: [true, "Full Name is required"],
//       minlength: [3, "Full Name must be at least 3 characters long"],
//       trim: true,
//     },
//     email: {
//       type: String,
//       required: [true, "Email is required"],
//       unique: true,
//       lowercase: true,
//       match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
//     },
//     whatsappNumber: {
//       type: String,
//       required: [true, "WhatsApp number is required"],
//       match: [/^\d{10,15}$/, "Enter a valid phone number"],
//     },
//     state: { type: String, trim: true },
//     city: { type: String, trim: true },
//     gender: {
//       type: String,
//       enum: ["Male", "Female", "Other"],
//     },
//     dob: { type: Date },
//     employmentStatus: {
//       type: String,
//       enum: ["Corporate", "Self-Employed", "Student", "Other"],
//     },
//     profession: { type: String, trim: true },

//     // Role Management
//     role: {
//       type: String,
//       enum: ["user", "admin", "super-admin"],
//       default: "user",
//     },

//     // References
//     socials: { type: mongoose.Schema.Types.ObjectId, ref: "Social" },
//     preferences: { type: mongoose.Schema.Types.ObjectId, ref: "Preference" },
//     bank: { type: mongoose.Schema.Types.ObjectId, ref: "Bank" },

//     // Auth
//     password: {
//       type: String,
//       required: [true, "Password is required"],
//       minlength: [8, "Password must be at least 8 characters long"],
//       select: false, // never return password in queries
//     },
//   },
//   { timestamps: true }
// );

// // Hash password before saving
// userSchema.pre("save", async function (next) {
//   if (!this.isModified("password")) return next();
//   const salt = await bcrypt.genSalt(12);
//   this.password = await bcrypt.hash(this.password, salt);
//   next();
// });

// // Compare password method
// userSchema.methods.matchPassword = async function (enteredPassword) {
//   return await bcrypt.compare(enteredPassword, this.password);
// };

// // Role-based authorization helper
// userSchema.methods.hasRole = function (roles = []) {
//   if (!Array.isArray(roles)) roles = [roles];
//   return roles.includes(this.role);
// };

// // Indexes
// userSchema.index({ email: 1 });
// userSchema.index({ userId: 1 });

// const User = mongoose.model("User", userSchema);
// export default User;

import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      unique: true,
    },

    // Core Info
    fullName: {
      type: String,
      required: [true, "Full Name is required"],
      minlength: [3, "Full Name must be at least 3 characters long"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    whatsappNumber: {
      type: String,
      required: [true, "WhatsApp number is required"],
      match: [/^\d{10,15}$/, "Enter a valid phone number"],
    },
    state: { type: String, trim: true },
    city: { type: String, trim: true },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },
    dob: { type: Date },
    employmentStatus: {
      type: String,
      enum: ["Corporate", "Self-Employed", "Student", "Other"],
    },
    profession: { type: String, trim: true },

    // Role Management
    role: {
      type: String,
      enum: ["user", "admin", "super-admin"],
      default: "user",
    },

    // References
    socials: { type: mongoose.Schema.Types.ObjectId, ref: "Social" },
    preferences: { type: mongoose.Schema.Types.ObjectId, ref: "Preference" },
    bank: { type: mongoose.Schema.Types.ObjectId, ref: "Bank" },

    // Auth
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      select: false, // never return password in queries
    },
  },
  { timestamps: true }
);

// Generate unique userId before saving
userSchema.pre("save", async function (next) {
  // Generate only if new document or userId not set
  if (this.isNew && !this.userId) {
    let isUnique = false;
    while (!isUnique) {
      const randomNumber = Math.floor(10000 + Math.random() * 90000); // 5-digit number
      const id = `HY${randomNumber}`;
      const existingUser = await mongoose.models.User.findOne({ userId: id });
      if (!existingUser) {
        this.userId = id;
        isUnique = true;
      }
    }
  }

  // Hash password if modified
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
  }

  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Role-based authorization helper
userSchema.methods.hasRole = function (roles = []) {
  if (!Array.isArray(roles)) roles = [roles];
  return roles.includes(this.role);
};

// // Indexes
// userSchema.index({ email: 1 });
// userSchema.index({ userId: 1 });

const User = mongoose.model("User", userSchema);
export default User;
