// Replacements for Base44's Core integrations: SendEmail (SMTP), file uploads and signed URLs (Supabase Storage).
import nodemailer from "nodemailer";
import { newId, supabaseAdmin } from "@/lib/b44/db.server";
import { EMAIL_TEMPLATES } from "@/lib/b44/emailTemplates";
import { SITE_URL } from "@/lib/site.server";

export const PUBLIC_BUCKET = "public-files";
export const PRIVATE_BUCKET = "private-files";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fill = (tpl, vars, escape) => tpl.replace(/{{\s*([a-z_]+)\s*}}/gi, (_m, k) => (escape ? esc(vars?.[k]) : String(vars?.[k] ?? "")));

let transport;
function mailer() {
  if (!transport) {
    const host = process.env.SMTP_HOST;
    if (!host) return null;
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
}

// SendEmail({ to, template_name, variables }) or SendEmail({ to, subject, body }).
// Answers like the SDK: { success: true } or { success: false, reason }.
export async function sendEmail({ to, template_name, variables, subject, body, from_name }) {
  const t = mailer();
  if (!t) return { success: false, reason: "SMTP_HOST is not set" };
  let html = body;
  let subj = subject;
  if (template_name) {
    const tpl = EMAIL_TEMPLATES[template_name];
    if (!tpl) return { success: false, reason: `Unknown template ${template_name}` };
    html = fill(tpl.html, variables, true).replaceAll("https://ifeelyou.site", SITE_URL);
    subj = fill(tpl.subject, variables, false);
  }
  const from = process.env.EMAIL_FROM || `${from_name || "IFeelYou"} <${process.env.SMTP_USER}>`;
  try {
    await t.sendMail({ from, to, subject: subj || "IFeelYou", html });
    return { success: true };
  } catch (e) {
    return { success: false, reason: String(e?.message || e).slice(0, 300) };
  }
}

const extOf = (name) => (/\.([a-z0-9]{1,8})$/i.exec(name || "")?.[1] || "bin").toLowerCase();

// Uploads a File/Blob. Public: { file_url } anyone can open. Private: { file_uri } readable only through a signed URL.
export async function uploadFile(file, { isPublic }) {
  const bucket = isPublic ? PUBLIC_BUCKET : PRIVATE_BUCKET;
  const path = `${new Date().toISOString().slice(0, 7)}/${newId()}.${extOf(file.name)}`;
  const body = Buffer.from(await file.arrayBuffer());
  const { error } = await supabaseAdmin().storage.from(bucket).upload(path, body, { contentType: file.type || "application/octet-stream" });
  if (error) throw new Error(error.message);
  if (isPublic) return { file_url: supabaseAdmin().storage.from(bucket).getPublicUrl(path).data.publicUrl };
  return { file_uri: `${bucket}/${path}` };
}

// A private file_uri ("private-files/…") as a URL that works for `expires_in` seconds.
// A full http(s) URL (a file still hosted elsewhere, e.g. imported from Base44) is returned as is.
export async function createSignedUrl(fileUri, expiresIn = 300) {
  if (/^https?:\/\//.test(fileUri)) return { signed_url: fileUri };
  const [bucket, ...rest] = String(fileUri).split("/");
  const { data, error } = await supabaseAdmin().storage.from(bucket).createSignedUrl(rest.join("/"), expiresIn);
  if (error) throw new Error(error.message);
  return { signed_url: data.signedUrl };
}
