import { computeDemandForecast } from "../utils/forecastMath.js";

describe("computeDemandForecast", () => {
  test("calculates burn rate, stockout days, and rising trend", () => {
    const movements = [
      { type: "OUT", quantity: 5, createdAt: "2026-12-01T10:00:00Z" },
      { type: "OUT", quantity: 5, createdAt: "2026-12-02T10:00:00Z" },
      { type: "OUT", quantity: 20, createdAt: "2026-12-05T10:00:00Z" },
      { type: "OUT", quantity: 30, createdAt: "2026-12-08T10:00:00Z" },
    ];

    const result = computeDemandForecast({
      currentQty: 20,
      reorderPoint: 15,
      movements,
      windowDays: 30,
    });

    expect(result.avgDailyBurn).toBe(2);
    expect(result.daysUntilStockout).toBe(10);
    expect(result.trendDirection).toBe("RISING");
    expect(result.predictedDemand30d).toBe(72);
    expect(result.recommendedReorderQty).toBe(52);
  });

  test("handles zero movements gracefully", () => {
    const result = computeDemandForecast({
      currentQty: 25,
      reorderPoint: 10,
      movements: [],
      windowDays: 30,
    });

    expect(result.avgDailyBurn).toBe(0);
    expect(result.daysUntilStockout).toBeNull();
    expect(result.trendDirection).toBe("STABLE");
    expect(result.recommendedReorderQty).toBe(0);
  });
});
