import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { updateMyPreferences } from "@/lib/account-fns";

// "Email reminders only" = whatsapp_enabled false. Optimistic toggle.
export default function ReminderSettings({ user }) {
  const [emailOnly, setEmailOnly] = useState(user.whatsapp_enabled === false);
  const save = useServerFn(updateMyPreferences);

  async function toggle(v) {
    setEmailOnly(v);
    try {
      await save({ data: { whatsapp_enabled: !v } });
      toast.success(v ? "התזכורות יישלחו במייל בלבד" : "התזכורות יישלחו בוואטסאפ ובמייל");
    } catch {
      setEmailOnly(!v);
      toast.error("השינוי לא נשמר. אפשר לנסות שוב.");
    }
  }

  return (
    <div className="flex min-h-[44px] items-center justify-between gap-4">
      <label htmlFor="email-only" className="cursor-pointer">
        <span className="block font-semibold">תזכורות במייל בלבד</span>
        <span className="text-small text-muted-foreground">בלי הודעות וואטסאפ</span>
      </label>
      <Switch id="email-only" dir="ltr" checked={emailOnly} onCheckedChange={toggle} />
    </div>
  );
}