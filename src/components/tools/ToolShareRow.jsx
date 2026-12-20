import { Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { TOOL_NAME } from "@/lib/tools";

const SLUG = { life_wheel: "life-wheel", values: "values" };

// Copy / WhatsApp-share the client link for one tool and appointment.
export default function ToolShareRow({ type, appointmentId }) {
  const url = () => `${window.location.origin}/tools/${SLUG[type]}/${appointmentId}`;
  const copy = async () => {
    await navigator.clipboard.writeText(url());
    toast.success("הקישור הועתק");
  };
  const share = () => {
    const text = `היי, זה הכלי "${TOOL_NAME[type]}" לפגישה שלנו: ${url()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <div className="flex flex-wrap items-center gap-x-4">
      <span className="font-semibold">{TOOL_NAME[type]}:</span>
      <button type="button" className="btn-link" onClick={copy}><Copy className="h-5 w-5" aria-hidden="true" />להעתיק קישור</button>
      <button type="button" className="btn-link" onClick={share}><MessageCircle className="h-5 w-5" aria-hidden="true" />לשלוח בוואטסאפ</button>
    </div>
  );
}