
const express = require("express");

const Student = require("../models/Student");
const Room = require("../models/Room");
const Complaint = require("../models/Complaint");
const Leave = require("../models/Leave");
const Presence = require("../models/Presence");

const router = express.Router();

// MAIN DASHBOARD
router.get("/", async (req, res) => {
  try {
    const today = new Date();

    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // STUDENT STATISTICS
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({
      status: "Active",
    });

    // ROOM STATISTICS
    const totalRooms = await Room.countDocuments();

    const roomStats = await Room.aggregate([
      {
        $group: {
          _id: null,
          totalCapacity: { $sum: "$capacity" },
          occupiedBeds: { $sum: { $size: "$students" } },
          availableBeds: {
            $sum: {
              $subtract: [
                "$capacity",
                { $size: "$students" },
              ],
            },
          },
        },
      },
    ]);

    const roomData = roomStats[0] || {
      totalCapacity: 0,
      occupiedBeds: 0,
      availableBeds: 0,
    };

    const availableRooms = await Room.countDocuments({
      status: "Available",
    });

    const occupiedRooms = await Room.countDocuments({
      status: "Occupied",
    });

    // COMPLAINT STATISTICS
    const totalComplaints = await Complaint.countDocuments();

    const pendingComplaints = await Complaint.countDocuments({
      status: "Pending",
    });

    const urgentComplaints = await Complaint.countDocuments({
      priority: "Urgent",
      status: { $ne: "Resolved" },
    });

    const resolvedComplaints = await Complaint.countDocuments({
      status: "Resolved",
    });

    // LEAVE STATISTICS
    const totalLeaves = await Leave.countDocuments();

    const pendingLeaves = await Leave.countDocuments({
      status: "Pending",
    });

    const approvedLeavesToday = await Leave.countDocuments({
      status: "Approved",
      fromDate: { $lte: endOfDay },
      toDate: { $gte: startOfDay },
    });

    // PRESENCE STATISTICS
    const todayPresence = await Presence.countDocuments({
      checkInTime: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      verificationStatus: "Verified",
    });

    // BLOCK-WISE ROOM STATISTICS
    const blockStats = await Room.aggregate([
      {
        $group: {
          _id: "$block",
          totalRooms: { $sum: 1 },
          totalCapacity: { $sum: "$capacity" },
          occupiedBeds: { $sum: { $size: "$students" } },
        },
      },
      {
        $project: {
          block: "$_id",
          _id: 0,
          totalRooms: 1,
          totalCapacity: 1,
          occupiedBeds: 1,
          availableBeds: {
            $subtract: ["$totalCapacity", "$occupiedBeds"],
          },
        },
      },
      {
        $sort: { block: 1 },
      },
    ]);

    // RECENT COMPLAINTS
    const recentComplaints = await Complaint.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("student room category priority status description createdAt");

    // RECENT LEAVE APPLICATIONS
    const recentLeaves = await Leave.find()
      .populate("student", "name rollNumber")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("student leaveType fromDate toDate status createdAt");

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",

      statistics: {
        students: {
          total: totalStudents,
          active: activeStudents,
        },

        rooms: {
          total: totalRooms,
          available: availableRooms,
          occupied: occupiedRooms,
          totalCapacity: roomData.totalCapacity,
          occupiedBeds: roomData.occupiedBeds,
          availableBeds: roomData.availableBeds,
        },

        complaints: {
          total: totalComplaints,
          pending: pendingComplaints,
          urgent: urgentComplaints,
          resolved: resolvedComplaints,
        },

        leaves: {
          total: totalLeaves,
          pending: pendingLeaves,
          approvedToday: approvedLeavesToday,
        },

        presence: {
          verifiedToday: todayPresence,
        },
      },

      blockStats,
      recentComplaints,
      recentLeaves,
    });

  } catch (error) {
    console.error("Dashboard Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
      error: error.message,
    });
  }
});

module.exports = router;
