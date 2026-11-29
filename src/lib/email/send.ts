import "server-only";

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "IFeelYou <no-reply@ifeelyou.info>";
  if (key) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!r.ok) throw new Error(`resend ${r.status}: ${await r.text()}`);
    return;
  }
  const mailpit = process.env.MAILPIT_URL; // local development only
  if (mailpit) {
    const r = await fetch(`${mailpit}/api/v1/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ From: { Email: "no-reply@ifeelyou.test", Name: "IFeelYou" }, To: [{ Email: to }], Subject: subject, HTML: html }),
    });
    if (!r.ok) throw new Error(`mailpit ${r.status}`);
    return;
  }
  throw new Error("no email provider configured");
}
