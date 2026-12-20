import { AlertCircle, RotateCcw } from "lucide-react";
import Button from "@/components/ui-kit/Button";

export function ListSkeleton({ rows = 3, label = "טוען" }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-[12px] border border-border bg-muted" aria-hidden="true" />
      ))}
    </div>
  );
}

// Empty state always offers the next step.
export function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-[12px] border border-dashed border-border bg-surface p-6 text-center md:p-8">
      <p className="text-card-title">{title}</p>
      {text && <p className="prose-width mx-auto mt-2 text-muted-foreground">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ text = "משהו השתבש בטעינה.", onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-[12px] border border-border bg-surface p-6 text-center">
      <p className="flex items-center gap-2 font-semibold text-destructive">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
        {text}
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
          לנסות שוב
        </Button>
      )}
    </div>
  );
}