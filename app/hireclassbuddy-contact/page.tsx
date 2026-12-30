"use client";
import { useState, ChangeEvent, FormEvent } from "react";

interface FormData {
  fullName: string;
  email: string;
  whatsapp: string;
  taskType: string;
  message: string;
}

const emptyForm: FormData = { fullName: "", email: "", whatsapp: "", taskType: "", message: "" };

const inputClass =
  "border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 text-black transition-all";

export default function HireClassBuddyContact() {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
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
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-md p-8 bg-white shadow-xl rounded-2xl">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-extrabold text-blue-800">Hire Class Buddy</h1>
          <p className="text-gray-500">Contact Us</p>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-gray-700 ml-1">Full Name *</label>
          <input type="text" name="fullName" placeholder="Your Full Name" value={form.fullName}
            onChange={handleChange} required className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-gray-700 ml-1">Email *</label>
          <input type="email" name="email" placeholder="Your Email" value={form.email}
            onChange={handleChange} required className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-gray-700 ml-1">WhatsApp Number *</label>
          <input type="tel" name="whatsapp" placeholder="e.g. +923001234567" value={form.whatsapp}
            onChange={handleChange} pattern="[0-9+]{10,15}" required className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-gray-700 ml-1">Task Type</label>
          <select name="taskType" value={form.taskType} onChange={handleChange} className={inputClass}>
            <option value="">Select Task Type (Optional)</option>
            <option value="Support">Support</option>
            <option value="Sales">Sales</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-gray-700 ml-1">Message</label>
          <textarea name="message" placeholder="How can we help you?" value={form.message}
            onChange={handleChange} className={`${inputClass} h-32 resize-none`} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-800 hover:bg-blue-900 active:scale-95"} text-white font-bold py-3 rounded-xl transition-all shadow-lg mt-2`}
        >
          {loading ? "Sending..." : "Send Message"}
        </button>
      </form>
    </div>
  );
}
