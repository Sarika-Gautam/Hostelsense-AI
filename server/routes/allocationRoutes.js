
const express = require("express");
const mongoose = require("mongoose");

const Student = require("../models/Student");
const Room = require("../models/Room");

const router = express.Router();

// ALLOCATE ROOM TO STUDENT
router.post("/allocate", async (req, res) => {
  try {
    const { studentId, roomId } = req.body;

    // Validate required fields
    if (!studentId || !roomId) {
      return res.status(400).json({
        success: false,
        message: "Student ID and Room ID are required",
      });
    }

    // Validate MongoDB IDs
    if (
      !mongoose.isValidObjectId(studentId) ||
      !mongoose.isValidObjectId(roomId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Student ID or Room ID",
      });
    }

    // Find student and room
    const student = await Student.findById(studentId);
    const room = await Room.findById(roomId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check student status
    if (student.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Inactive student cannot be allocated a room",
      });
    }

    // Check existing allocation
    if (student.room) {
      return res.status(409).json({
        success: false,
        message: "Student already has a room allocated",
      });
    }

    // Check room maintenance status
    if (room.status === "Maintenance") {
      return res.status(400).json({
        success: false,
        message: "Cannot allocate a student to a maintenance room",
      });
    }

    // Check room capacity
    if (room.students.length >= room.capacity) {
      return res.status(409).json({
        success: false,
        message: "Room is already full",
      });
    }

    // Allocate student
    room.students.push(student._id);
    student.room = room._id;
    student.block = room.block;

    // Update room status
    room.status =
      room.students.length >= room.capacity
        ? "Occupied"
        : "Available";

    await room.save();
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Room allocated successfully",
      allocation: {
        student: {
          id: student._id,
          name: student.name,
          rollNumber: student.rollNumber,
        },
        room: {
          id: room._id,
          block: room.block,
          roomNumber: room.roomNumber,
          capacity: room.capacity,
          occupiedBeds: room.students.length,
          status: room.status,
        },
      },
    });

  } catch (error) {
    console.error("Room Allocation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to allocate room",
      error: error.message,
    });
  }
});

// UNASSIGN STUDENT FROM ROOM
router.post("/unassign", async (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required",
      });
    }

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Student ID",
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (!student.room) {
      return res.status(400).json({
        success: false,
        message: "Student does not have an allocated room",
      });
    }

    const room = await Room.findById(student.room);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Allocated room not found",
      });
    }

    // Remove student from room
    room.students = room.students.filter(
      (id) => id.toString() !== student._id.toString()
    );

    // Remove room from student
    student.room = null;
    student.block = undefined;

    // Update room status
    room.status =
      room.students.length === 0
        ? "Available"
        : "Occupied";

    await room.save();
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student unassigned successfully",
      studentId: student._id,
      roomId: room._id,
      remainingStudents: room.students.length,
      roomStatus: room.status,
    });

  } catch (error) {
    console.error("Room Unassignment Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to unassign student",
      error: error.message,
    });
  }
});

module.exports = router;
