import { FileText } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

// Certificates are private files: open each through a short-lived signed link.
export default function CertificateLinks({ uris }) {
  if (!uris.length) return null;
  async function open(uri) {
    const tab = window.open("", "_blank");
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      tab.location.href = signed_url;
    } catch {
      tab.close();
      toast.error("לא הצלחנו לפתוח את הקובץ");
    }
  }
  return (
    <div className="flex flex-wrap gap-x-4">
      {uris.map((u, i) => (
        <button key={u} type="button" className="btn-link" onClick={() => open(u)}>
          <FileText className="h-5 w-5" aria-hidden="true" />תעודה {i + 1}<span className="sr-only"> (נפתח בחלון חדש)</span>
        </button>
      ))}
    </div>
  );
}