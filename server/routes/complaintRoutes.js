
const express = require("express");
const mongoose = require("mongoose");
const Groq = require("groq-sdk");

const Complaint = require("../models/Complaint");

const router = express.Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// GET ALL COMPLAINTS + SEARCH + FILTER
router.get("/", async (req, res) => {
  try {
    const { status, category, priority, search } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    if (search) {
      filter.$or = [
        { student: { $regex: search, $options: "i" } },
        { room: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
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

// GET SINGLE COMPLAINT
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaint",
      error: error.message,
    });
  }
});

// CREATE COMPLAINT WITH AI ANALYSIS
router.post("/", async (req, res) => {
  try {
    const {
      student,
      room,
      description,
    } = req.body;

    if (
      !student?.trim() ||
      !room?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Student, room and description are required",
      });
    }

    let aiResult = {
      category: "Other",
      priority: "Medium",
      suggestedSolution: "Warden should review this complaint.",
      wardenResponse: "Your complaint has been submitted successfully.",
    };

    // AI ANALYSIS
    if (process.env.GROQ_API_KEY) {
      try {
        const response = await groq.chat.completions.create({
          model: "openai/gpt-oss-120b",

          messages: [
            {
              role: "system",
              content: `Analyze the hostel complaint.
              Return only valid JSON:
              {
                "category": "Electricity",
                "priority": "High",
                "suggestedSolution": "Practical solution",
                "wardenResponse": "Professional response"
              }
              Category: Electricity, Water, Cleaning, Maintenance, Other.
              Priority: Low, Medium, High, Urgent.`,
            },
            {
              role: "user",
              content: description,
            },
          ],

          response_format: {
            type: "json_object",
          },

          temperature: 0.3,
        });

        const result = JSON.parse(
          response.choices[0].message.content
        );

        const categories = [
          "Electricity",
          "Water",
          "Cleaning",
          "Maintenance",
          "Other",
        ];

        const priorities = [
          "Low",
          "Medium",
          "High",
          "Urgent",
        ];

        aiResult = {
          category: categories.includes(result.category)
            ? result.category
            : "Other",

          priority: priorities.includes(result.priority)
            ? result.priority
            : "Medium",

          suggestedSolution:
            result.suggestedSolution || "",

          wardenResponse:
            result.wardenResponse || "",
        };

      } catch (aiError) {
        console.error("AI Analysis Error:", aiError.message);
      }
    }

    // SAVE COMPLAINT
    const complaint = await Complaint.create({
      student,
      room,
      description,
      ...aiResult,
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint,
      aiAnalysisAvailable: Boolean(process.env.GROQ_API_KEY),
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to create complaint",
      error: error.message,
    });
  }
});

// UPDATE COMPLAINT STATUS
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (!["Pending", "In Progress", "Resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status",
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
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
    return res.status(400).json({
      success: false,
      message: "Failed to update complaint status",
      error: error.message,
    });
  }
});

// DELETE COMPLAINT
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await Complaint.findByIdAndDelete(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Complaint deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete complaint",
      error: error.message,
    });
  }
});

module.exports = router;
