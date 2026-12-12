
const express = require("express");
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");

const router = express.Router();

// GET: Fetch all complaints
router.get("/", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      complaints,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaints",
      error: error.message,
    });
  }
});

// POST: Create a new complaint
router.post("/", async (req, res) => {
  try {
    const {
      student,
      room,
      category,
      priority,
      description,
      suggestedSolution,
      wardenResponse,
    } = req.body;

    if (
      !student?.trim() ||
      !room?.trim() ||
      !category ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Student, room, category and description are required",
      });
    }

    const complaint = await Complaint.create({
      student,
      room,
      category,
      priority,
      description,
      suggestedSolution,
      wardenResponse,
    });

    return res.status(201).json({
      success: true,
      message: "Complaint created successfully",
      complaint,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to create complaint",
      error: error.message,
    });
  }
});

// PATCH: Update complaint status
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Resolved",
    ];

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status",
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
      complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update complaint status",
      error: error.message,
    });
  }
});

module.exports = router;

