const express = require("express");
const Contact = require("../models/Contact");

const router = express.Router();

// POST /contact
router.post("/", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Name, email, and message are required." });
  }

  if (message.trim().length < 10) {
    return res.status(400).json({ message: "Message must be at least 10 characters." });
  }

  try {
    const contact = new Contact({ name, email, message });
    await contact.save();
    return res.status(201).json({ message: "Message received! We'll get back to you soon." });
  } catch (err) {
    console.error("Contact save error:", err);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
});

module.exports = router;
