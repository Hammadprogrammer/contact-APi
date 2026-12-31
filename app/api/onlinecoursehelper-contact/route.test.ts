import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { POST } from "./route";

vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn() },
}));

const createRequest = (body: string) =>
  new NextRequest("http://localhost/api/onlinecoursehelper-contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });

const mockSendMail = () => {
  const sendMail = vi.fn().mockResolvedValue({});
  vi.mocked(nodemailer.createTransport).mockReturnValue({ sendMail } as never);
  return sendMail;
};

describe("POST /api/onlinecoursehelper-contact", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(createRequest("{"));
    expect(response.status).toBe(400);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("returns 400 when a required field is missing", async () => {
    const response = await POST(
      createRequest(JSON.stringify({ name: "Ali", email: "ali@example.com" }))
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Name, Email, and Phone are required",
    });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("sends the email when message is omitted", async () => {
    const sendMail = mockSendMail();
    const response = await POST(
      createRequest(
        JSON.stringify({ name: "Ali", email: "ali@example.com", phone: "+923001234567" })
      )
    );
    expect(response.status).toBe(200);
    expect(sendMail).toHaveBeenCalledOnce();
    expect(sendMail.mock.calls[0][0].html).toContain("No message included");
  });

  it("escapes HTML in user input", async () => {
    const sendMail = mockSendMail();
    await POST(
      createRequest(
        JSON.stringify({
          name: "<b>Ali</b>",
          email: "ali@example.com",
          phone: "123",
          message: "<script>x</script>",
        })
      )
    );
    const html: string = sendMail.mock.calls[0][0].html;
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("returns 500 when sending fails", async () => {
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: vi.fn().mockRejectedValue(new Error("smtp down")),
    } as never);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(
      createRequest(JSON.stringify({ name: "Ali", email: "a@b.com", phone: "123" }))
    );
    expect(response.status).toBe(500);
  });
});
