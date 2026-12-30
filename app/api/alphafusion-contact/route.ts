import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Escape user input before putting it into the email HTML
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const REQUIRED_FIELDS = ["fullName", "email", "projectDetails"] as const;
const OPTIONAL_FIELDS = ["company", "service", "budget", "timeline"] as const;

export async function POST(req: NextRequest) {
  let data: unknown;

  try {
    data = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Request body must contain valid JSON" },
      { status: 400 }
    );
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return NextResponse.json(
      { message: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const body = data as Record<string, unknown>;

  // VALIDATION: full name, email, project details required
  for (const field of REQUIRED_FIELDS) {
    const value = body[field];
    if (typeof value !== "string" || !value.trim()) {
      return NextResponse.json(
        { message: "Full Name, Email Address, and Project Details are required" },
        { status: 400 }
      );
    }
  }

  // Optional fields: may be missing/empty, but must be strings if sent
  for (const field of OPTIONAL_FIELDS) {
    const value = body[field];
    if (value !== undefined && value !== null && typeof value !== "string") {
      return NextResponse.json(
        { message: `${field} must be a string` },
        { status: 400 }
      );
    }
  }

  if (body.consent !== true) {
    return NextResponse.json(
      { message: "You must agree to be contacted before submitting" },
      { status: 400 }
    );
  }

  const fullName = (body.fullName as string).trim();
  const email = (body.email as string).trim();
  const projectDetails = (body.projectDetails as string).trim();
  const optional = (field: (typeof OPTIONAL_FIELDS)[number]) => {
    const value = body[field];
    return typeof value === "string" && value.trim()
      ? escapeHtml(value.trim())
      : "<em>Not provided</em>";
  };

  const rows: [string, string][] = [
    ["Full Name", escapeHtml(fullName)],
    ["Email Address", escapeHtml(email)],
    ["Company / Organisation", optional("company")],
    ["Service of Interest", optional("service")],
    ["Budget Range", optional("budget")],
    ["Timeline", optional("timeline")],
    ["Project Details", escapeHtml(projectDetails).replace(/\n/g, "<br>")],
  ];

  const rowsHtml = rows
    .map(
      ([label, value], i) => `
                <tr style="background-color: ${i % 2 === 0 ? "#f8f9fa" : "#ffffff"};">
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; font-weight: bold; color: #555555; width: 35%; vertical-align: top;">${label}:</td>
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; color: #333333; line-height: 1.5;">${value}</td>
                </tr>`
    )
    .join("");

  const service = typeof body.service === "string" && body.service.trim()
    ? body.service.trim().replace(/[\r\n]/g, " ")
    : "General Enquiry";

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const recipients = [
      "info@alphafusionltd.com",
      "Syedukasha96@gmail.com"
    ];

    await transporter.sendMail({
      // Strip quotes/newlines so the display name can't break the header
      from: `"${fullName.replace(/["\r\n]/g, "")}" <${process.env.EMAIL_USER}>`,
      replyTo: email,
      to: recipients.join(", "),
      subject: `New Project Brief from Alpha Fusion: ${service}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #f9f9f9;">
          <!-- Header -->
          <div style="background-color: #111111; padding: 25px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1px;">ALPHA FUSION</h1>
            <p style="color: #d0d0d0; margin: 5px 0 0 0; font-size: 14px;">New Project Brief Received</p>
          </div>

          <!-- Main Content -->
          <div style="padding: 30px; background-color: #ffffff;">
            <p style="font-size: 16px; color: #333333; margin-top: 0;">You have received a new project brief. Here are the details:</p>

            <div style="margin: 20px 0; border: 1px solid #eeeeee; border-radius: 6px; overflow: hidden;">
              <table style="width: 100%; border-collapse: collapse;">${rowsHtml}
              </table>
            </div>

            <p style="font-size: 13px; color: #777777;">The client agreed to be contacted about this enquiry.</p>

            <div style="text-align: center; margin-top: 30px;">
              <a href="mailto:${encodeURIComponent(email)}" style="background-color: #28a745; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Reply to Client</a>
            </div>
          </div>

          <!-- Footer -->
          <div style="background-color: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #777777;">
            <p style="margin: 0;">This email was automatically generated from the Alpha Fusion project brief form.</p>
            <p style="margin: 5px 0 0 0;">&copy; ${new Date().getFullYear()} Alpha Fusion. All rights reserved.</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json(
      { message: "Thanks! Your project brief has been sent." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Email Error:", error);
    return NextResponse.json(
      { message: "Failed to send email" },
      { status: 500 }
    );
  }
}
