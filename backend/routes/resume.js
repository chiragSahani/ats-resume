const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Multer: memory storage, PDF only, max 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."), false);
    }
  },
});

// Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// POST /resume/upload
router.post("/upload", authMiddleware, upload.single("resume"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No resume file uploaded. Please attach a PDF." });
  }

  try {
    const parsed = await pdfParse(req.file.buffer);
    const text = parsed.text.trim();

    if (!text || text.length < 50) {
      return res.status(422).json({ message: "Could not extract meaningful text from the PDF. Please ensure it is not a scanned image." });
    }

    return res.status(200).json({ text });
  } catch (err) {
    console.error("PDF parse error:", err);
    return res.status(500).json({ message: "Failed to parse PDF. Please try a different file." });
  }
});

// POST /resume/analyze
router.post("/analyze", authMiddleware, async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  if (!resumeText || !jobDescription) {
    return res.status(400).json({ message: "resumeText and jobDescription are required." });
  }

  const prompt = `
You are an expert ATS (Applicant Tracking System) resume analyzer. Analyze the resume against the job description and return ONLY a valid JSON object — no markdown, no code fences, no extra text.

The JSON must have exactly these keys:

{
  "compatibility_score": <integer 0-100>,
  "resume_skills": [<list of skills/technologies found in the resume>],
  "job_description_skills": [<list of skills/technologies required by the job description>],
  "missing_skills": {
    "from_resume_for_job_description": [<skills in job description but NOT in resume>],
    "from_job_description_for_resume": [<skills in resume but NOT in job description>]
  },
  "ats_optimization_tips": [<3-5 actionable ATS tips as plain strings>],
  "ats_optimized_bullet_point_improvements": [
    {
      "original_summary": "<original bullet or section from resume>",
      "reasoning": "<why this needs improvement>",
      "suggested_bullets": ["<improved bullet 1>", "<improved bullet 2>"]
    }
  ],
  "overall_assessment": "<2-3 sentence overall evaluation>"
}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return only the JSON object. No explanation, no markdown, no code fences.
`.trim();

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    // Strip markdown code fences if Gemini wraps in them
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let analysis;
    try {
      analysis = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("JSON parse failed. Raw Gemini response:", rawText);
      return res.status(502).json({
        message: "AI returned an unexpected format. Please try again.",
        raw: rawText,
      });
    }

    return res.status(200).json({
      success: true,
      suggestions: {
        analysis,
      },
    });
  } catch (err) {
    console.error("Gemini API error:", err);
    return res.status(500).json({ message: "AI analysis failed. Please try again later." });
  }
});

// Multer error handler
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "File too large. Maximum size is 10MB." });
    }
  }
  if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
});

module.exports = router;
