import { describe, it, expect, vi } from "vitest"

describe("GET /api/health", () => {
  it("returns healthy status", async () => {
    const url = "/api/health"
    const response = await fetch(url, { method: "GET" })
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data).toEqual({ status: "healthy" })
  })
})