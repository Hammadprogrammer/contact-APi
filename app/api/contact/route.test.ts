// Runtime validation coverage for contact API request validation
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { POST } from "./route";

vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn() },
}));

const createRequest = (body: string) =>
  new NextRequest("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(createRequest("{"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Request body must contain valid JSON",
    });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("returns 400 when the JSON body is not an object", async () => {
    const response = await POST(createRequest("null"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Request body must be a JSON object",
    });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("returns 400 when a required field is blank", async () => {
    const response = await POST(
      createRequest(
        JSON.stringify({ fullName: " ", email: "person@example.com", whatsapp: "123" })
      )
    );

    expect(response.status).toBe(400);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });
});
