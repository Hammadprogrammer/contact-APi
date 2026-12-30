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

  const { name, email, phone, message } = data as Record<string, unknown>;

  // VALIDATION: name, email, phone required — message optional
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof phone !== "string" ||
    !phone.trim()
  ) {
    return NextResponse.json(
      { message: "Name, Email, and Phone are required" },
      { status: 400 }
    );
  }

  if (message !== undefined && message !== null && typeof message !== "string") {
    return NextResponse.json(
      { message: "Message must be a string" },
      { status: 400 }
    );
  }

  const safeName = escapeHtml(name.trim());
  const safeEmail = escapeHtml(email.trim());
  const safePhone = escapeHtml(phone.trim());
  const safeMessage =
    typeof message === "string" && message.trim()
      ? escapeHtml(message.trim()).replace(/\n/g, "<br>")
      : "<em>No message included</em>";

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
      // "info@classtakerservice.com",
      // "Syedukasha96@gmail.com",
      "hammadzahid221@gmail.com"
    ];

    await transporter.sendMail({
      // Strip quotes/newlines so the display name can't break the header
      from: `"${name.trim().replace(/["\r\n]/g, "")}" <${process.env.EMAIL_USER}>`,
      replyTo: email.trim(),
      to: recipients.join(", "),
      subject: `New Inquiry from Class Taker Service: ${name.trim().replace(/[\r\n]/g, " ")}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #f9f9f9;">
          <!-- Header -->
          <div style="background-color: #14305c; padding: 25px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1px;">CLASS TAKER SERVICE</h1>
            <p style="color: #e0e0e0; margin: 5px 0 0 0; font-size: 14px;">New Contact Submission Received</p>
          </div>

          <!-- Main Content -->
          <div style="padding: 30px; background-color: #ffffff;">
            <p style="font-size: 16px; color: #333333; margin-top: 0;">You have received a new contact submission. Here are the details:</p>

            <div style="margin: 20px 0; border: 1px solid #eeeeee; border-radius: 6px; overflow: hidden;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr style="background-color: #f8f9fa;">
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; font-weight: bold; color: #555555; width: 35%;">Name:</td>
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; color: #333333;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; font-weight: bold; color: #555555;">Email Address:</td>
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; color: #14305c;">${safeEmail}</td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; font-weight: bold; color: #555555;">Phone:</td>
                  <td style="padding: 12px 15px; border-bottom: 1px solid #eeeeee; color: #333333;">${safePhone}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 15px; font-weight: bold; color: #555555; vertical-align: top;">Message:</td>
                  <td style="padding: 12px 15px; color: #333333; line-height: 1.5;">${safeMessage}</td>
                </tr>
              </table>
            </div>

            <div style="text-align: center; margin-top: 30px;">
              <a href="mailto:${encodeURIComponent(email.trim())}" style="background-color: #28a745; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Reply to User</a>
            </div>
          </div>

          <!-- Footer -->
          <div style="background-color: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #777777;">
            <p style="margin: 0;">This email was automatically generated from the Class Taker Service contact form.</p>
            <p style="margin: 5px 0 0 0;">&copy; ${new Date().getFullYear()} Class Taker Service. All rights reserved.</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json(
      { message: "Email sent successfully!" },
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
