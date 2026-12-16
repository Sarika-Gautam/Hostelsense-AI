
const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    block: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      enum: ["A", "B", "C", "D", "E", "F"],
    },

    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },

    floor: {
      type: Number,
      required: true,
      min: 0,
    },

    capacity: {
      type: Number,
      default: 2,
      min: 1,
      max: 2,
    },

    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
      },
    ],

    status: {
      type: String,
      enum: ["Available", "Occupied", "Maintenance"],
      default: "Available",
    },
  },
  { timestamps: true }
);

// Prevent duplicate room numbers within the same block
roomSchema.index(
  { block: 1, roomNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("Room", roomSchema);
