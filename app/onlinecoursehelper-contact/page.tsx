"use client";
import { useState, ChangeEvent, FormEvent } from "react";

interface FormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const emptyForm: FormData = { name: "", email: "", phone: "", message: "" };

const labelClass = "text-sm font-bold text-slate-700";
const inputClass =
  "w-full bg-slate-50 border border-slate-200 px-5 py-4 rounded-lg text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#14305c] transition-all";

export default function OnlineCourseHelperContact() {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/onlinecoursehelper-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        alert(data.message);
        if (res.ok) setForm(emptyForm);
      } else {
        throw new Error("Server error: Received non-JSON response.");
      }
    } catch (error) {
      console.error("Frontend Error:", error);
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 w-full max-w-3xl p-9 bg-white border border-slate-200 shadow-sm rounded-2xl"
      >
        <h1 className="text-2xl font-extrabold text-[#14305c]">Online Course Helper</h1>

        <div className="flex flex-col gap-3">
          <label htmlFor="och-name" className={labelClass}>Name *</label>
          <input id="och-name" type="text" name="name" placeholder="Your Name" value={form.name}
            onChange={handleChange} required className={inputClass} />
        </div>

        <div className="flex flex-col gap-3">
          <label htmlFor="och-email" className={labelClass}>Email *</label>
          <input id="och-email" type="email" name="email" placeholder="Your Email" value={form.email}
            onChange={handleChange} required className={inputClass} />
        </div>

        <div className="flex flex-col gap-3">
          <label htmlFor="och-phone" className={labelClass}>Phone *</label>
          <input id="och-phone" type="tel" name="phone" placeholder="Your Phone" value={form.phone}
            onChange={handleChange} required className={inputClass} />
        </div>

        <div className="flex flex-col gap-3">
          <label htmlFor="och-message" className={labelClass}>Message</label>
          <textarea id="och-message" name="message" placeholder="Your Message (Optional)" value={form.message}
            onChange={handleChange} className={`${inputClass} h-36`} />
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className={`${loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#14305c] hover:bg-[#0f2547] active:scale-95"} text-white font-bold px-11 py-4 rounded-lg shadow-lg transition-all`}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
