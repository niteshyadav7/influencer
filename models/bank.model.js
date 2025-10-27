import mongoose from "mongoose";

const bankSchema = new mongoose.Schema(
  {
    accountHolderName: { type: String, trim: true },
    accountNumber: {
      type: String,
      match: [/^\d{9,18}$/, "Invalid Account Number"],
    },
    ifscCode: {
      type: String,
      uppercase: true,
      match: [/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC Code"],
    },
    bankName: { type: String, trim: true },
  },
  { timestamps: true }
);

const Bank = mongoose.model("Bank", bankSchema); 
export default Bank;
