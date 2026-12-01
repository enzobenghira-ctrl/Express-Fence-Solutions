import "server-only";

// Instant SMS or WhatsApp alert for A, A+ and P1 leads (brief §6). Provider: Twilio, which
// sends both. Not configured until EFS picks the number ([TODO: alert number and provider]):
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN
//   TWILIO_FROM      — the sending number, e.g. +13055550123, or whatsapp:+14155238886
//   LEAD_ALERT_TO    — who gets the alert; comma-separated, e.g. +13059679202 or whatsapp:+13059679202
// Without them the alert is skipped (and noted in the lead record), never an error for the customer.

export async function sendLeadAlert(body: string): Promise<{ ok: true } | { ok: false; error: string; skipped?: true }> {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM: from, LEAD_ALERT_TO: to } = process.env;
  if (!sid || !token || !from || !to) return { ok: false, skipped: true, error: "alert provider not configured" };

  const errors: string[] = [];
  for (const recipient of to.split(",").map((s) => s.trim()).filter(Boolean)) {
    try {
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ To: recipient, From: from, Body: body.slice(0, 1500) }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) errors.push(`${recipient}: HTTP ${res.status}`);
    } catch (err) {
      errors.push(`${recipient}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  if (errors.length) console.error(`[alert] Lead alert failed — ${errors.join("; ")}`);
  return errors.length ? { ok: false, error: errors.join("; ") } : { ok: true };
}
