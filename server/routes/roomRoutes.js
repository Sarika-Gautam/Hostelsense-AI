
const express = require("express");
const mongoose = require("mongoose");
const Room = require("../models/Room");

const router = express.Router();

// =====================================
// GET ALL ROOMS + FILTER
// =====================================
router.get("/", async (req, res) => {
  try {
    const { block, status } = req.query;

    const filter = {};

    if (block) {
      filter.block = block.toUpperCase();
    }

    if (status) {
      filter.status = status;
    }

    const rooms = await Room.find(filter).sort({
      block: 1,
      roomNumber: 1,
    });

    return res.status(200).json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch rooms",
      error: error.message,
    });
  }
});

// =====================================
// GET ROOM BY ID
// =====================================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    return res.status(200).json({
      success: true,
      room,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch room",
      error: error.message,
    });
  }
});

// =====================================
// CREATE ROOM
// =====================================
router.post("/", async (req, res) => {
  try {
    const {
      block,
      roomNumber,
      floor,
      capacity = 2,
    } = req.body;

    if (
      !block ||
      !roomNumber ||
      floor === undefined ||
      floor === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Block, room number and floor are required",
      });
    }

    const room = await Room.create({
      block,
      roomNumber,
      floor,
      capacity,
    });

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    // Duplicate room validation
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This room already exists in this block",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Failed to create room",
      error: error.message,
    });
  }
});

// =====================================
// UPDATE ROOM
// =====================================
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const allowedFields = [
      "block",
      "roomNumber",
      "floor",
      "capacity",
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
        message: "No valid fields provided for update",
      });
    }

    const room = await Room.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Room updated successfully",
      room,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This room number already exists in this block",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Failed to update room",
      error: error.message,
    });
  }
});

// =====================================
// DELETE ROOM
// =====================================
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    if (room.students && room.students.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a room with allocated students",
      });
    }

    await room.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete room",
      error: error.message,
    });
  }
});

module.exports = router;
