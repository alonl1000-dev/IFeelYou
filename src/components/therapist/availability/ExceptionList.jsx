import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteException } from "@/lib/availability-fns";
import { formatDay } from "@/lib/format";

export default function ExceptionList({ exceptions, onChanged }) {
  const del = useServerFn(deleteException);
  if (!exceptions.length) return null;

  async function remove(id) {
    try {
      await del({ data: { id } });
      onChanged();
    } catch {
      toast.error("המחיקה לא הצליחה. אפשר לנסות שוב.");
    }
  }

  return (
    <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
      {exceptions.map((e) => {
        const label = `${formatDay(`${e.date}T12:00:00Z`)} · ${e.type === "blocked" ? (e.start_time ? `חסום ${e.start_time}–${e.end_time}` : "יום חסום") : `שעות נוספות ${e.start_time}–${e.end_time}`}`;
        return (
          <li key={e.id} className="flex items-center justify-between px-4 py-2">
            <span className={e.type === "blocked" ? "text-destructive" : "text-success"}>{label}</span>
            <button type="button" aria-label={`מחיקה: ${label}`} onClick={() => remove(e.id)} className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-primary-soft">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}