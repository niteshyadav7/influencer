import mongoose from "mongoose";

const preferenceSchema = new mongoose.Schema(
  {
    contentCategories: [
      {
        type: String,
        enum: [
          "Fashion",
          "Food",
          "Travel",
          "Technology",
          "Lifestyle",
          "Fitness",
          "Beauty",
          "Parenting",
          "Other",
        ],
      },
    ],
    collaborationInterest: [
      {
        type: String,
        enum: [
          "Product Exchange",
          "Service Exchange",
          "Paid Collaboration",
          "Other",
        ],
      },
    ],
    contentLanguage: [
      {
        type: String,
        enum: ["English", "Hindi", "Other"],
      },
    ],
  },
  { timestamps: true }
);

const Preference = mongoose.model("Preference", preferenceSchema);

export default Preference;
