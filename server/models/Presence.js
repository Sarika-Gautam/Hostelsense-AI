
const mongoose = require("mongoose");

const presenceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },

    block: {
      type: String,
      required: true,
      enum: ["A", "B", "C", "D", "E", "F"],
    },

    photo: {
      data: {
        type: Buffer,
        required: true,
      },
      contentType: {
        type: String,
        required: true,
      },
    },

    verificationStatus: {
      type: String,
      enum: ["Verified", "Pending"],
      default: "Verified",
    },

    checkInTime: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Presence", presenceSchema);
