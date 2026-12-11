import express from "express";
import Product from "../models/Product.js";
import Alert from "../models/Alert.js";
import StockMovement from "../models/StockMovement.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.get("/summary", authenticate, async (_req, res) => {
  const products = await Product.find();
  const totalSkus = products.length;
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalValue = Number(
    products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0).toFixed(2)
  );
  const lowStockItems = products.filter((p) => p.quantity <= p.reorderPoint);

  const categoryMap = {};
  for (const p of products) {
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = { category: p.category, skus: 0, units: 0, value: 0 };
    }
    categoryMap[p.category].skus += 1;
    categoryMap[p.category].units += p.quantity;
    categoryMap[p.category].value = Number(
      (categoryMap[p.category].value + p.quantity * p.unitPrice).toFixed(2)
    );
  }

  const recentAlerts = await Alert.find({ resolved: false })
    .populate("product", "sku name quantity reorderPoint")
    .sort({ createdAt: -1 })
    .limit(10);

  const recentMovements = await StockMovement.find()
    .populate("product", "sku name")
    .sort({ createdAt: -1 })
    .limit(8);

  return res.json({
    kpis: {
      totalSkus,
      totalUnits,
      totalValue,
      lowStockCount: lowStockItems.length,
    },
    categories: Object.values(categoryMap),
    lowStockItems,
    recentAlerts,
    recentMovements,
  });
});

router.patch("/alerts/:id/resolve", authenticate, async (req, res) => {
  const alert = await Alert.findByIdAndUpdate(
    req.params.id,
    { resolved: true },
    { new: true }
  );
  if (!alert) return res.status(404).json({ error: "Alert not found" });
  return res.json({ alert });
});

export default router;
