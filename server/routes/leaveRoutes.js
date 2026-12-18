
const express = require("express");
const mongoose = require("mongoose");

const Leave = require("../models/Leave");
const Student = require("../models/Student");

const router = express.Router();

// GET ALL LEAVE APPLICATIONS
router.get("/", async (req, res) => {
  try {
    const { status, leaveType, studentId } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (leaveType) filter.leaveType = leaveType;

    if (studentId) {
      if (!mongoose.isValidObjectId(studentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID",
        });
      }

      filter.student = studentId;
    }

    const leaves = await Leave.find(filter)
      .populate("student", "name rollNumber department block")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: leaves.length,
      leaves,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch leave applications",
      error: error.message,
    });
  }
});

// GET LEAVE APPLICATION BY ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    const leave = await Leave.findById(id)
      .populate("student", "name rollNumber department block");

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found",
      });
    }

    return res.status(200).json({
      success: true,
      leave,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch leave application",
      error: error.message,
    });
  }
});

// APPLY FOR LEAVE
router.post("/", async (req, res) => {
  try {
    const {
      studentId,
      leaveType,
      fromDate,
      toDate,
      reason,
    } = req.body;

    if (
      !studentId ||
      !leaveType ||
      !fromDate ||
      !toDate ||
      !reason?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required leave details",
      });
    }

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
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
        message: "Inactive student cannot apply for leave",
      });
    }

    const startDate = new Date(fromDate);
    const endDate = new Date(toDate);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid leave dates",
      });
    }

    const leave = await Leave.create({
      student: studentId,
      leaveType,
      fromDate: startDate,
      toDate: endDate,
      reason,
    });

    return res.status(201).json({
      success: true,
      message: "Leave application submitted successfully",
      leave,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to submit leave application",
      error: error.message,
    });
  }
});

// APPROVE OR REJECT LEAVE
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, wardenRemark } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected",
      });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found",
      });
    }

    if (leave.status !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "This leave application has already been processed",
      });
    }

    leave.status = status;
    leave.wardenRemark = wardenRemark || "";

    await leave.save();

    return res.status(200).json({
      success: true,
      message: `Leave application ${status.toLowerCase()} successfully`,
      leave,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update leave status",
      error: error.message,
    });
  }
});

// DELETE LEAVE APPLICATION
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found",
      });
    }

    await leave.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Leave application deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete leave application",
      error: error.message,
    });
  }
});

module.exports = router;
