import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";

const MAX = 5 * 1024 * 1024;

// Required real photo, shown in a round crop. Public: it appears on the therapist's public profile.
export default function PhotoUpload({ value, onChange, error }) {
  const [busy, setBusy] = useState(false);
  const [localErr, setLocalErr] = useState("");

  async function pick(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > MAX) return setLocalErr("אפשר להעלות JPG, PNG או WEBP עד 5MB.");
    setLocalErr("");
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: f });
      onChange(file_url);
    } catch {
      setLocalErr("ההעלאה לא הצליחה. אפשר לנסות שוב.");
    }
    setBusy(false);
  }

  const err = localErr || error;
  return (
    <div className="flex items-center gap-4">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
        {value && <Image src={value} alt="התמונה שלך" className="h-full w-full object-cover" />}
      </div>
      <div className="space-y-1">
        <p className="font-semibold" id="photo-label">תמונה אמיתית (חובה)</p>
        <label className="btn-secondary cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-primary">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Upload className="h-5 w-5" aria-hidden="true" />}
          {busy ? "מעלה…" : value ? "להחליף תמונה" : "להעלות תמונה"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} disabled={busy} aria-labelledby="photo-label" />
        </label>
        {err && <p role="alert" className="text-small font-semibold text-destructive">{err}</p>}
      </div>
    </div>
  );
}