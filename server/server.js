
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const Groq = require("groq-sdk");
const connectDB = require("./config/db");

// Import Routes
const complaintRoutes = require("./routes/complaintRoutes");
const roomRoutes = require("./routes/roomRoutes");
const studentRoutes = require("./routes/studentRoutes");
const allocationRoutes = require("./routes/allocationRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const presenceRoutes = require("./routes/presenceRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
// Initialize Express App
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/complaints", complaintRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/allocation", allocationRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/presence", presenceRoutes);
app.use("/api/dashboard", dashboardRoutes);
// Home Route
app.get("/", (req, res) => {
  res.send("Welcome to HostelSense AI Backend!");
});

// Groq AI Setup
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// AI Test Route
app.get("/api/ai/test", (req, res) => {
  res.json({
    success: true,
    message: "AI route is working",
    apiKeyConfigured: Boolean(process.env.GROQ_API_KEY),
  });
});

// AI Complaint Analysis Route
app.post("/api/ai/analyze-complaint", async (req, res) => {
  try {
    const { description } = req.body;

    if (typeof description !== "string" || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid complaint description",
      });
    }

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",

      messages: [
        {
          role: "system",
          content: `Analyze the hostel complaint and return only JSON:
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

    res.status(200).json({
      success: true,
      category: result.category,
      priority: result.priority,
      suggestedSolution: result.suggestedSolution,
      wardenResponse: result.wardenResponse,
    });

  } catch (error) {
    console.error("Groq AI Error:", error.message);

    res.status(500).json({
      success: false,
      message: "AI complaint analysis failed",
      error: error.message,
    });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`HostelSense AI Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
