import { Router } from "express";
import { Lead } from "../models/Lead";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import {
  generateAutoReply,
  generateFollowupSuggestion,
} from "../services/ai";

const router = Router();

router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res) => {
  const leads = await Lead.find({ owner: req.userId }).sort({ createdAt: -1 });
  res.json(leads);
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const payload = { ...req.body, owner: req.userId };
    const lead = await Lead.create(payload);
    res.status(201).json(lead);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Failed to create lead" });
  }
});

router.patch("/:id", async (req: AuthRequest, res) => {
  const { id } = req.params;
  const update = req.body;
  const lead = await Lead.findOneAndUpdate(
    { _id: id, owner: req.userId },
    update,
    { new: true }
  );
  if (!lead) {
    return res.status(404).json({ message: "Lead not found" });
  }
  res.json(lead);
});

router.delete("/:id", async (req: AuthRequest, res) => {
  const { id } = req.params;
  const result = await Lead.findOneAndDelete({ _id: id, owner: req.userId });
  if (!result) {
    return res.status(404).json({ message: "Lead not found" });
  }
  res.status(204).send();
});

router.post("/:id/auto-reply", async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const lead = await Lead.findOne({ _id: id, owner: req.userId });
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }
    const reply = await generateAutoReply(lead);
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to generate auto-reply. Try again later." });
  }
});

router.post("/:id/followup-suggestion", async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const lead = await Lead.findOne({ _id: id, owner: req.userId });
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }
    const suggestion = await generateFollowupSuggestion(lead);
    res.json({ suggestion });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to generate follow-up suggestion. Try again later.",
    });
  }
});

export default router;


