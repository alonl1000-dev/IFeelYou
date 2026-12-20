import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

// Waiting clients vs free slots per topic; more waiting than slots is flagged.
export default function TopicBalance({ topics }) {
  return (
    <div>
      <h2 className="text-section-title">נושאים: ממתינים מול מועדים פנויים</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-right">
          <thead><tr className="border-b border-border text-small text-muted-foreground"><th className="py-2 font-normal">נושא</th><th className="font-normal">ממתינים</th><th className="font-normal">מועדים פנויים (7 ימים)</th></tr></thead>
          <tbody>
            {topics.map((t) => {
              const short = t.waiting > t.slots;
              return (
                <tr key={t.id} className={cn("border-b border-border", short && "font-semibold text-warning")}>
                  <td className="py-2">{short && <AlertTriangle className="me-1 inline h-4 w-4" aria-label="חוסר במועדים" />}{t.name}</td>
                  <td>{t.waiting}</td>
                  <td>{t.slots}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}