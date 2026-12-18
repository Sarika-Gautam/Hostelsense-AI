
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");

const Presence = require("../models/Presence");
const Student = require("../models/Student");
const Room = require("../models/Room");
const Leave = require("../models/Leave");

const router = express.Router();

// Store uploaded images temporarily in memory
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }
  },
});

// STUDENT CHECK-IN WITH PHOTO
router.post("/check-in", upload.single("photo"), async (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId || !mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Valid student ID is required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a presence photo",
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (student.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Inactive student cannot check in",
      });
    }

    if (!student.room) {
      return res.status(400).json({
        success: false,
        message: "No room allocated to this student",
      });
    }

    const room = await Room.findById(student.room);

    if (!room || !room.students.some(
      (id) => id.toString() === student._id.toString()
    )) {
      return res.status(400).json({
        success: false,
        message: "Student room allocation is not valid",
      });
    }

    // Check approved leave
    const now = new Date();

    const approvedLeave = await Leave.findOne({
      student: student._id,
      status: "Approved",
      fromDate: { $lte: now },
      toDate: { $gte: now },
    });

    if (approvedLeave) {
      return res.status(403).json({
        success: false,
        message: "Check-in is not allowed during approved leave",
      });
    }

    // Save presence record
    const presence = await Presence.create({
      student: student._id,
      room: room._id,
      block: room.block,
      photo: {
        data: req.file.buffer,
        contentType: req.file.mimetype,
      },
      verificationStatus: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Presence photo submitted successfully. Awaiting verification.",
      presence: {
        id: presence._id,
        student: student.name,
        room: room.roomNumber,
        block: room.block,
        verificationStatus: presence.verificationStatus,
        checkInTime: presence.checkInTime,
      },
    });

  } catch (error) {
    console.error("Presence Check-in Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to submit presence",
      error: error.message,
    });
  }
});

// GET ALL PRESENCE RECORDS
router.get("/", async (req, res) => {
  try {
    const { block, studentId, verificationStatus } = req.query;

    const filter = {};

    if (block) filter.block = block.toUpperCase();
    if (verificationStatus) {
      filter.verificationStatus = verificationStatus;
    }

    if (studentId) {
      if (!mongoose.isValidObjectId(studentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID",
        });
      }

      filter.student = studentId;
    }

    const records = await Presence.find(filter)
      .select("-photo.data")
      .populate("student", "name rollNumber")
      .populate("room", "block roomNumber")
      .sort({ checkInTime: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch presence records",
      error: error.message,
    });
  }
});

// GET PRESENCE PHOTO
router.get("/:id/photo", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid presence ID",
      });
    }

    const presence = await Presence.findById(id);

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "Presence record not found",
      });
    }

    res.set("Content-Type", presence.photo.contentType);
    return res.send(presence.photo.data);

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch presence photo",
      error: error.message,
    });
  }
});

// VERIFY PRESENCE
router.patch("/:id/verify", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid presence ID",
      });
    }

    if (!["Verified", "Pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Verified or Pending",
      });
    }

    const presence = await Presence.findByIdAndUpdate(
      id,
      { verificationStatus: status },
      { new: true, runValidators: true }
    );

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "Presence record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Presence status updated successfully",
      presence,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update presence status",
      error: error.message,
    });
  }
});

module.exports = router;
