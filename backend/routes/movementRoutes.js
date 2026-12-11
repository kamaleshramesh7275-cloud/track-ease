import express from "express";
import { z } from "zod";
import Product from "../models/Product.js";
import StockMovement from "../models/StockMovement.js";
import Alert from "../models/Alert.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { emitRealtime } from "../utils/notify.js";

const router = express.Router();

const movementSchema = z.object({
  productId: z.string().min(1),
  type: z.enum(["IN", "OUT", "ADJUST"]),
  quantity: z.coerce.number().int().min(1),
  reason: z.string().max(240).optional(),
});

router.get("/", authenticate, async (req, res) => {
  const filter = req.query.productId ? { product: req.query.productId } : {};
  const movements = await StockMovement.find(filter)
    .populate("product", "sku name")
    .populate("performedBy", "name email")
    .sort({ createdAt: -1 })
    .limit(100);

  return res.json({ movements });
});

router.post("/", authenticate, validateBody(movementSchema), async (req, res) => {
  const { productId, type, quantity, reason } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  let nextQty = product.quantity;
  if (type === "IN") nextQty += quantity;
  else if (type === "OUT") {
    if (product.quantity < quantity) {
      return res.status(400).json({ error: "Insufficient stock for OUT movement" });
    }
    nextQty -= quantity;
  } else if (type === "ADJUST") {
    nextQty = quantity;
  }

  product.quantity = nextQty;
  await product.save();

  const movement = await StockMovement.create({
    product: product._id,
    type,
    quantity,
    reason: reason || "",
    performedBy: req.user.id,
  });

  if (product.quantity <= product.reorderPoint) {
    const alertType = product.quantity === 0 ? "OUT_OF_STOCK" : "LOW_STOCK";
    const alert = await Alert.create({
      product: product._id,
      type: alertType,
      message: `${product.name} (${product.sku}) stock is ${product.quantity} (reorder point: ${product.reorderPoint}).`,
    });
    emitRealtime("alert:new", { alert, product });
  }

  emitRealtime("stock:updated", { action: "movement", product, movement });
  return res.status(201).json({ movement, product });
});

export default router;
