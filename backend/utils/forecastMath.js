/**
 * Computes statistical demand forecast metrics from historical stock movements.
 * @param {object} params
 * @param {number} params.currentQty - Current quantity in stock
 * @param {number} params.reorderPoint - Configured reorder threshold
 * @param {Array<{type: string, quantity: number, createdAt?: Date|string}>} params.movements - Historical movements
 * @param {number} [params.windowDays=30] - Lookback window in days
 */
export function computeDemandForecast({
  currentQty,
  reorderPoint = 10,
  movements = [],
  windowDays = 30,
}) {
  const safeWindow = Math.max(1, windowDays);
  const outMovements = movements.filter((m) => m.type === "OUT" && m.quantity > 0);
  const totalOut = outMovements.reduce((sum, m) => sum + m.quantity, 0);
  const avgDailyBurn = Number((totalOut / safeWindow).toFixed(2));

  const daysUntilStockout =
    avgDailyBurn > 0 ? Math.max(0, Math.round(currentQty / avgDailyBurn)) : null;

  // Compare recent half of movements vs older half to detect trend direction
  const sorted = [...outMovements].sort(
    (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
  );
  let trendDirection = "STABLE";
  if (sorted.length >= 2) {
    const mid = Math.floor(sorted.length / 2);
    const olderAvg =
      sorted.slice(0, mid).reduce((s, m) => s + m.quantity, 0) / Math.max(1, mid);
    const recentAvg =
      sorted.slice(mid).reduce((s, m) => s + m.quantity, 0) /
      Math.max(1, sorted.length - mid);

    if (recentAvg > olderAvg * 1.15) trendDirection = "RISING";
    else if (recentAvg < olderAvg * 0.85) trendDirection = "DECLINING";
  }

  const multiplier = trendDirection === "RISING" ? 1.2 : trendDirection === "DECLINING" ? 0.85 : 1;
  const predictedDemand30d = Math.round(avgDailyBurn * 30 * multiplier);
  const targetStock = Math.max(reorderPoint * 2, predictedDemand30d);
  const recommendedReorderQty = Math.max(0, targetStock - currentQty);

  return {
    avgDailyBurn,
    daysUntilStockout,
    predictedDemand30d,
    recommendedReorderQty,
    trendDirection,
  };
}
