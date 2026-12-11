import express from "express";
import { z } from "zod";
import User from "../models/User.js";
import { authenticate, checkRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = express.Router();

const roleSchema = z.object({
  role: z.enum(["admin", "manager", "staff"]),
});

router.get("/", authenticate, checkRole("admin", "manager"), async (_req, res) => {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  return res.json({ users });
});

router.patch("/:id/role", authenticate, checkRole("admin"), validateBody(roleSchema), async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true }
  ).select("-passwordHash");

  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json({ user });
});

export default router;
