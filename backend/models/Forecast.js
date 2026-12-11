import mongoose from "mongoose";

const forecastSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    avgDailyBurn: { type: Number, default: 0 },
    daysUntilStockout: { type: Number, default: null },
    predictedDemand30d: { type: Number, default: 0 },
    recommendedReorderQty: { type: Number, default: 0 },
    trendDirection: {
      type: String,
      enum: ["RISING", "STABLE", "DECLINING"],
      default: "STABLE",
    },
    aiSummary: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Forecast", forecastSchema);
