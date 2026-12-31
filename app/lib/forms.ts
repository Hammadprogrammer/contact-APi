// Single source of truth for every contact form in the app.
// Add a new entry here and it shows up in the navbar and on the home page.
export interface ContactFormLink {
  name: string;
  href: string;
  description: string;
}

export const contactForms: ContactFormLink[] = [
  {
    name: "Hire Class Buddy",
    href: "/hireclassbuddy-contact",
    description: "Student inquiries: full name, email, WhatsApp, task type and message.",
  },
  {
    name: "All Exam Help",
    href: "/allexamhelp-contact",
    description: "General contact: name, email, phone and message.",
  },
  {
    name: "Exam Support Online",
    href: "/examsupportonline-contact",
    description: "Contact: name, email, phone and an optional message.",
  },
  {
    name: "Class Taker Service",
    href: "/classtakerservice-contact",
    description: "Contact: name, email, phone and an optional message.",
  },
  {
    name: "Alpha Fusion",
    href: "/alphafusion-contact",
    description: "Project brief: name, email, company, service, budget, timeline and project details.",
  },
  {
    name: "Online Course Helper",
    href: "/onlinecoursehelper-contact",
    description: "Contact: name, email, phone and an optional message.",
  },
];
