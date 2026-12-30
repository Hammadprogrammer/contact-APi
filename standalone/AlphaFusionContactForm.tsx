"use client";
/**
 * Alpha Fusion — standalone "Project brief" form.
 *
 * Copy this single file into the Alpha Fusion website (Next.js or React).
 * It has no dependencies besides React and does not need Tailwind.
 *
 * Usage (Next.js App Router):
 *   import AlphaFusionContactForm from "@/components/AlphaFusionContactForm";
 *   export default function ContactPage() { return <AlphaFusionContactForm />; }
 *
 * Edit SERVICES / BUDGETS / TIMELINES below to change the dropdown options.
 */
import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";

// API of the contact-API project deployed on Vercel
const DEFAULT_API_URL = "https://contact-a-pi-one.vercel.app/api/alphafusion-contact";

const SERVICES = [
  "Web Development",
  "Mobile App Development",
  "Backend Development",
  "WordPress Solutions",
  "AI & Integrations",
  "Cloud & Deployment",
  "Video Editing",
  "Graphic Design",
  "Not sure yet",
];

const BUDGETS = [
  "Under $1,000",
  "$1,000 – $5,000",
  "$5,000 – $15,000",
  "$15,000 – $50,000",
  "$50,000+",
  "Not sure yet",
];

const TIMELINES = [
  "ASAP",
  "Within 1 month",
  "1 – 3 months",
  "3 – 6 months",
  "Flexible",
];

interface FormData {
  fullName: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  timeline: string;
  projectDetails: string;
  consent: boolean;
}

const emptyForm: FormData = {
  fullName: "",
  email: "",
  company: "",
  service: "",
  budget: "",
  timeline: "",
  projectDetails: "",
  consent: false,
};

const styles: Record<string, CSSProperties> = {
  form: {
    width: "100%",
    maxWidth: 800,
    margin: "0 auto",
    padding: "32px 36px",
    background: "#ffffff",
    borderRadius: 16,
    boxSizing: "border-box",
    fontFamily: "inherit",
    color: "#0a0a0a",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  eyebrow: { margin: 0, fontSize: 13, letterSpacing: "0.15em", color: "#6b6b76", fontWeight: 500 },
  pill: {
    fontSize: 13,
    color: "#55555f",
    border: "1px solid #dcdce3",
    borderRadius: 999,
    padding: "5px 14px",
  },
  heading: { margin: "14px 0 28px", fontSize: 36, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1 },
  headingAccent: { fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontWeight: 400 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    columnGap: 24,
    rowGap: 22,
  },
  field: { display: "flex", flexDirection: "column", gap: 10 },
  full: { gridColumn: "1 / -1" },
  label: { fontSize: 13, fontWeight: 600, letterSpacing: "0.12em", color: "#55555f", textTransform: "uppercase" },
  input: {
    width: "100%",
    padding: "16px 20px",
    background: "#f4f5f8",
    border: "1px solid #e2e3ea",
    borderRadius: 12,
    fontSize: 16,
    color: "#0a0a0a",
    outlineColor: "#2563eb",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  consentRow: { display: "flex", alignItems: "flex-start", gap: 12, marginTop: 26, fontSize: 14, color: "#55555f", cursor: "pointer" },
  checkbox: { width: 20, height: 20, marginTop: 1, flexShrink: 0, accentColor: "#0a0a0a", cursor: "pointer" },
  button: {
    marginTop: 26,
    padding: "16px 40px",
    background: "#0a0a0a",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 16,
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
  },
  status: { margin: "18px 0 0", fontSize: 14, fontWeight: 600 },
};

export default function AlphaFusionContactForm({ apiUrl = DEFAULT_API_URL }: { apiUrl?: string }) {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const checked = e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : undefined;
    setForm({ ...form, [name]: checked ?? value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch(apiUrl, {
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
      console.error("Project brief error:", error);
      setStatus({ ok: false, text: error instanceof Error ? error.message : "Something went wrong" });
    } finally {
      setLoading(false);
    }
  };

  const select = (name: "service" | "budget" | "timeline", placeholder: string, options: string[]) => (
    <select id={`af-${name}`} name={name} value={form[name]} onChange={handleChange} style={styles.input}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.topRow}>
        <p style={styles.eyebrow}>PROJECT BRIEF</p>
        <span style={styles.pill}>Takes about 2 minutes</span>
      </div>
      <h2 style={styles.heading}>
        Tell us about your <span style={styles.headingAccent}>project.</span>
      </h2>

      <div style={styles.grid}>
        <div style={styles.field}>
          <label htmlFor="af-fullName" style={styles.label}>Full Name *</label>
          <input id="af-fullName" type="text" name="fullName" placeholder="Jane Doe"
            value={form.fullName} onChange={handleChange} required style={styles.input} />
        </div>

        <div style={styles.field}>
          <label htmlFor="af-email" style={styles.label}>Email Address *</label>
          <input id="af-email" type="email" name="email" placeholder="jane@company.com"
            value={form.email} onChange={handleChange} required style={styles.input} />
        </div>

        <div style={styles.field}>
          <label htmlFor="af-company" style={styles.label}>Company / Organisation</label>
          <input id="af-company" type="text" name="company" placeholder="Acme Inc."
            value={form.company} onChange={handleChange} style={styles.input} />
        </div>

        <div style={styles.field}>
          <label htmlFor="af-service" style={styles.label}>Service of Interest</label>
          {select("service", "Select a service", SERVICES)}
        </div>

        <div style={styles.field}>
          <label htmlFor="af-budget" style={styles.label}>Budget Range</label>
          {select("budget", "Select a range", BUDGETS)}
        </div>

        <div style={styles.field}>
          <label htmlFor="af-timeline" style={styles.label}>Timeline</label>
          {select("timeline", "When do you need it?", TIMELINES)}
        </div>

        <div style={{ ...styles.field, ...styles.full }}>
          <label htmlFor="af-projectDetails" style={styles.label}>Project Details *</label>
          <textarea id="af-projectDetails" name="projectDetails"
            placeholder="Tell us about your goals, audience and what success looks like..."
            value={form.projectDetails} onChange={handleChange} required
            style={{ ...styles.input, height: 156, resize: "vertical" }} />
        </div>
      </div>

      <label style={styles.consentRow}>
        <input type="checkbox" name="consent" checked={form.consent} onChange={handleChange}
          required style={styles.checkbox} />
        <span>
          I agree to be contacted about my enquiry and understand my details are handled under the privacy policy.
        </span>
      </label>

      {status && (
        <p role="status" style={{ ...styles.status, color: status.ok ? "#15803d" : "#b91c1c" }}>
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{ ...styles.button, ...(loading ? { background: "#9ca3af", cursor: "not-allowed" } : {}) }}
      >
        {loading ? "Sending..." : "Send Project Brief"}
      </button>
    </form>
  );
}
