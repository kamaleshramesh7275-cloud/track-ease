import request from "supertest";
import app from "../Server.js";

describe("TRACK EASE API", () => {
  test("GET /api/health returns service status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("track-ease-backend");
  });

  test("GET /api/products rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/products");
    expect(res.statusCode).toBe(401);
  });

  test("POST /api/auth/register validates request body with Zod", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "not-an-email",
      password: "123",
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });
});
