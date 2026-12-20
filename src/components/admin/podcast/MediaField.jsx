import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TextInput from "@/components/ui-kit/TextInput";

const MAX = 100 * 1024 * 1024;

// A URL field with an upload button: paste a YouTube link, or upload a file from the computer.
export default function MediaField({ id, label, value, onChange, accept, help, placeholder }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErr("");
    if (file.size > MAX) return setErr("הקובץ גדול מדי (עד 100MB).");
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(file_url);
    } catch {
      setErr("ההעלאה לא הצליחה. אפשר לנסות שוב.");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <TextInput
        id={id}
        dir="ltr"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <label className="btn-secondary cursor-pointer">
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-5 w-5" aria-hidden="true" />
          )}
          {busy ? "מעלה…" : "העלאה מהמחשב"}
          <input type="file" accept={accept} className="sr-only" onChange={pick} disabled={busy} />
        </label>
        {value && (
          <button type="button" className="btn-link" onClick={() => onChange("")}>
            ניקוי
          </button>
        )}
      </div>
      {help && <p className="text-small text-muted-foreground">{help}</p>}
      {err && (
        <p role="alert" className="text-small font-semibold text-destructive">
          {err}
        </p>
      )}
    </div>
  );
}