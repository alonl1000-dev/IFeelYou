import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarPlus, CheckCircle2 } from "lucide-react";
import ConfirmSummary from "@/components/confirm/ConfirmSummary";
import Button from "@/components/ui-kit/Button";
import { downloadIcs } from "@/lib/ics";

export default function BookingSuccess({ appointment }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="space-y-6">
      <h1 ref={ref} tabIndex={-1} className="flex items-center gap-2 text-page-title outline-none">
        <CheckCircle2 className="h-8 w-8 text-success" aria-hidden="true" />הפגישה נקבעה
      </h1>
      <ConfirmSummary name={appointment.therapist_name} slot={appointment.start_at} />
      <p className="text-muted-foreground">הפגישה תתקיים בשיחת וידאו כאן באתר, מתוך "הפגישות שלי". נזכיר בוואטסאפ ובמייל יום לפני ושעתיים לפני.</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => downloadIcs({ id: appointment.id, start: appointment.start_at, end: appointment.end_at, link: `${window.location.origin}/session/${appointment.id}` })}>
          <CalendarPlus className="h-5 w-5" aria-hidden="true" />הוספה ליומן
        </Button>
        <Link to="/my" className="btn-secondary">לפגישות שלי</Link>
      </div>
    </div>
  );
}