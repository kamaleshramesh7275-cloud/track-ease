import express from "express";
import Product from "../models/Product.js";
import StockMovement from "../models/StockMovement.js";
import Forecast from "../models/Forecast.js";
import { authenticate, checkRole } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/aiLimiter.js";
import { getGeminiClient } from "../config/gemini.js";
import { computeDemandForecast } from "../utils/forecastMath.js";
import { emitRealtime } from "../utils/notify.js";

const router = express.Router();

router.get("/", authenticate, async (_req, res) => {
  const forecasts = await Forecast.find()
    .populate("product", "sku name category quantity reorderPoint unitPrice")
    .sort({ updatedAt: -1 });
  return res.json({ forecasts });
});

router.post(
  "/generate/:productId",
  authenticate,
  checkRole("admin", "manager"),
  aiLimiter,
  async (req, res) => {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const movements = await StockMovement.find({
      product: product._id,
      createdAt: { $gte: since },
    }).sort({ createdAt: 1 });

    const stats = computeDemandForecast({
      currentQty: product.quantity,
      reorderPoint: product.reorderPoint,
      movements,
      windowDays: 30,
    });

    let aiSummary = `Trend is ${stats.trendDirection}. Avg daily burn: ${stats.avgDailyBurn} units/day. Recommended reorder: ${stats.recommendedReorderQty} units.`;

    const gemini = getGeminiClient();
    if (gemini) {
      try {
        const prompt = [
          `You are an inventory demand analyst for TRACK EASE.`,
          `Product: ${product.name} (SKU: ${product.sku}, Category: ${product.category})`,
          `Current Stock: ${product.quantity}, Reorder Point: ${product.reorderPoint}`,
          `30-Day Avg Daily Burn: ${stats.avgDailyBurn}, Trend: ${stats.trendDirection}`,
          `Estimated Days Until Stockout: ${stats.daysUntilStockout ?? "N/A"}`,
          `Predicted 30-Day Demand: ${stats.predictedDemand30d}, Recommended Reorder: ${stats.recommendedReorderQty}`,
          `Provide a concise 2-sentence actionable restock recommendation.`,
        ].join("\n");

        const response = await gemini.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
        });
        if (response?.text) aiSummary = response.text.trim();
      } catch {
        // Keep statistical summary fallback if Gemini call fails
      }
    }

    const forecast = await Forecast.findOneAndUpdate(
      { product: product._id },
      { ...stats, aiSummary, product: product._id },
      { upsert: true, new: true }
    ).populate("product", "sku name category quantity reorderPoint unitPrice");

    emitRealtime("forecast:ready", { forecast });
    return res.json({ forecast });
  }
);

export default router;
