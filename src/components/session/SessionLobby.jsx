import { Link } from "@tanstack/react-router";
import { Video } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import Button from "@/components/ui-kit/Button";
import ConfirmSummary from "@/components/confirm/ConfirmSummary";

const CLOSED = {
  early: "החדר ייפתח 10 דקות לפני הפגישה. אפשר לחזור לכאן בזמן.",
  cancelled: "הפגישה הזו בוטלה, ולכן החדר סגור.",
  ended: "הפגישה הסתיימה והחדר סגור.",
};

export default function SessionLobby({ info, joining, error, left, endedByLimit, onJoin }) {
  const back = info.role === "therapist" ? "/therapist" : "/my";
  const open = info.state === "open";
  return (
    <Card className="mx-auto max-w-lg space-y-5">
      <h1 className="text-page-title">{endedByLimit ? "הפגישה הסתיימה" : left ? "יצאת מהפגישה" : "פגישת וידאו"}</h1>
      {endedByLimit && (
        <p className="text-muted-foreground">תודה שלקחתם חלק בפגישה. מקווים שהיה משמעותי עבורך.</p>
      )}
      <ConfirmSummary name={info.other_name} slot={info.start_at} label={info.role === "therapist" ? "מטופל/ת" : "מטפל/ת"} />
      {open ? (
        <>
          <p className="text-muted-foreground">בלחיצה על הכפתור הדפדפן יבקש גישה למצלמה ולמיקרופון. כדאי להיות במקום שקט ופרטי.</p>
          {error && <p role="alert" className="font-semibold text-destructive">{error}</p>}
          <Button className="w-full" loading={joining} onClick={onJoin}>
            <Video className="h-5 w-5" aria-hidden="true" />{left ? "להצטרף שוב" : "להצטרף לפגישה"}
          </Button>
        </>
      ) : (
        <p role="status" className="font-semibold">{CLOSED[info.state]}</p>
      )}
      <Link to={back} className="btn-link">חזרה לפגישות</Link>
    </Card>
  );
}