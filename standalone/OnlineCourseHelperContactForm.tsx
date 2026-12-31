"use client";
/**
 * Online Course Helper — standalone contact form.
 *
 * Copy this single file into the Online Course Helper website (Next.js or React).
 * It has no dependencies besides React and does not need Tailwind.
 *
 * Usage (Next.js App Router):
 *   import OnlineCourseHelperContactForm from "@/components/OnlineCourseHelperContactForm";
 *   export default function ContactPage() { return <OnlineCourseHelperContactForm />; }
 */
import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";

// API of the contact-API project deployed on Vercel
const API_URL = "https://contact-a-pi-one.vercel.app/api/onlinecoursehelper-contact";

interface FormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const emptyForm: FormData = { name: "", email: "", phone: "", message: "" };

const NAVY = "#14305c";

const styles: Record<string, CSSProperties> = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
    width: "100%",
    maxWidth: 720,
    margin: "0 auto",
    padding: 36,
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 16,
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  field: { display: "flex", flexDirection: "column", gap: 12 },
  label: { fontSize: 14, fontWeight: 700, color: "#334155" },
  input: {
    width: "100%",
    padding: "16px 20px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    fontSize: 16,
    color: "#000000",
    outlineColor: NAVY,
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  button: {
    alignSelf: "flex-start",
    padding: "16px 44px",
    background: NAVY,
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 16,
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    boxShadow: "0 6px 14px rgba(20, 48, 92, 0.25)",
  },
  status: { margin: 0, fontSize: 14, fontWeight: 600 },
};

export default function OnlineCourseHelperContactForm() {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server error: Received non-JSON response.");
      }

      const data = await res.json();
      setStatus({ ok: res.ok, text: data.message });
      if (res.ok) setForm(emptyForm);
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus({
        ok: false,
        text: error instanceof Error ? error.message : "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.field}>
        <label htmlFor="och-name" style={styles.label}>Name *</label>
        <input id="och-name" type="text" name="name" placeholder="Your Name"
          value={form.name} onChange={handleChange} required style={styles.input} />
      </div>

      <div style={styles.field}>
        <label htmlFor="och-email" style={styles.label}>Email *</label>
        <input id="och-email" type="email" name="email" placeholder="Your Email"
          value={form.email} onChange={handleChange} required style={styles.input} />
      </div>

      <div style={styles.field}>
        <label htmlFor="och-phone" style={styles.label}>Phone *</label>
        <input id="och-phone" type="tel" name="phone" placeholder="Your Phone"
          value={form.phone} onChange={handleChange} required style={styles.input} />
      </div>

      <div style={styles.field}>
        <label htmlFor="och-message" style={styles.label}>Message</label>
        <textarea id="och-message" name="message" placeholder="Your Message (Optional)"
          value={form.message} onChange={handleChange}
          style={{ ...styles.input, height: 144, resize: "vertical" }} />
      </div>

      {status && (
        <p role="status" style={{ ...styles.status, color: status.ok ? "#15803d" : "#b91c1c" }}>
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          ...styles.button,
          ...(loading ? { background: "#9ca3af", cursor: "not-allowed", boxShadow: "none" } : {}),
        }}
      >
        {loading ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
