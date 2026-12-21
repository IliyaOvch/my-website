import { site } from "@/config/site";

/**
 * Pricing FAQ. Every answer repeats a promise the site already makes elsewhere
 * (free first call, written quote, you own everything, reply time): no new claims.
 * Shown on /pricing and published as FAQPage structured data.
 */
export const PRICING_FAQ: { q: string; a: string }[] = [
  {
    q: "Is the first call free?",
    a: "Yes. The first call is free, and you get a written quote before any work starts. Nothing begins until you agree to it.",
  },
  {
    q: "Are the prices on this page final?",
    a: "No. They're typical ranges so you can plan. After we talk, you get one fixed price for exactly the features you want.",
  },
  {
    q: "How long does a website take?",
    a: "It depends on what you need. Your written quote includes the timeline, so you know the launch date before we start.",
  },
  {
    q: "Who owns the website when it's done?",
    a: "You do: the code, the domain and every account. There's no lock-in, and you can take it to another developer any time.",
  },
  {
    q: "Can I update the site myself?",
    a: "Yes. Add the “Admin panel to edit content” feature to change text, photos and prices without code. Every site also comes with a short guide.",
  },
  {
    q: "Do you take on student and club projects?",
    a: "Yes. Student projects, clubs and small businesses are all welcome, and they're quoted the same way.",
  },
  {
    q: "How soon will I hear back?",
    a: `Within ${site.replyWithin} of sending the project form.`,
  },
];
