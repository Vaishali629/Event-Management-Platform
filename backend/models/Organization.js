const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 3000
    },
    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    website: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: ""
    },
    logoUrl: {
      type: String,
      trim: true,
      default: ""
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true
    }
  },
  { timestamps: true }
);

organizationSchema.index({ status: 1, name: 1 });

module.exports = mongoose.model("Organization", organizationSchema);
