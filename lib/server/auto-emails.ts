import "server-only";

// Customer auto-emails for buckets B, C, D, R, P3 and P5 (brief §6), sent from info@.
// DRAFT COPY written by Claude for EFS to approve (brief §10). Nothing is sent until the
// owner approves and sets AUTO_EMAILS_ENABLED=1; until then the team email notes
// "Auto email: off (awaiting approval)". No prices, no promises beyond the brief's screens.

import { SPEC_KIT_FILES } from "@/lib/downloads";
import { escapeHtml } from "@/lib/mailer";
import { SITE } from "@/lib/site-config";
import type { Bucket } from "@/lib/server/scoring";

export const AUTO_EMAIL_BUCKETS: Bucket[] = ["B", "C", "D", "R", "P3", "P5"];

export function autoEmailsEnabled(): boolean {
  return process.env.AUTO_EMAILS_ENABLED === "1";
}

interface Draft {
  subject: string;
  paragraphs: string[];
}

function draftFor(bucket: Bucket, firstName: string): Draft | null {
  const hi = `Hi ${firstName || "there"},`;
  switch (bucket) {
    case "B":
      return {
        subject: "Options for your outdoor project",
        paragraphs: [
          hi,
          "Thanks for telling us about your project. Based on the scope and investment range you shared, a few options may be a better fit: an aluminum system in place of WPC, or a smaller first phase you can add to later.",
          "Reply to this email with any questions, and we'll walk you through what each option includes.",
        ],
      };
    case "C":
      return {
        subject: "Your project request — Express Fence Solutions",
        paragraphs: [
          hi,
          "Thanks for your request. We're not scheduling installs in your area this week. We'll reach out when a crew is booked nearby.",
          "If you have your own installer, we can supply the product. Reply to this email and we'll help with specs and quantities.",
        ],
      };
    case "D":
      return {
        subject: "Your project request — Express Fence Solutions",
        paragraphs: [
          hi,
          `Thanks for your interest. We don't currently install in your area: we install across ${SITE.serviceArea}.`,
          "If you have your own installer, we can supply the product. Reply to this email with your project details and we'll follow up.",
        ],
      };
    case "R":
      return {
        subject: "Your project request — Express Fence Solutions",
        paragraphs: [
          hi,
          "Thanks for your request. Because the property is rented, the owner would need to approve the project. Feel free to forward this email to them.",
          `They can request a free in-home measurement at ${SITE.url}/get-a-quote, or call us at ${SITE.phone.display}.`,
        ],
      };
    case "P3":
      return {
        subject: "Express Fence Solutions — spec package",
        paragraphs: [
          hi,
          "Thanks for reaching out about your project. We'll send our spec package and follow up when you're ready to bid.",
          "In the meantime, reply to this email with your plans or schedule and we'll make sure the package covers your scope.",
        ],
      };
    case "P5": {
      const files = SPEC_KIT_FILES.filter((f) => f.href);
      return {
        subject: "Express Fence Solutions — spec sheets",
        paragraphs: [
          hi,
          files.length
            ? "Thanks for your interest in specifying our WPC systems. Here are our spec sheets:"
            : "Thanks for your interest in specifying our WPC systems. We'll send our spec sheets as soon as they're ready.",
          ...files.map((f) => `${f.label}: ${SITE.url}${f.href}`),
          "We'll be in touch. Reply any time if a project comes up.",
        ],
      };
    }
    default:
      return null;
  }
}

const SIGNATURE = [SITE.name, `${SITE.phone.display} · ${SITE.email}`, SITE.positioning];

export function autoEmailFor(bucket: Bucket, firstName: string): { subject: string; text: string; html: string } | null {
  const d = draftFor(bucket, firstName);
  if (!d) return null;
  const text = `${d.paragraphs.join("\n\n")}\n\n--\n${SIGNATURE.join("\n")}\n`;
  const html =
    d.paragraphs.map((p) => `<p style="font-family:sans-serif;font-size:15px;color:#1a1a1a;line-height:1.6;">${escapeHtml(p)}</p>`).join("") +
    `<p style="font-family:sans-serif;font-size:13px;color:#666;line-height:1.6;">${SIGNATURE.map(escapeHtml).join("<br>")}</p>`;
  return { subject: d.subject, text, html };
}
