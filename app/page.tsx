import Link from "next/link";
import { contactForms } from "./lib/forms";

export default function Home() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto py-12">
        <h1 className="text-4xl font-extrabold text-gray-900 text-center">Contact Forms</h1>
        <p className="text-gray-500 text-center mt-2">Choose a form below.</p>

        <div className="grid gap-6 sm:grid-cols-2 mt-10">
          {contactForms.map((form) => (
            <Link
              key={form.href}
              href={form.href}
              className="block p-6 bg-white rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              <h2 className="text-2xl font-bold text-blue-600">{form.name}</h2>
              <p className="text-gray-600 mt-2">{form.description}</p>
              <span className="inline-block mt-4 text-sm font-semibold text-blue-600">Open form →</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
