import "server-only";
import { google } from "googleapis";

// Appends one row per scored lead to the lead Google Sheet (brief §6). Uses the same service
// account as Google Calendar (GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY); share the
// sheet with that email as an Editor. Set GOOGLE_SHEET_ID (and GOOGLE_SHEET_TAB if the tab
// isn't called "Leads"). Without GOOGLE_SHEET_ID the step is skipped, not failed.
//
// Values are written RAW (never as formulas), so a name like "=HYPERLINK(…)" stays text.

export const SHEET_COLUMNS = [
  "Timestamp (ET)",
  "Bucket",
  "Form",
  "Name",
  "Company",
  "Phone",
  "Email",
  "County",
  "Zone",
  "Products / scope",
  "Estimated value",
  "Estimate basis",
  "Answers",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "Page",
  "Lead ID",
  "Status", // left blank for the team: New · Contacted · Booked · Quoted · Won · Lost
] as const;

export type SheetRow = Record<(typeof SHEET_COLUMNS)[number], string>;

export function sheetConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SHEET_ID);
}

export async function appendLeadRow(row: SheetRow): Promise<{ ok: true } | { ok: false; error: string; skipped?: true }> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) return { ok: false, skipped: true, error: "GOOGLE_SHEET_ID not set" };
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n").replace(/\r\n/g, "\n");
  if (!email || !key) return { ok: false, error: "Google service account not configured" };

  try {
    const auth = new google.auth.JWT(email, undefined, key, ["https://www.googleapis.com/auth/spreadsheets"]);
    const sheets = google.sheets({ version: "v4", auth });
    const tab = process.env.GOOGLE_SHEET_TAB || "Leads";
    await sheets.spreadsheets.values.append(
      {
        spreadsheetId,
        range: `'${tab.replace(/'/g, "''")}'!A1`,
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody: { values: [SHEET_COLUMNS.map((c) => row[c] ?? "")] },
      },
      { timeout: 8000 }
    );
    return { ok: true };
  } catch (err) {
    const anyErr = err as { response?: { data?: { error?: { message?: string } } }; message?: string };
    const message = anyErr?.response?.data?.error?.message || anyErr?.message || String(err);
    console.error(`[sheets] Couldn't append the lead row: ${message}`);
    return { ok: false, error: message };
  }
}
