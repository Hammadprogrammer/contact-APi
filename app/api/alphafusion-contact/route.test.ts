import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { POST } from "./route";

vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn() },
}));

const createRequest = (body: string) =>
  new NextRequest("http://localhost/api/alphafusion-contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });

const valid = {
  fullName: "Jane Doe",
  email: "jane@company.com",
  projectDetails: "Need a new website",
  consent: true,
};

const mockSendMail = () => {
  const sendMail = vi.fn().mockResolvedValue({});
  vi.mocked(nodemailer.createTransport).mockReturnValue({ sendMail } as never);
  return sendMail;
};

describe("POST /api/alphafusion-contact", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(createRequest("{"));
    expect(response.status).toBe(400);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("returns 400 when project details are missing", async () => {
    const response = await POST(
      createRequest(JSON.stringify({ ...valid, projectDetails: "  " }))
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Full Name, Email Address, and Project Details are required",
    });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("returns 400 when consent is not given", async () => {
    const response = await POST(
      createRequest(JSON.stringify({ ...valid, consent: false }))
    );
    expect(response.status).toBe(400);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("returns 400 when an optional field is not a string", async () => {
    const response = await POST(
      createRequest(JSON.stringify({ ...valid, budget: 5000 }))
    );
    expect(response.status).toBe(400);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("sends the email with only required fields", async () => {
    const sendMail = mockSendMail();
    const response = await POST(createRequest(JSON.stringify(valid)));
    expect(response.status).toBe(200);
    expect(sendMail).toHaveBeenCalledOnce();
    const mail = sendMail.mock.calls[0][0];
    expect(mail.subject).toContain("General Enquiry");
    expect(mail.html).toContain("Not provided");
  });

  it("includes all fields and escapes HTML", async () => {
    const sendMail = mockSendMail();
    await POST(
      createRequest(
        JSON.stringify({
          ...valid,
          company: "Acme <b>Inc</b>",
          service: "Web Development",
          budget: "$5,000 – $15,000",
          timeline: "1 – 3 months",
          projectDetails: "<script>x</script>",
        })
      )
    );
    const mail = sendMail.mock.calls[0][0];
    expect(mail.subject).toContain("Web Development");
    expect(mail.html).toContain("Acme &lt;b&gt;Inc&lt;/b&gt;");
    expect(mail.html).toContain("1 – 3 months");
    expect(mail.html).not.toContain("<script>");
  });

  it("returns 500 when sending fails", async () => {
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: vi.fn().mockRejectedValue(new Error("smtp down")),
    } as never);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(createRequest(JSON.stringify(valid)));
    expect(response.status).toBe(500);
  });
});
