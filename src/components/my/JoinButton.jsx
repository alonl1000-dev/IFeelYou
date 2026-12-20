import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Video } from "lucide-react";
import { cn } from "@/lib/utils";

// Opens the in-app video room; active from 10 minutes before the start until the end.
export default function JoinButton({ id, start, end, className = "w-full", label = "להיכנס לפגישה" }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const open = now !== null && now >= Date.parse(start) - 10 * 60000 && now <= Date.parse(end) + 15 * 60000;

  if (!open) {
    return (
      <div>
        <button type="button" disabled className={cn("btn-primary", className)}>
          <Video className="h-5 w-5" aria-hidden="true" />{label}
        </button>
        <p className="mt-1 text-small text-muted-foreground">הכפתור ייפתח 10 דקות לפני הפגישה.</p>
      </div>
    );
  }
  return (
    <Link to="/session/$appointmentId" params={{ appointmentId: id }} className={cn("btn-primary", className)}>
      <Video className="h-5 w-5" aria-hidden="true" />{label}
    </Link>
  );
}