
const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    leaveType: {
      type: String,
      enum: ["Home", "Personal", "Medical", "Other"],
      required: true,
    },

    fromDate: {
      type: Date,
      required: true,
    },

    toDate: {
      type: Date,
      required: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    wardenRemark: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

// Validate leave dates
leaveSchema.pre("validate", function () {
  if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
    this.invalidate("toDate", "To date cannot be before from date");
  }
});

module.exports = mongoose.model("Leave", leaveSchema);
