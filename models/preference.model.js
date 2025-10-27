// import mongoose from "mongoose";

// const preferenceSchema = new mongoose.Schema(
//   {
//     contentCategories: [
//       {
//         type: String,
//         enum: [
//           "Fashion",
//           "Food",
//           "Travel",
//           "Technology",
//           "Lifestyle",
//           "Fitness",
//           "Beauty",
//           "Parenting",
//           "Other",
//         ],
//       },
//     ],
//     collaborationInterest: [
//       {
//         type: String,
//         enum: [
//           "Product Exchange",
//           "Service Exchange",
//           "Paid Collaboration",
//           "Other",
//         ],
//       },
//     ],
//     contentLanguage: [
//       {
//         type: String,
//         enum: ["English", "Hindi", "Other"],
//       },
//     ],
//   },
//   { timestamps: true }
// );

// const Preference = mongoose.model("Preference", preferenceSchema);

// export default Preference;

import mongoose from "mongoose";

const preferenceSchema = new mongoose.Schema(
  {
    // Multiple selections allowed for each
    contentCategories: [
      {
        type: String,
        enum: ["Fashion", "Tech", "Travel", "Food", "Fitness", "Other"],
      },
    ],

    collaborationInterest: [
      {
        type: String,
        enum: ["Product Exchange", "Paid", "Affiliate", "Cross Promo", "Other"],
      },
    ],

    contentLanguage: [
      {
        type: String,
        enum: ["English", "Hindi", "Tamil", "Telugu", "Other"],
      },
    ],
  },
  { timestamps: true }
);

const Preference = mongoose.model("Preference", preferenceSchema);

export default Preference;
