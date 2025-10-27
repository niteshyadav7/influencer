// import mongoose from "mongoose";

// const socialSchema = new mongoose.Schema(
//   {
//     // Instagram is required
//     instaProfileUrl: {
//       type: String,
//       required: [true, "Instagram Profile URL is required"],
//       match: [
//         /^https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._%-]+\/?$/,
//         "Invalid Instagram URL",
//       ],
//       trim: true,
//     },

//     instaFollowerCount: {
//       type: Number,
//       min: [0, "Follower count cannot be negative"],
//       default: 0,
//     },

//     // Optional platforms — added only when checkbox is selected on frontend
//     youtube: {
//       type: String,
//       trim: true,
//       match: [/^https?:\/\/(www\.)?youtube\.com\/.+$/, "Invalid YouTube URL"],
//       required: false,
//     },
//     twitter: {
//       type: String,
//       trim: true,
//       match: [/^https?:\/\/(www\.)?twitter\.com\/.+$/, "Invalid Twitter URL"],
//       required: false,
//     },
//     linkedin: {
//       type: String,
//       trim: true,
//       match: [/^https?:\/\/(www\.)?linkedin\.com\/.+$/, "Invalid LinkedIn URL"],
//       required: false,
//     },
//     facebook: {
//       type: String,
//       trim: true,
//       match: [/^https?:\/\/(www\.)?facebook\.com\/.+$/, "Invalid Facebook URL"],
//       required: false,
//     },
//   },
//   { timestamps: true }
// );

// const Social = mongoose.model("Social", socialSchema);
// export default Social;

import mongoose from "mongoose";

const socialSchema = new mongoose.Schema(
  {
    // Required Instagram account
    instagramProfileUrl: {
      type: String,
      required: [true, "Instagram Profile URL is required"],
      match: [
        /^https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._%-]+\/?$/,
        "Invalid Instagram URL",
      ],
      trim: true,
    },

    instagramFollowerCount: {
      type: Number,
      min: [0, "Follower count cannot be negative"],
      required: [true, "Instagram follower count is required"],
    },

    // Optional social links (only if user selects those checkboxes)
    youtubeChannelUrl: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+$/,
        "Invalid YouTube URL",
      ],
    },

    twitterProfileUrl: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/.+$/,
        "Invalid Twitter / X URL",
      ],
    },

    linkedinProfileUrl: {
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?linkedin\.com\/.+$/, "Invalid LinkedIn URL"],
    },

    facebookPageUrl: {
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?facebook\.com\/.+$/, "Invalid Facebook URL"],
    },
  },
  { timestamps: true }
);

const Social = mongoose.model("Social", socialSchema);
export default Social;
