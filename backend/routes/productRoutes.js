import express from "express";
import { z } from "zod";
import Product from "../models/Product.js";
import Alert from "../models/Alert.js";
import { authenticate, checkRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { upload } from "../middleware/upload.js";
import cloudinary, { configureCloudinary } from "../config/cloudinary.js";
import { emitRealtime } from "../utils/notify.js";

const router = express.Router();

const productSchema = z.object({
  sku: z.string().min(2).max(40),
  name: z.string().min(2).max(120),
  category: z.string().min(2).max(80),
  quantity: z.coerce.number().int().min(0).default(0),
  reorderPoint: z.coerce.number().int().min(0).default(10),
  unitPrice: z.coerce.number().min(0),
  supplier: z.string().max(120).optional(),
  imageUrl: z.string().optional(),
});

async function uploadToCloudinary(file) {
  if (!file || !configureCloudinary()) return "";
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "track-ease/products" },
      (err, result) => {
        if (err) return reject(err);
        resolve(result?.secure_url || "");
      }
    );
    stream.end(file.buffer);
  });
}

async function syncStockAlert(product) {
  if (product.quantity <= product.reorderPoint) {
    const type = product.quantity === 0 ? "OUT_OF_STOCK" : "LOW_STOCK";
    const alert = await Alert.create({
      product: product._id,
      type,
      message: `${product.name} (${product.sku}) is ${type === "OUT_OF_STOCK" ? "out of stock" : `below reorder point (${product.quantity}/${product.reorderPoint})`}.`,
    });
    emitRealtime("alert:new", { alert, product });
  }
}

router.get("/", authenticate, async (req, res) => {
  const { search = "", category = "" } = req.query;
  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
    ];
  }
  if (category) filter.category = category;

  const products = await Product.find(filter).sort({ updatedAt: -1 });
  return res.json({ products });
});

router.get("/:id", authenticate, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  return res.json({ product });
});

router.post(
  "/",
  authenticate,
  checkRole("admin", "manager"),
  upload.single("image"),
  validateBody(productSchema),
  async (req, res) => {
    try {
      const existing = await Product.findOne({ sku: req.body.sku.toUpperCase() });
      if (existing) return res.status(409).json({ error: "SKU already exists" });

      const uploadedUrl = await uploadToCloudinary(req.file);
      const product = await Product.create({
        ...req.body,
        imageUrl: uploadedUrl || req.body.imageUrl || "",
        createdBy: req.user.id,
      });

      await syncStockAlert(product);
      emitRealtime("stock:updated", { action: "created", product });
      return res.status(201).json({ product });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
);

router.put(
  "/:id",
  authenticate,
  checkRole("admin", "manager"),
  validateBody(productSchema.partial()),
  async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ error: "Product not found" });
    await syncStockAlert(product);
    emitRealtime("stock:updated", { action: "updated", product });
    return res.json({ product });
  }
);

router.delete("/:id", authenticate, checkRole("admin", "manager"), async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  emitRealtime("stock:updated", { action: "deleted", productId: req.params.id });
  return res.json({ message: "Product deleted" });
});

export default router;
