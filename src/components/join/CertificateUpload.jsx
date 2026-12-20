import { useState } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

const OK_TYPES = ["application/pdf", "image/jpeg"];
const MAX = 5 * 1024 * 1024;

// Certificates are uploaded privately; we keep their file URIs.
export default function CertificateUpload({ files, onChange, error }) {
  const [busy, setBusy] = useState(false);
  const [localErr, setLocalErr] = useState("");

  async function pick(e) {
    const list = [...e.target.files];
    e.target.value = "";
    setLocalErr("");
    const bad = list.find((f) => !OK_TYPES.includes(f.type) || f.size > MAX);
    if (bad) return setLocalErr(`הקובץ "${bad.name}" לא מתאים. אפשר להעלות PDF או JPG עד 5MB.`);
    if (files.length + list.length > 5) return setLocalErr("אפשר להעלות עד 5 קבצים.");
    setBusy(true);
    try {
      const uploaded = await Promise.all(list.map(async (f) => ({ name: f.name, uri: (await base44.integrations.Core.UploadPrivateFile({ file: f })).file_uri })));
      onChange([...files, ...uploaded]);
    } catch {
      setLocalErr("ההעלאה לא הצליחה. אפשר לנסות שוב.");
    }
    setBusy(false);
  }

  const err = localErr || error;
  return (
    <div className="space-y-2">
      <p className="font-semibold" id="cert-label">תעודות</p>
      <p className="text-small text-muted-foreground" id="cert-help">PDF או JPG, עד 5MB לקובץ, עד 5 קבצים.</p>
      <label className="btn-secondary cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Upload className="h-5 w-5" aria-hidden="true" />}
        {busy ? "מעלה…" : "להעלות תעודה"}
        <input type="file" accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg" multiple className="sr-only" onChange={pick} disabled={busy} aria-describedby="cert-help" />
      </label>
      {files.length > 0 && (
        <ul className="space-y-1" aria-labelledby="cert-label">
          {files.map((f) => (
            <li key={f.uri} className="flex items-center gap-2 text-small">
              <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="truncate">{f.name}</span>
              <button type="button" aria-label={`הסרת ${f.name}`} onClick={() => onChange(files.filter((x) => x.uri !== f.uri))} className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-primary-soft">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {err && <p role="alert" className="text-small font-semibold text-destructive">{err}</p>}
    </div>
  );
}