import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    type: {
      type: String,
      enum: ["LOW_STOCK", "OUT_OF_STOCK", "DEMAND_SPIKE"],
      required: true,
    },
    message: { type: String, required: true },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Alert", alertSchema);
