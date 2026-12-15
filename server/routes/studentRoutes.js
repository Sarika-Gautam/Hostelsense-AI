
const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");

const router = express.Router();

// GET ALL STUDENTS + SEARCH + FILTER
router.get("/", async (req, res) => {
  try {
    const { search, department, status, block } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (department) filter.department = department;
    if (status) filter.status = status;
    if (block) filter.block = block.toUpperCase();

    const students = await Student.find(filter)
      .populate("room", "block roomNumber floor")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
});

// GET STUDENT BY ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await Student.findById(id)
      .populate("room", "block roomNumber floor");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch student",
      error: error.message,
    });
  }
});

// CREATE STUDENT
router.post("/", async (req, res) => {
  try {
    const {
      name,
      rollNumber,
      email,
      phone,
      course,
      department,
      year,
    } = req.body;

    if (
      !name?.trim() ||
      !rollNumber?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !course?.trim() ||
      !department?.trim() ||
      year === undefined ||
      year === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required student details",
      });
    }

    const student = await Student.create({
      name,
      rollNumber,
      email,
      phone,
      course,
      department,
      year,
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Roll number or email already exists",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Failed to create student",
      error: error.message,
    });
  }
});

// UPDATE STUDENT
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const allowedFields = [
      "name",
      "rollNumber",
      "email",
      "phone",
      "course",
      "department",
      "year",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    const student = await Student.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate("room", "block roomNumber floor");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Roll number or email already exists",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Failed to update student",
      error: error.message,
    });
  }
});

// DELETE STUDENT
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Room allocation will be synchronized in allocation APIs.
    await student.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete student",
      error: error.message,
    });
  }
});

module.exports = router;
