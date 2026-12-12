
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json({ limit: "1mb" }));

// =====================================
// MYSQL DATABASE CONNECTION
// =====================================

require("./config/db");

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
  res.send("MindMate Backend Running Successfully!");
});

// =====================================
// MODULE 05 - CAREGIVER ASSISTANT
// GEMINI AI INSTRUCTIONS
// =====================================

const caregiverInstructions = `
You are MindMate Caregiver Assistant.

Help caregivers and family members of people with dementia
and cognitive impairments.

Your responsibilities:
1. Explain dementia care in simple English.
2. Suggest safe memory and cognitive activities.
3. Provide communication techniques.
4. Help create daily routines.
5. Suggest ways to handle confusion and anxiety.
6. Encourage patience, dignity and emotional support.

Safety:
- Never diagnose medical conditions.
- Never prescribe medicines.
- Do not claim activities cure dementia.
- Recommend qualified medical professionals for health concerns.
- Sudden confusion, weakness, difficulty speaking or breathing
  problems require urgent medical assessment.
- Never recommend frightening, punishing or restraining patients.

Use friendly, simple English and practical examples.
`;

// =====================================
// CAREGIVER CHAT API
// =====================================

app.post("/api/caregiver/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        message: "Please enter a valid question."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: "Gemini API key is missing in backend .env."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const validHistory = Array.isArray(history)
      ? history
          .filter(
            item =>
              item &&
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string"
          )
          .slice(-10)
      : [];

    const conversation = validHistory
      .map(item =>
        `${item.role === "assistant" ? "Assistant" : "Caregiver"}: ${item.content}`
      )
      .join("\n\n");

    const prompt = `
${caregiverInstructions}

Previous conversation:
${conversation || "No previous conversation."}

Caregiver's latest question:
${message.trim()}

Respond helpfully and clearly.
`;

    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash-lite",
      contents: prompt,
      config: {
        temperature: 0.4,
        maxOutputTokens: 1000
      }
    });

    const reply = result.text;

    if (!reply || !reply.trim()) {
      return res.status(502).json({
        message: "Gemini did not return a response."
      });
    }

    return res.status(200).json({
      reply: reply.trim()
    });

  } catch (error) {
    console.error("GEMINI API ERROR:", error.message);
    console.error("Status:", error.status);
    console.error("Code:", error.code);

    if (res.headersSent) return;

    return res.status(error.status || 500).json({
      message: error.message || "Unable to generate a response."
    });
  }
});

// =====================================
// PERSONALIZED COGNITIVE PERFORMANCE
// PREDICTION - MACHINE LEARNING API
// =====================================

app.post("/api/cognitive/predict", async (req, res) => {

  try {

    const { history } = req.body;

    // Validate activity history
    if (!Array.isArray(history)) {
      return res.status(400).json({
        message: "Invalid activity history."
      });
    }

    // Keep only valid activity records
    const validHistory = history.filter(item => {

      if (!item || typeof item !== "object") {
        return false;
      }

      const score = Number(item.score);
      const total = Number(item.total);

      return (
        Number.isFinite(score) &&
        Number.isFinite(total) &&
        total > 0 &&
        score >= 0 &&
        score <= total &&
        item.completed !== false
      );
    });

    if (validHistory.length < 5) {
      return res.status(200).json({
        status: "insufficient_data",
        message: "Complete at least 5 activities to generate a preliminary prediction.",
        activities_required: 5,
        activities_available: validHistory.length
      });
    }

    // Send activity history to Python ML service
    const response = await fetch(
      "http://127.0.0.1:8000/predict",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          history: validHistory
        }),

        signal: AbortSignal.timeout(10000)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        message: "Python ML service returned an error."
      });
    }

    return res.status(200).json(result);

  } catch (error) {

    console.error(
      "COGNITIVE PREDICTION ERROR:",
      error.message
    );

    return res.status(503).json({
      message: "Machine learning service is unavailable. Please start the Python ML server."
    });

  }

});

// =====================================
// START BACKEND SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log("------------------------------------");
  console.log("MindMate Backend Started");
  console.log(`Server running on port ${PORT}`);
  console.log("Caregiver Assistant API: Ready");
  console.log("Cognitive Prediction API: Ready");
  console.log("------------------------------------");

});
