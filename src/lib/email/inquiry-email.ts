import "server-only";
import { site } from "@/config/site";
import { formatRange } from "@/lib/format";

export type InquiryEmailData = {
  id: string;
  name: string;
  email: string;
  siteType: string;
  features: string[];
  budget: string;
  timeline: string;
  referenceLinks: string[];
  details: string;
  estimatedMin: number;
  estimatedMax: number;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function inquiryEmail(d: InquiryEmailData) {
  const estimate = d.features.length ? formatRange(d.estimatedMin, d.estimatedMax) : "No features selected";
  const rows: [string, string][] = [
    ["Name", esc(d.name)],
    ["Email", `<a href="mailto:${esc(d.email)}" style="color:#fdc003">${esc(d.email)}</a>`],
    ["Site type", esc(d.siteType)],
    ["Features", d.features.length ? d.features.map(esc).join("<br>") : "None selected"],
    ["Estimated range", esc(estimate)],
    ["Budget", esc(d.budget)],
    ["Timeline", esc(d.timeline)],
    [
      "Reference sites",
      d.referenceLinks.length
        ? d.referenceLinks.map((l) => `<a href="${esc(l)}" style="color:#fdc003">${esc(l)}</a>`).join("<br>")
        : "None",
    ],
  ];

  const html = `<!doctype html><html><body style="margin:0;background:#0a0a0a;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#fafafa">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#171717;border:1px solid #262626;border-radius:16px">
        <tr><td style="padding:28px 28px 8px">
          <p style="margin:0;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:#a3a3a3">${esc(site.name)} · New website request</p>
          <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;color:#fafafa">${esc(d.name)} wants a ${esc(d.siteType.toLowerCase())} site</h1>
        </td></tr>
        <tr><td style="padding:16px 28px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5">
            ${rows
              .map(
                ([k, v]) =>
                  `<tr><td valign="top" style="padding:10px 12px 10px 0;width:150px;color:#a3a3a3;border-top:1px solid #262626">${k}</td><td style="padding:10px 0;color:#fafafa;border-top:1px solid #262626">${v}</td></tr>`,
              )
              .join("")}
          </table>
        </td></tr>
        <tr><td style="padding:0 28px 8px">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:#a3a3a3">Project description</p>
          <div style="white-space:pre-wrap;font-size:14px;line-height:1.6;color:#fafafa;background:#0a0a0a;border:1px solid #262626;border-radius:10px;padding:14px">${esc(d.details)}</div>
        </td></tr>
        <tr><td style="padding:20px 28px 28px;font-size:12px;color:#a3a3a3">
          Reply to this email to answer ${esc(d.name)} directly. Request ID: ${esc(d.id)}
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;

  const text = [
    `New website request (${site.name})`,
    "",
    ...rows.map(([k]) => k).map((k, i) => `${k}: ${[d.name, d.email, d.siteType, d.features.join(", ") || "None selected", estimate, d.budget, d.timeline, d.referenceLinks.join(", ") || "None"][i]}`),
    "",
    "Project description:",
    d.details,
    "",
    `Request ID: ${d.id}`,
  ].join("\n");

  return {
    subject: `New website request: ${d.name} (${d.siteType})`,
    html,
    text,
  };
}
